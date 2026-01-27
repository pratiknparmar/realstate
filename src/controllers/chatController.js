const Chat = require("../models/chatModal");
const User = require("../models/userModal");
const RentalProperty = require("../models/listingModal");
const mongoose = require("mongoose");
const { sendEmailNotification } = require("../utils/emailService");

// UPDATED: Define your frontend base URL for email deep linking
const FRONTEND_BASE_URL = "https://findmyrentals.ca/messages";

// --- Get all chats for the current user ---
exports.getChats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gender, languages, sortBy } = req.query;

    let chats = await Chat.find({ users: userId })
      .populate({
        path: "users",
        select: "fullName profilePicture email gender languages age", // Added age here just in case
      })
      .populate("rentalProperty", "propertyType nearestIntersection location images monthlyPrice")
      .populate("lastMessage.sender", "fullName")
      .sort({ "lastMessage.time": -1 });

    let formattedChats = chats.map((chat) => {
      const unreadInfo = chat.unreadMessages.find(
        (um) => um.user.toString() === userId.toString()
      );
      const otherUsers = chat.users.filter(
        (u) => u._id.toString() !== userId.toString()
      );
      const starredInfo = chat.starred.find(
        (s) => s.user.toString() === userId.toString()
      );
      return {
        _id: chat._id,
        users: chat.users,
        otherUsers,
        lastMessage: chat.lastMessage,
        rentalProperty: chat.rentalProperty,
        updatedAt: chat.updatedAt,
        createdAt: chat.createdAt,
        unreadCount: unreadInfo ? unreadInfo.count : 0,
        isStarred: starredInfo ? starredInfo.isStarred : false,
      };
    }); // --- Filtering ---

    if (gender && gender !== "any") {
      formattedChats = formattedChats.filter((chat) =>
        chat.otherUsers.some(
          (u) => u.gender?.toLowerCase() === gender.toLowerCase()
        )
      );
    }

    if (languages && languages.length > 0) {
      const languageList = Array.isArray(languages)
        ? languages
        : languages.split(",");
      formattedChats = formattedChats.filter((chat) =>
        chat.otherUsers.some((user) => {
          if (!user.languages || !Array.isArray(user.languages)) return false;
          const parsedLanguages = user.languages.flatMap((l) => {
            try {
              return JSON.parse(l);
            } catch (err) {
              return l;
            }
          });
          return parsedLanguages.some((lang) => languageList.includes(lang));
        })
      );
    } // --- Sorting ---

    if (sortBy === "star") {
      formattedChats.sort((a, b) => {
        if (a.isStarred && !b.isStarred) return -1;
        if (!a.isStarred && b.isStarred) return 1;
        return 0;
      });
    }

    res.status(200).json({
      success: true,
      count: formattedChats.length,
      data: formattedChats,
    });
  } catch (error) {
    console.error("Error in getChats:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chats",
      error: error.message,
    });
  }
};

// --- Star a chat ---
exports.starChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;
    const chat = await Chat.findById(chatId);

    if (!chat) return res.status(404).json({ message: "Chat not found" });
    if (!chat.users.includes(userId))
      return res.status(403).json({ message: "User not authorized" });

    const existingStarIndex = chat.starred.findIndex(
      (star) => star.user.toString() === userId.toString()
    );

    if (existingStarIndex > -1) {
      chat.starred[existingStarIndex].isStarred =
        !chat.starred[existingStarIndex].isStarred;
    } else {
      chat.starred.push({ user: userId, isStarred: true });
    }

    await chat.save();
    return res.status(200).json({
      success: true,
      isStarred:
        existingStarIndex > -1
          ? chat.starred[existingStarIndex].isStarred
          : true,
    });
  } catch (error) {
    console.error("Error starring chat:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// --- Get a single chat ---
exports.getChat = async (req, res) => {
  try {
    const userId = req.user.id;
    const chatId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid chat ID format" });
    }

    const chat = await Chat.findById(chatId)
      .populate("users", "fullName email profilePicture age gender") // Added age/gender
      .populate("messages.sender", "fullName profilePicture")
      .populate("messages.receiver", "fullName")
      .populate({
        path: "rentalProperty",
        select: "propertyType location images monthlyPrice listedBy",
        populate: { path: "listedBy", select: "fullName email profilePicture" },
      });

    if (!chat)
      return res
        .status(404)
        .json({ success: false, message: "Chat not found" });
    if (!chat.users.some((u) => u._id.toString() === userId)) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    await chat.markAsRead(userId);
    res.status(200).json({ success: true, data: chat });
  } catch (error) {
    console.error("Error fetching chat:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chat",
      error: error.message,
    });
  }
};

// --- Start a new chat ---
exports.startChat = async (req, res) => {
  try {
    const { receiverId, initialMessage, rentalPropertyId, image } = req.body;
    const senderId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid recipient ID" });
    }
    if (senderId === receiverId) {
      return res
        .status(400)
        .json({ success: false, message: "Cannot start chat with yourself" });
    } // Fetch recipient (including required fields for email check)

    const recipient = await User.findById(receiverId).select(
      "email fullName MessagesNotifications"
    );
    if (!recipient) {
      return res
        .status(404)
        .json({ success: false, message: "Recipient not found" });
    } // CORRECTED: Fetch sender details including age, gender, profilePicture

    const sender = await User.findById(senderId).select(
      "fullName age gender profilePicture"
    );
    const messageContent =
      initialMessage || (image ? "Sent an image" : "New chat started"); // Construct sender profile object

    const senderProfile = {
      fullName: sender.fullName,
      age: sender.age,
      gender: sender.gender,
      profilePicture: sender.profilePicture,
    };

    if (
      rentalPropertyId &&
      !mongoose.Types.ObjectId.isValid(rentalPropertyId)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid rental property ID" });
    }

    let query = { users: { $all: [senderId, receiverId] } };
    if (rentalPropertyId) {
      query.rentalProperty = rentalPropertyId;
    } else {
      query.rentalProperty = { $exists: false };
    }

    const newChat = new Chat({
      users: [senderId, receiverId],
      rentalProperty: rentalPropertyId || undefined,
      messages: [
        {
          sender: senderId,
          receiver: receiverId,
          content: initialMessage,
          image: image || undefined,
          time: new Date(),
        },
      ],
      lastMessage: {
        content: initialMessage,
        sender: senderId,
        time: new Date(),
      },
      unreadMessages: [{ user: receiverId, count: 1 }],
    });
    await newChat.save(); // EMAIL NOTIFICATION LOGIC (New Chat)

    console.log(`Email Check (New): Recipient Email: ${recipient.email}`);
    console.log(`Email Check (New): Message Content: ${messageContent}`);
    console.log(
      `Email Check (New): Notifications Enabled: ${recipient.MessagesNotifications}`
    );
    console.log(
      `Final Condition Check (New): ${!!(
        recipient.email &&
        messageContent &&
        recipient.MessagesNotifications
      )}`
    );

    const isReply = null;
    const isFromLandlord = false;

    if (recipient.email && messageContent && recipient.MessagesNotifications) {
      sendEmailNotification(
        recipient.email,
        recipient.fullName, // Pass recipient's name
        senderProfile, // Pass sender's profile object
        `${FRONTEND_BASE_URL}${newChat._id}`,
        isReply,
        isFromLandlord,
        null,
        messageContent
      );
    }

    const populatedChat = await Chat.findById(newChat._id)
      .populate("users", "fullName profilePicture age gender") // Added age/gender
      .populate("messages.sender", "fullName")
      .populate("messages.receiver", "fullName")
      .populate("rentalProperty", "propertyType location images");

    res.status(201).json({
      success: true,
      message: "New chat started",
      data: populatedChat,
    });
  } catch (error) {
    console.error("Error starting chat:", error);
    res.status(500).json({
      success: false,
      message: "Error starting chat",
      error: error.message,
    });
  }
};

// --- Send a message to an existing chat ---
exports.sendMessage = async (req, res) => {
  try {
    console.log("Send message request received");
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const { content } = req.body;
    const chatId = req.params.id;
    const senderId = req.user.id;
    const messageContent =
      content || (req.file ? "Sent an image" : "Error: No content");

    if (!req.file && (!content || content.trim() === "")) {
      return res.status(400).json({
        success: false,
        message: "Message content or image is required",
      });
    } // --- MODIFICATION 1 --- // Populate the rentalProperty to get its location and landlord (listedBy)

    const chat = await Chat.findById(chatId).populate(
      "rentalProperty",
      "location listedBy"
    );
    if (!chat)
      return res
        .status(404)
        .json({ success: false, message: "Chat not found" });
    if (!chat.users.includes(senderId))
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });

    let receiverId;
    if (chat.users.length < 2)
      return res
        .status(400)
        .json({ success: false, message: "Chat needs two participants" });
    receiverId = chat.users.find(
      (userId) => userId && userId.toString() !== senderId.toString()
    );
    if (!receiverId)
      return res
        .status(400)
        .json({ success: false, message: "Could not identify recipient" });

    let imageUrl = null;
    if (req.file) {
      console.log("Processing image upload:", req.file.path);
      try {
        const uploadOnCloudinary = require("../utils/cloudinary");
        const result = await uploadOnCloudinary(req.file.path);
        if (result && result.secure_url) {
          imageUrl = result.secure_url;
          console.log("Image uploaded to Cloudinary:", imageUrl);
        } else {
          console.log("Failed to upload image to Cloudinary");
        }
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
      }
    } // Note: We get data *before* addMessage, as addMessage updates lastMessage // --- MODIFICATION 2: Define the new variables ---

    const isReply = !!chat.lastMessage;
    const propertyLocation = chat.rentalProperty?.location || "N/A";
    const isFromLandlord =
      chat.rentalProperty &&
      chat.rentalProperty.listedBy &&
      chat.rentalProperty.listedBy.toString() === senderId.toString(); // --- End of new variables ---
    await chat.addMessage(senderId, receiverId, content || "Image", imageUrl);

    const [sender, receiver] = await Promise.all([
      User.findById(senderId).select("fullName age gender profilePicture"),
      User.findById(receiverId).select("email fullName MessagesNotifications"),
    ]);

    const senderProfile = {
      fullName: sender.fullName,
      age: sender.age,
      gender: sender.gender,
      profilePicture: sender.profilePicture,
    };

    console.log(`Email Check (Reply): Receiver Email: ${receiver.email}`); // ... (rest of your logs) ...
    // --- ADD THIS DEBUG BLOCK ---
    console.log("--- DEBUGGING EMAIL 'IF' CHECK ---");
    console.log("1. Receiver Has Email:", !!receiver.email);
    console.log("2. Has MessageContent:", !!messageContent);
    console.log(
      "3. Receiver Notifications Enabled:",
      receiver.MessagesNotifications
    );
    console.log("--- END DEBUG ---");
    // --- END OF DEBUG BLOCK ---

    if (receiver.email && messageContent && receiver.MessagesNotifications) {
      console.log(
        `Notification Data: isReply(${isReply}), isFromLandlord(${isFromLandlord}), location(${propertyLocation})`
      ); // --- MODIFICATION 3: Pass all 8 variables to the function ---

      sendEmailNotification(
        receiver.email,
        receiver.fullName,
        senderProfile,
        `${FRONTEND_BASE_URL}${chatId}`,
        isReply,
        isFromLandlord,
        propertyLocation,
        messageContent // <-- THIS WAS THE MISSING PARAMETER
      );
    }

    const updatedChat = await Chat.findById(chatId)
      .populate("users", "fullName profilePicture age gender")
      .populate("messages.sender", "fullName")
      .populate("messages.receiver", "fullName");

    res
      .status(200)
      .json({ success: true, message: "Message sent", data: updatedChat });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({
      success: false,
      message: "Error sending message",
      error: error.message,
    });
  }
};

// --- Mark chat as read ---
exports.markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const chatId = req.params.id;
    const chat = await Chat.findById(chatId);

    if (!chat)
      return res
        .status(404)
        .json({ success: false, message: "Chat not found" });
    if (!chat.users.some((id) => id.toString() === userId.toString())) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    await chat.markAsRead(userId);
    res.status(200).json({ success: true, message: "Chat marked as read" });
  } catch (error) {
    console.error("Error marking chat as read:", error);
    res.status(500).json({
      success: false,
      message: "Error marking chat as read",
      error: error.message,
    });
  }
};

// --- Get chats by role ---
exports.getChatsByRole = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role, gender, languages, sortBy } = req.query;

    if (!role || !["renter", "landlord"].includes(role)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or missing role" });
    }

    // Fetch all properties listed by the user
    const userProperties = await RentalProperty.find({
      listedBy: userId,
    }).select("_id");
    const userPropertyIds = userProperties.map((p) => p._id.toString());

    // ❗ Restrict access: if user has no listed properties, disallow this endpoint
    if (role === "landlord" && userPropertyIds.length === 0) {
      return res.status(403).json({
        success: false,
        message:
          "Access denied: you must list at least one property to view landlord chats.",
      });
    }

    // Fetch chats involving the user
    let chats = await Chat.find({ users: { $in: [userId] } })
      .populate({
        path: "users",
        select: "fullName profilePicture email gender languages age",
      })
      .populate("rentalProperty", "propertyType nearestIntersection location images monthlyPrice")
      .populate("lastMessage.sender", "fullName")
      .sort({ "lastMessage.time": -1 });

    // Filter chats based on role
    chats = chats.filter((chat) => {
      if (!chat.rentalProperty) {
        // Only renters see chats without a linked property
        return role === "renter";
      }

      const rentalPropertyId =
        typeof chat.rentalProperty === "object"
          ? chat.rentalProperty._id.toString()
          : chat.rentalProperty.toString();

      const isUserListed = userPropertyIds.includes(rentalPropertyId);
      return role === "landlord" ? isUserListed : !isUserListed;
    });

    // Format chats (simplified placeholder)
    const formattedChats = chats.map((chat) => {
      const unreadInfo = chat.unreadMessages.find(
        (um) => um.user.toString() === userId.toString()
      );
      const otherUsers = chat.users.filter(
        (user) => user._id.toString() !== userId.toString()
      );
      const starredInfo = chat.starred.find(
        (star) => star.user.toString() === userId.toString()
      );

      const isStarred = starredInfo ? starredInfo.isStarred : false;

      return {
        _id: chat._id,
        rentalProperty: chat.rentalProperty,
        otherUsers,
        lastMessage: chat.lastMessage,
        isStarred,
        unreadCount: unreadInfo ? unreadInfo.count : 0,
        updatedAt: chat.updatedAt,
      };
    });

    return res.status(200).json({ success: true, data: formattedChats });
  } catch (err) {
    console.error("Error in getChatsByRole:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// --- Get unread message count ---
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const chats = await Chat.find({ users: userId });
    let totalUnread = 0;
    chats.forEach((chat) => {
      const unreadInfo = chat.unreadMessages.find(
        (um) => um.user.toString() === userId.toString()
      );
      if (unreadInfo) {
        totalUnread += unreadInfo.count;
      }
    });
    res.status(200).json({ success: true, data: { unreadCount: totalUnread } });
  } catch (error) {
    console.error("Error getting unread count:", error);
    res.status(500).json({
      success: false,
      message: "Error getting unread count",
      error: error.message,
    });
  }
};

// --- Search chats ---
exports.searchChats = async (req, res) => {
  try {
    const { q, gender, languages, sortBy, role } = req.query;
    const userId = req.user.id;

    if (!q || q.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Search query required" });
    } // Step 1: Get all chats where user is participant

    let chats = await Chat.find({ users: userId })
      .populate({
        path: "users",
        select: "fullName email profilePicture gender languages age",
      }) // Added age
      .populate(
        "rentalProperty",
        "propertyType location images monthlyPrice listedBy"
      )
      .populate({
        path: "messages.sender messages.receiver",
        select: "fullName profilePicture",
      })
      .populate("lastMessage.sender", "fullName")
      .sort({ updatedAt: -1 }); // Step 2: Filter by search query

    const qLower = q.toLowerCase();
    let filtered = chats.filter((chat) => {
      const userMatch = chat.users.some((u) =>
        u.fullName.toLowerCase().includes(qLower)
      );
      const propertyMatch =
        chat.rentalProperty?.location?.toLowerCase().includes(qLower) ||
        chat.rentalProperty?.name?.toLowerCase().includes(qLower);
      const lastMessageMatch = chat.lastMessage?.content
        ?.toLowerCase()
        .includes(qLower);
      const messagesMatch = chat.messages.some((m) =>
        m.content.toLowerCase().includes(qLower)
      );
      return userMatch || propertyMatch || lastMessageMatch || messagesMatch;
    }); // Step 3: Format chats

    let formattedChats = filtered.map((chat) => {
      /* ... formatting logic as in getChats ... */
    }); // Steps 4-7: Apply role, gender, language filters and sorting logic as in getChats...

    res.json({ success: true, data: formattedChats });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// --- Check if user has sent any message ---
exports.hasSentMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const hasMessage = await Chat.exists({ "messages.sender": userId });
    res.status(200).json({ success: true, hasSentMessage: !!hasMessage });
  } catch (error) {
    console.error("Error checking if user has sent message:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

exports.deleteChatsByPropertyId = async (req, res) => {
  try {
    const { propertyId } = req.params;

    // Find and delete all chats linked to the property
    const result = await Chat.deleteMany({ rentalProperty: propertyId });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No chats found for this property",
      });
    }

    res.status(200).json({
      success: true,
      message: `Deleted ${result.deletedCount} chat(s) for property ${propertyId}`,
    });
  } catch (error) {
    console.error("Error deleting chats:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting chats",
      error: error.message,
    });
  }
};

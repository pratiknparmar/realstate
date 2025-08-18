const Chat = require('../models/chatModal');
const User = require('../models/userModal');
const RentalProperty = require('../models/listingModal');
const mongoose = require('mongoose');

// Get all chats for the current user with filtering
exports.getChats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Extract filter parameters from query
        const { gender, languages, sortBy } = req.query;

        // Base query - find chats where the user is a participant
        let query = {
            users: userId
        };

        // Find all chats with the base query
        let chats = await Chat.find(query)
            .populate({
                path: 'users',
                select: 'fullName profilePicture email gender languages'
            })
            .populate('rentalProperty', 'propertyType location images monthlyPrice')
            .populate('lastMessage.sender', 'fullName')
            .sort({ updatedAt: -1 }); // Most recent chats first

        // Format and filter the results
        let formattedChats = chats.map(chat => {
            // Get unread count for current user
            const unreadInfo = chat.unreadMessages.find(
                um => um.user.toString() === userId.toString()
            );

            // Get other participant(s)
            const otherUsers = chat.users.filter(
                user => user._id.toString() !== userId.toString()
            );

            // Check if chat is starred by current user
            const starredInfo = chat.starred.find(
                star => star.user.toString() === userId.toString()
            );
            const isStarred = starredInfo ? starredInfo.isStarred : false;

            return {
                _id: chat._id,
                users: chat.users,
                otherUsers,
                lastMessage: chat.lastMessage,
                rentalProperty: chat.rentalProperty,
                updatedAt: chat.updatedAt,
                createdAt: chat.createdAt,
                unreadCount: unreadInfo ? unreadInfo.count : 0,
                isStarred: isStarred
            };
        });

        // Apply gender filter if provided
        if (gender && gender !== 'any') {
            formattedChats = formattedChats.filter(chat => {
                // Check if any otherUser matches the gender filter
                return chat.otherUsers.some(user =>
                    user.gender && user.gender.toLowerCase() === gender.toLowerCase()
                );
            });
        }

        // Apply language filter if provided
        if (languages && languages.length > 0) {
            // Parse languages if it's a string
            const languageList = Array.isArray(languages) ? languages : languages.split(',');

            formattedChats = formattedChats.filter(chat => {
                // Check if any otherUser has any of the filtered languages
                return chat.otherUsers.some(user => {
                    if (!user.languages || !Array.isArray(user.languages)) return false;
                    // Check if any user language matches any requested language
                    return user.languages.some(lang =>
                        languageList.includes(lang)
                    );
                });
            });
        }

        // Apply sort by star if requested
        if (sortBy === 'star') {
            // Sort starred chats first
            formattedChats.sort((a, b) => {
                if (a.isStarred && !b.isStarred) return -1;
                if (!a.isStarred && b.isStarred) return 1;
                // If both have same star status, maintain the original sorting (by updatedAt)
                return 0;
            });
        }

        res.status(200).json({
            success: true,
            count: formattedChats.length,
            data: formattedChats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching chats',
            error: error.message
        });
    }
};
// Star a chat
exports.starChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user._id;

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }

        // Check if user is part of this chat
        if (!chat.users.includes(userId)) {
            return res.status(403).json({ message: 'User not authorized to access this chat' });
        }

        // Check if the star entry for this user already exists
        const existingStarIndex = chat.starred.findIndex(
            star => star.user.toString() === userId.toString()
        );

        if (existingStarIndex > -1) {
            // Toggle star status if entry exists
            chat.starred[existingStarIndex].isStarred = !chat.starred[existingStarIndex].isStarred;
        } else {
            // Add new star entry
            chat.starred.push({
                user: userId,
                isStarred: true
            });
        }

        await chat.save();

        return res.status(200).json({
            success: true,
            isStarred: existingStarIndex > -1 ? chat.starred[existingStarIndex].isStarred : true
        });

    } catch (error) {
        console.error('Error starring chat:', error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get a single chat with all messages
exports.getChat = async (req, res) => {
    try {
        const userId = req.user.id;
        const chatId = req.params.id;

        // Validate ID format
        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid chat ID format'
            });
        }

        // Find the chat
        // Find the chat
        const chat = await Chat.findById(chatId)
            .populate('users', 'fullName email profilePicture')
            .populate('messages.sender', 'fullName profilePicture')
            .populate('messages.receiver', 'fullName')
            .populate({
                path: 'rentalProperty',
                select: 'propertyType location images monthlyPrice listedBy',
                populate: {
                    path: 'listedBy',
                    select: 'fullName email profilePicture' // select the fields you want from User
                }
            });

        // Check if chat exists
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: 'Chat not found'
            });
        }

        // Check if user is a participant
        if (!chat.users.some(u => u._id.toString() === userId)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this chat'
            });
        }

        // Mark chat as read for the current user
        await chat.markAsRead(userId);

        res.status(200).json({
            success: true,
            data: chat
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching chat',
            error: error.message
        });
    }
};

// Start a new chat
// Start a new chat
exports.startChat = async (req, res) => {
    try {
        const { receiverId, initialMessage, rentalPropertyId, image } = req.body;
        const senderId = req.user.id;

        // Validate recipient ID
        if (!mongoose.Types.ObjectId.isValid(receiverId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid recipient ID'
            });
        }

        // Prevent creating a chat with yourself
        if (senderId === receiverId) {
            return res.status(400).json({
                success: false,
                message: 'Cannot start a chat with yourself'
            });
        }

        // Check if recipient exists
        const recipient = await User.findById(receiverId);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: 'Recipient not found'
            });
        }

        // Check if rental property exists if provided
        if (rentalPropertyId && !mongoose.Types.ObjectId.isValid(rentalPropertyId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid rental property ID'
            });
        }

        // Check if a chat between these users about this property already exists
        let query = { users: { $all: [senderId, receiverId] } };

        // Add rental property to query if specified
        if (rentalPropertyId) {
            query.rentalProperty = rentalPropertyId;
        } else {
            query.rentalProperty = { $exists: false };
        }

        let existingChat = await Chat.findOne(query);

        // If chat exists, add message to it
        if (existingChat) {
            await existingChat.addMessage(senderId, receiverId, initialMessage, image);

            // Return the updated chat
            const updatedChat = await Chat.findById(existingChat._id)
                .populate('users', 'fullName profilePicture')
                .populate('messages.sender', 'fullName')
                .populate('messages.receiver', 'fullName')
                .populate('rentalProperty', 'propertyType location images');

            return res.status(200).json({
                success: true,
                message: 'Message sent to existing chat',
                data: updatedChat
            });
        }

        // Create a new chat
        const newChat = new Chat({
            users: [senderId, receiverId],
            rentalProperty: rentalPropertyId || undefined,
            messages: [{
                sender: senderId,
                receiver: receiverId,
                content: initialMessage,
                image: image || undefined,
                time: new Date()
            }],
            lastMessage: {
                content: initialMessage,
                sender: senderId,
                time: new Date()
            },
            unreadMessages: [{
                user: receiverId,
                count: 1
            }]
        });

        await newChat.save();

        // Return the new chat
        const populatedChat = await Chat.findById(newChat._id)
            .populate('users', 'fullName profilePicture')
            .populate('messages.sender', 'fullName')
            .populate('messages.receiver', 'fullName')
            .populate('rentalProperty', 'propertyType location images');

        res.status(201).json({
            success: true,
            message: 'New chat started',
            data: populatedChat
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error starting chat',
            error: error.message
        });
    }
};

// Send a message to an existing chat
// Send a message to an existing chat
exports.sendMessage = async (req, res) => {
    try {
        console.log("Send message request received");
        console.log("Request body:", req.body);
        console.log("Request file:", req.file);

        const { content } = req.body;
        const chatId = req.params.id;
        const senderId = req.user.id;

        // Validate content if no image
        if (!req.file && (!content || content.trim() === '')) {
            return res.status(400).json({
                success: false,
                message: 'Message content or image is required'
            });
        }

        // Find the chat
        const chat = await Chat.findById(chatId);

        // Check if chat exists
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: 'Chat not found'
            });
        }

        // Check if user is a participant
        if (!chat.users.includes(senderId)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to send messages to this chat'
            });
        }

        // Find receiver with fallback logic for duplicate users
        let receiverId;

        // Check if there are at least 2 users
        if (chat.users.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Chat must have at least two participants'
            });
        }

        // Check if both users are the same
        if (chat.users[0].toString() === chat.users[1].toString()) {
            // Abnormal case - both users are identical
            // Use the same user as both sender and receiver
            receiverId = chat.users[0];
        } else {
            // Normal case - find the user that's not the sender
            receiverId = chat.users.find(userId =>
                userId && userId.toString() !== senderId.toString()
            );
        }

        // Check if receiverId is found
        if (!receiverId) {
            return res.status(400).json({
                success: false,
                message: 'Could not identify the message recipient'
            });
        }

        // Handle image upload if present
        let imageUrl = null;
        if (req.file) {
            console.log("Processing image upload:", req.file.path);
            try {
                const uploadOnCloudinary = require('../utils/cloudinary');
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
        }

        // Add message to chat
        await chat.addMessage(senderId, receiverId, content || 'Image', imageUrl);

        // Return the updated chat
        const updatedChat = await Chat.findById(chatId)
            .populate('users', 'fullName profilePicture')
            .populate('messages.sender', 'fullName')
            .populate('messages.receiver', 'fullName');

        res.status(200).json({
            success: true,
            message: 'Message sent',
            data: updatedChat
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending message',
            error: error.message
        });
    }
};
// Mark chat as read
exports.markAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const chatId = req.params.id;

        // Find the chat
        const chat = await Chat.findById(chatId);

        // Check if chat exists
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: 'Chat not found'
            });
        }

        // Check if user is a participant
        if (!chat.users.some(id => id.toString() === userId.toString())) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to access this chat'
            });
        }

        // Mark as read
        await chat.markAsRead(userId);

        res.status(200).json({
            success: true,
            message: 'Chat marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking chat as read',
            error: error.message
        });
    }
};

exports.getChatsByRole = async (req, res) => {
    try {
        const userId = req.user.id;
        const { role, gender, languages, sortBy } = req.query;

        if (!role || !['renter', 'landlord'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid or missing role' });
        }

        // Step 1: Get property IDs listed by the current user
        const userProperties = await RentalProperty.find({ listedBy: userId }).select('_id');
        const userPropertyIds = userProperties.map(p => p._id.toString());

        // Step 2: Get all chats where the user is a participant
        let chats = await Chat.find({ users: userId })
            .populate({
                path: 'users',
                select: 'fullName profilePicture email gender languages'
            })
            .populate('rentalProperty', 'propertyType location images monthlyPrice')
            .populate('lastMessage.sender', 'fullName')
            .sort({ updatedAt: -1 });

        // Step 3: Filter based on role logic
        chats = chats.filter(chat => {
            if (!chat.rentalProperty) return false;
            const isUserListed = userPropertyIds.includes(chat.rentalProperty._id.toString());
            return role === 'landlord' ? isUserListed : !isUserListed;
        });

        // Step 4: Format results
        let formattedChats = chats.map(chat => {
            const unreadInfo = chat.unreadMessages.find(
                um => um.user.toString() === userId.toString()
            );

            const otherUsers = chat.users.filter(
                user => user._id.toString() !== userId.toString()
            );

            const starredInfo = chat.starred.find(
                star => star.user.toString() === userId.toString()
            );
            const isStarred = starredInfo ? starredInfo.isStarred : false;

            return {
                _id: chat._id,
                users: chat.users,
                otherUsers,
                lastMessage: chat.lastMessage,
                rentalProperty: chat.rentalProperty,
                updatedAt: chat.updatedAt,
                createdAt: chat.createdAt,
                unreadCount: unreadInfo ? unreadInfo.count : 0,
                isStarred: isStarred
            };
        });

        // Step 5: Apply gender filter
        if (gender && gender !== 'any') {
            formattedChats = formattedChats.filter(chat =>
                chat.otherUsers.some(user =>
                    user.gender && user.gender.toLowerCase() === gender.toLowerCase()
                )
            );
        }

        // Step 6: Apply language filter
        if (languages && languages.length > 0) {
            const languageList = Array.isArray(languages) ? languages : languages.split(',');

            formattedChats = formattedChats.filter(chat =>
                chat.otherUsers.some(user => {
                    if (!user.languages || !Array.isArray(user.languages)) return false;
                    return user.languages.some(lang => languageList.includes(lang));
                })
            );
        }

        // Step 7: Sort by starred if requested
        if (sortBy === 'star') {
            formattedChats.sort((a, b) => {
                if (a.isStarred && !b.isStarred) return -1;
                if (!a.isStarred && b.isStarred) return 1;
                return 0;
            });
        }

        return res.status(200).json({ success: true, data: formattedChats });
    } catch (err) {
        console.error("Error in getChatsByRole:", err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get unread message count for current user
exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        // Find all chats where the user is a participant
        const chats = await Chat.find({ users: userId });

        // Calculate total unread messages
        let totalUnread = 0;
        chats.forEach(chat => {
            const unreadInfo = chat.unreadMessages.find(
                um => um.user.toString() === userId.toString()
            );
            if (unreadInfo) {
                totalUnread += unreadInfo.count;
            }
        });

        res.status(200).json({
            success: true,
            data: {
                unreadCount: totalUnread
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting unread count',
            error: error.message
        });
    }
};

exports.searchChats = async (req, res) => {
  try {
    const { q, gender, languages, sortBy, role } = req.query;
    const userId = req.user.id;

    if (!q || q.trim() === "") {
      return res.status(400).json({ success: false, message: "Search query required" });
    }

    // ✅ Safe ObjectId conversion
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Step 1: Build base aggregate pipeline
    let pipeline = [
      { $match: { users: userObjectId } },

      {
        $lookup: {
          from: "users",
          localField: "users",
          foreignField: "_id",
          as: "users",
        },
      },
      {
        $lookup: {
          from: "rentalproperties",
          localField: "rentalProperty",
          foreignField: "_id",
          as: "rentalProperty",
        },
      },

      {
        $match: {
          $or: [
            { "lastMessage.content": { $regex: q, $options: "i" } },
            { "messages.content": { $regex: q, $options: "i" } },
            { "users.displayName": { $regex: q, $options: "i" } },
            { "users.fullName": { $regex: q, $options: "i" } }, // ✅ Full name
            { "rentalProperty.name": { $regex: q, $options: "i" } },
            { "rentalProperty.location": { $regex: q, $options: "i" } }, // ✅ Location
          ],
        },
      },
    ];

    // Step 2: Execute aggregation
    let chats = await Chat.aggregate(pipeline);

    // Step 3: Format chats
    let formattedChats = chats.map((chat) => {
      const unreadInfo = chat.unreadMessages?.find(
        (um) => um.user.toString() === userId.toString()
      );

      const otherUsers = chat.users.filter(
        (u) => u._id.toString() !== userId.toString()
      );

      const starredInfo = chat.starred?.find(
        (s) => s.user.toString() === userId.toString()
      );
      const isStarred = starredInfo ? starredInfo.isStarred : false;

      return {
        _id: chat._id,
        users: chat.users,
        otherUsers,
        lastMessage: chat.lastMessage,
        rentalProperty: chat.rentalProperty?.[0] || null,
        updatedAt: chat.updatedAt,
        createdAt: chat.createdAt,
        unreadCount: unreadInfo ? unreadInfo.count : 0,
        isStarred,
      };
    });

    // Step 4: Apply role filter (landlord/renter)
    if (role && ["landlord", "renter"].includes(role)) {
      const userProperties = await RentalProperty.find({ listedBy: userId }).select("_id");
      const userPropertyIds = userProperties.map((p) => p._id.toString());

      formattedChats = formattedChats.filter((chat) => {
        if (!chat.rentalProperty) return false;
        const isUserListed = userPropertyIds.includes(chat.rentalProperty._id.toString());
        return role === "landlord" ? isUserListed : !isUserListed;
      });
    }

    // Step 5: Apply gender filter
    if (gender && gender !== "any") {
      formattedChats = formattedChats.filter((chat) =>
        chat.otherUsers.some(
          (user) => user.gender && user.gender.toLowerCase() === gender.toLowerCase()
        )
      );
    }

    // Step 6: Apply language filter
    if (languages && languages.length > 0) {
      const languageList = Array.isArray(languages) ? languages : languages.split(",");

      formattedChats = formattedChats.filter((chat) =>
        chat.otherUsers.some((user) => {
          if (!user.languages || !Array.isArray(user.languages)) return false;
          return user.languages.some((lang) => languageList.includes(lang));
        })
      );
    }

    // Step 7: Custom sorting (✅ prioritize fullname + location matches first)
    formattedChats.sort((a, b) => {
      const aPriority =
        (a.otherUsers.some((u) => u.fullName?.match(new RegExp(q, "i"))) ? 2 : 0) +
        (a.rentalProperty?.location?.match(new RegExp(q, "i")) ? 2 : 0);

      const bPriority =
        (b.otherUsers.some((u) => u.fullName?.match(new RegExp(q, "i"))) ? 2 : 0) +
        (b.rentalProperty?.location?.match(new RegExp(q, "i")) ? 2 : 0);

      if (aPriority !== bPriority) return bPriority - aPriority;

      // Fallback: star sort or updatedAt
      if (sortBy === "star") {
        if (a.isStarred && !b.isStarred) return -1;
        if (!a.isStarred && b.isStarred) return 1;
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    res.json({ success: true, data: formattedChats });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// controllers/chatController.js
exports.hasSentMessage = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if at least one message exists where user is sender
    const hasMessage = await Chat.exists({ "messages.sender": userId });

    res.status(200).json({
      success: true,
      hasSentMessage: !!hasMessage
    });
  } catch (error) {
    console.error("Error checking if user has sent message:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};


"use client";
import LoginModal from "@/components/LoginPopup";
import MobileBottomTabs from "@/components/MobileBottomTabs";
import MessagesNavbar from "@/components/MobileMessageNavbar";
import OnBoardingPopup from "@/components/OnboardingPopup";
import SignUpModal from "@/components/RegisterPopup";
import api from "@/lib/axios";
import { useSearchParams } from "next/navigation";
import { setResultsCount } from "@/redux/slices/messageSlice";
import { openPopup, setReturnUrl } from "@/redux/slices/showPopups";
import { RootState } from "@/redux/store/store";
import { Inter } from "next/font/google";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ProfileCreationModal from "@/components/ProfileCreationPopup";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import ForgotPasswordModal from "@/components/ForgotPassword";
import toast from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

// Define interfaces based on your backend API response
interface User {
  _id: string;
  fullName: string;
  email?: string;
  profilePicture?: string;
}

interface RentalProperty {
  _id: string;
  listedBy: User;
  propertyType: string;
  location: string;
  images: string[];
  monthlyPrice: number;
  nearestIntersection: string;
}

interface Message {
  _id: string;
  sender: User;
  receiver: User;
  content: string;
  image?: string;
  time: Date;
}

interface Chat {
  _id: string;
  users: User[];
  otherUsers: User[];
  messages: Message[];
  lastMessage: {
    content: string;
    sender: string | User;
    time: Date;
  };
  rentalProperty: RentalProperty;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
  starred?: boolean; // UI state property
  isStarred?: boolean; // Backend property
}

export default function ChatList() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [messageInput, setMessageInput] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [networkError, setNetworkError] = useState<boolean>(false);
  const router = useRouter();

  //Image uploading addition
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasShownProfilePopup, setHasShownProfilePopup] =
    useState<boolean>(false);
  const [hasSentFirstMessage, setHasSentFirstMessage] =
    useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isProfileComplete, setIsProfileComplete] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const chatId = searchParams.get("chatId");

  type ChatFilter = "all" | "starred" | "unread";
  type RoleFilter = "all" | "landlord" | "renter";

  const [chatFilter, setChatFilter] = useState<ChatFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("renter");

  const [listingLength, setListingsLength] = useState(0);

  // ---------- Desktop profile (typed for TS) ----------
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const profileFileInputRef = useRef<HTMLInputElement | null>(null);

  const [profileGender, setProfileGender] = useState<string>("Select");
  const [profileAbout, setProfileAbout] = useState<string>("");
  const [profileSelectedLanguages, setProfileSelectedLanguages] = useState<
    string[]
  >([]);

  const profileLanguageOptions: string[] = [
    "English",
    "French",
    "Hindi",
    "Gujarati",
    "Punjabi",
    "Mandarin",
    "Telugu",
    "Urdu",
    "Spanish",
    "Korean",
    "Russian",
    "Filipino",
    "Tamil",
    "Malayalam",
    "Not Listed",
    "Skip",
  ];

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await api.get("/api/rentals/user/mylistings");
        console.log(response);
        setListingsLength(response.data.data.length || 0);
      } catch (error) {
        console.error("Failed to fetch listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/api/auth/get-details");

        if (res.data.success && res.data.user) {
          const user = res.data.user;

          // fill the right section fields
          setProfilePreview(user.profilePicture || null);
          setProfileGender(user.gender || "Select");
          setProfileAbout(user.aboutYou || "");
          setProfileSelectedLanguages(user.languages || []);
        }
      } catch (err) {
        console.error("Failed to load user profile:", err);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    if (chatId && chats.length > 0) {
      const chatToOpen = chats.find((c) => c._id === chatId);
      if (chatToOpen) {
        handleChatClick(chatToOpen);

        // Remove chatId from the URL
        // const params = new URLSearchParams(searchParams.toString());
        params.delete("chatId");
        router.replace(`/messages?${params.toString()}`, { scroll: false });
      }
      localStorage.removeItem("pendingMessage");
      localStorage.removeItem("pendingPropertyId");
      localStorage.removeItem("pendingReceiverId");
    }
  }, [chatId, chats]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check if token exists in localStorage
        const token = localStorage.getItem("token"); // or whatever key you use

        if (!token) {
          setIsAuthenticated(false);
          setCheckingAuth(false);
          return;
        }

        // Validate token with a lightweight API call
        const response = await api.get("/api/auth/get-details");

        if (response.data.success) {
          setIsAuthenticated(true);
          setCurrentUserId(response.data.user?._id || "");

          // const user = response.data.user;
          // If aboutYou or phoneNumber is missing, profile is incomplete
          // if (!user.aboutYou) {
          //   setIsProfileComplete(false);
          // } else {
          //   setIsProfileComplete(true);
          // }
        } else {
          // Invalid token
          localStorage.removeItem("auth_token"); // Clear invalid token
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Authentication error:", error);
        setIsAuthenticated(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  const dispatch = useDispatch();
  const { gender, languages, sortBy, isFilterApplied } = useSelector(
    (state: RootState) => state.candidateFilter,
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const blurActiveElement = () => {
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement) {
      activeElement.blur();
    }
  };

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      // Validate file size and type
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  // Remove selected image
  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Network status monitoring
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const handleOnline = () => {
      console.log("Browser is online. Fetching latest data...");
      setNetworkError(false);
      fetchChats();
    };

    const handleOffline = () => {
      console.log("Browser is offline.");
      setNetworkError(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get current user ID (stored during login)
  useEffect(() => {
    const checkAuthAndGetUser = async () => {
      try {
        setCheckingAuth(true);

        // Check if token exists in localStorage
        const token = localStorage.getItem("token"); // use your actual token key here

        if (!token) {
          console.log("No token found in localStorage");
          setIsAuthenticated(false);
          setCheckingAuth(false);
          return;
        }

        // If token exists, try to get user details
        const response = await api.get("/api/auth/get-details");

        if (response.data.success) {
          setIsAuthenticated(true);
          setCurrentUserId(response.data.user._id);
          console.log(`User authenticated with ID: ${response.data.user._id}`);
        } else {
          setIsAuthenticated(false);
          console.log("Invalid token - removed from localStorage");
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        setIsAuthenticated(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuthAndGetUser();
  }, []);
  // Fetch chats function
  // Fetch chats function
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchChats = async (retryCount = 0) => {
    if (!currentUserId) return;

    try {
      // Only block UI on first load
      if (initialLoading) setLoading(true);

      let url = "/api/chats";
      const params = new URLSearchParams();

      // 🔎 Always check if search query exists
      if (searchQuery?.trim()) {
        url = "/api/chats/search";
        params.append("q", searchQuery);

        // 👥 Add role filter if selected
        if (roleFilter === "landlord" || roleFilter === "renter") {
          params.append("role", roleFilter);
        }
      }
      // 👥 Role filter without search
      else if (roleFilter === "landlord" || roleFilter === "renter") {
        url = "/api/chats/role";
        params.append("role", roleFilter);
      }

      // ⚙️ Apply extra filters (both in search + role flows)
      if (isFilterApplied) {
        if (gender !== "any") params.append("gender", gender);
        if (languages.length > 0)
          params.append("languages", languages.join(","));
        if (sortBy) params.append("sortBy", sortBy);
      }

      // Add params to URL
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // 🚀 Fetch chats
      const response = await api.get(url, {
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
          Expires: "0",
        },
      });

      if (response.data.success) {
        // Normalize chat data
        let updatedChats: Chat[] = response.data.data.map((chat: Chat) => ({
          ...chat,
          starred: chat.isStarred || false,
        }));

        // ⭐ Filter: starred or unread
        if (chatFilter === "starred") {
          updatedChats = updatedChats.filter((chat) => chat.starred);
        } else if (chatFilter === "unread") {
          updatedChats = updatedChats.filter((chat) => chat.unreadCount > 0);
        }

        // ✅ Update state
        setChats(updatedChats);
        dispatch(setResultsCount(updatedChats.length));
      }
    } catch (error) {
      console.error("Error fetching chats:", error);
      if (retryCount < 3) {
        setTimeout(() => fetchChats(retryCount + 1), 15000);
      }
    } finally {
      setLoading(false);
      setInitialLoading(false); // turn off initial loading after first fetch
    }
  };

  const handleProfileComplete = () => {
    setIsProfileComplete(true);
    setHasShownProfilePopup(true); // Consider the popup shown once profile is completed
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const response = await api.get(`/api/chats/${chatId}`);
      if (response.data.success) {
        setMessages(response.data.data.messages || []);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Polling mechanism for chats
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!currentUserId) return;

    fetchChats();

    const interval = setInterval(() => {
      fetchChats();
      if (selectedChat?._id) {
        fetchMessages(selectedChat._id);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [
    currentUserId,
    isFilterApplied,
    gender,
    languages,
    sortBy,
    chatFilter,
    roleFilter,
    selectedChat,
    searchQuery,
  ]);

  // Fetch messages when selecting a chat
  const handleChatClick = async (chat: Chat) => {
    try {
      blurActiveElement();
      setLoading(true);
      console.log(
        `[${new Date().toISOString()}] Fetching chat details for: ${chat._id}`,
      );

      const response = await api.get(`/api/chats/${chat._id}`);

      if (response.data.success) {
        setSelectedChat(response.data.data);
        setMessages(response.data.data.messages || []);
        console.log(
          `Messages fetched: ${response.data.data.messages?.length || 0}`,
        );

        // Mark chat as read
        await api.put(`/api/chats/${chat._id}/read`);

        // Update unread count in chat list
        setChats((prevChats) =>
          prevChats.map((c) =>
            c._id === chat._id ? { ...c, unreadCount: 0 } : c,
          ),
        );

        // Scroll to the bottom after messages load
      }
    } catch (error) {
      console.error("Error fetching chat details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const popupShownBefore = localStorage.getItem("profilePopupShown");
    if (popupShownBefore === "true") {
      setHasShownProfilePopup(true);
    }
  }, []);

  // Update local storage when popup is shown
  useEffect(() => {
    if (hasShownProfilePopup) {
      localStorage.setItem("profilePopupShown", "true");
    }
  }, [hasShownProfilePopup]);

  // Scroll to bottom when messages change
  useEffect(() => {
    // Slight delay to allow DOM and images to render
    const timeout = setTimeout(() => {
      scrollToBottom();
    }, 100);

    return () => clearTimeout(timeout);
  }, [messages]);

  const handleBackClick = () => {
    // Check if profile popup should appear
    if (!isProfileComplete && hasSentFirstMessage && !hasShownProfilePopup) {
      dispatch(openPopup("ProfileCreation"));
      setHasShownProfilePopup(true); // Mark that we've shown the popup
    }

    setSelectedChat(null);
    console.log("back clicked");

    // Refresh chat list
    fetchChats();
  };

  useEffect(() => {
    // If no chat is selected, we don't want to intercept the back button
    if (!selectedChat) return;

    // 1. Push a "fake" state so the next back button click is intercepted
    window.history.pushState({ isChatOpen: true }, "");

    const handlePopState = () => {
      // If the user clicks back, this event fires.
      // We prevent the browser from actually going back and just close our chat.
      if (selectedChat) {
        handleBackClick();
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [selectedChat]); // Re-run whenever selectedChat changes

  //TODO : Add logic for starred messages
  const handleStarToggle = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent chat from opening when clicking the star

    try {
      const response = await api.post(`/api/chats/${chatId}/star`);

      if (response.data.success) {
        // Update the local state to reflect the star status change
        setChats((prevChats) =>
          prevChats.map((chat) =>
            chat._id === chatId ? { ...chat, starred: !chat.starred } : chat,
          ),
        );
      }
    } catch (error) {
      console.error("Error toggling star status:", error);
    }
  };

  const handleStarChats = () => {
    setChatFilter((prev) => (prev === "starred" ? "all" : "starred"));
  };

  const handleUnreadChats = () => {
    setChatFilter((prev) => (prev === "unread" ? "all" : "unread"));
  };
  const handleRenterChats = () => {
    console.log("renter");
    // setRoleFilter((prev) => (prev === "renter" ? "all" : "renter"));
    setRoleFilter("renter");
  };
  const handleLandlordChats = () => {
    console.log("lord");
    // setRoleFilter((prev) => (prev === "landlord" ? "all" : "landlord"));
    setRoleFilter("landlord");
  };

  const handleSendMessage = async () => {
    if ((!messageInput.trim() && !imageFile) || !selectedChat) return;

    try {
      setIsUploading(true);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append("content", messageInput.trim() || "Image");

      if (imageFile) {
        formData.append("messageImage", imageFile);
      }

      console.log(
        `[${new Date().toISOString()}] Sending message to chat: ${
          selectedChat._id
        }`,
      );

      const response = await api.post(
        `/api/chats/${selectedChat._id}/messages`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.data.success) {
        console.log(`[${new Date().toISOString()}] Message sent successfully`);

        // Set flag that user has sent a message
        setHasSentFirstMessage(true);

        setMessages(response.data.data.messages);
        setMessageInput("");
        setImageFile(null);
        if (imagePreview) {
          URL.revokeObjectURL(imagePreview);
          setImagePreview(null);
        }

        // Immediately fetch updated chat list
        fetchChats();

        // Scroll to the bottom
        scrollToBottom();
      }
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] Error sending message:`,
        error,
      );
      alert("Failed to send message. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };
  // Format relative time (e.g., "Just now", "2 min ago")
  const formatRelativeTime = (dateInput: string | Date): string => {
    const date =
      typeof dateInput === "string" ? new Date(dateInput) : dateInput;

    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60),
    );

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    return date.toLocaleDateString();
  };

  const formatChatTitle = (chat: Chat): string | null => {
    if (!chat) return null;

    console.log(chat);

    // ------------------------------
    // 👑 LANDLORD FILTER OVERRIDE
    // ------------------------------
    if (roleFilter === "landlord") {
      if (chat.otherUsers && chat.otherUsers.length > 0) {
        return chat.otherUsers[0].fullName;
      }

      if (chat.lastMessage && chat.lastMessage.sender) {
        let senderName = "";
        let senderId = "";

        if (typeof chat.lastMessage.sender === "string") {
          senderId = chat.lastMessage.sender;
          const senderObj = chat.users.find((u) => u._id === senderId);
          senderName = senderObj?.fullName || "Unknown";
        } else {
          senderId = chat.lastMessage.sender._id;
          senderName = chat.lastMessage.sender.fullName;
        }

        if (senderId === currentUserId) {
          const other = chat.users.find((u) => u._id !== currentUserId);
          return other ? other.fullName : "Chat";
        }

        return senderName;
      }

      return "Unknown User";
    }

    // ------------------------------
    // 🏠 RENTER / DEFAULT LOGIC
    // ------------------------------
    else {
      let title: string | null = null;

      // 1. FALLBACK: Check Location SECOND
      // Only runs if intersection was empty/missing
      if (
        chat.rentalProperty?.location &&
        chat.rentalProperty.location.trim() !== ""
      ) {
        title = chat.rentalProperty.location;
      }

      // 2. PRIORITY: Check Nearest Intersection FIRST
      // We check if it exists AND is not just empty spaces
      else if (
        chat.rentalProperty?.nearestIntersection &&
        chat.rentalProperty.nearestIntersection.trim() !== ""
      ) {
        title = chat.rentalProperty.nearestIntersection;
      }

      // 3. Final fallback
      if (!title) return "Chat";

      // Truncate long titles
      if (title.length > 40) {
        title = title.substring(0, 40) + "…";
      }

      return title;
    }
  };

  const getOtherUser = (chat: Chat, currentUserId: string) => {
    return chat.users.find((u) => u._id !== currentUserId) || null;
  };

  const otherUser =
    selectedChat && currentUserId
      ? getOtherUser(selectedChat, currentUserId)
      : null;

  return (
    <div className="h-screen w-screen flex flex-col fixed">
      {checkingAuth ? (
        // Show loading spinner while checking authentication
        <div className="h-full flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        // Locked inbox screen similar to the image
        <div
          className={`flex min-h-screen flex-col bg-black ${inter.className}`}
        >
          {/* Header */}
          <div className="bg-black text-white p-4 text-center">
            <h1 className={`text-sm font-medium ${inter.className}`}>
              Messages
            </h1>
            {/* Inbox heading */}
            <div className="flex mt-4">
              <h2 className="text-2xl font-bold">Inbox</h2>
            </div>
          </div>

          {/* Locked messages content */}
          <div className="flex-grow rounded-t-3xl flex bg-white flex-col items-center p-6">
            <div className="">
              <Image
                alt="keylock"
                src={"/icons/message.svg"}
                height={15}
                width={130}
                className=" mb-5"
              />
            </div>
            <h3 className="text-xl font-semibold text-[#2C3C4E] mb-2">
              Log in to see messages
            </h3>
            <p className="text-[#2C3C4E] text-center font-light mb-8">
              Once you login, you will find the messages here.
            </p>
            <button
              onClick={() => {
                const currentUrl =
                  window.location.pathname + window.location.search;
                dispatch(setReturnUrl(currentUrl));
                dispatch(openPopup("onboarding"));
              }}
              className="bg-black text-white py-3 px-6 rounded-full w-full sm:w-[400px] text-center font-medium"
            >
              Login
            </button>
          </div>

          {/* Bottom navigation bar */}
          <OnBoardingPopup />
          <SignUpModal />
          <ForgotPasswordModal />
          <LoginModal />

          <div className="sticky bottom-0 bg-[#1C1C1C] z-10">
            <MobileBottomTabs />
          </div>
        </div>
      ) : (
        // Original component content when authenticated
        <>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageChange}
          />

          {/* Network Error Banner */}
          {networkError && (
            <div className="bg-red-500 text-white p-2 text-center">
              You are offline. Some features may be unavailable.
            </div>
          )}

          {/* Mobile View */}
          <div
            className="md:hidden flex flex-col bg-[#1c1c1c]"
            style={{ height: "100dvh" }}
          >
            {selectedChat ? (
              // CHAT CONVERSATION VIEW - FIXED LAYOUT
              <div className="flex flex-col h-screen w-screen">
                {/* Fixed Header */}
                <header
                  className={`${inter.className} sticky top-0 bg-[#1F1F21] p-5 flex items-center justify-between`}
                >
                  <div className="flex items-center">
                    {/* Back Button */}
                    <button onClick={handleBackClick} className="mr-4">
                      <Image
                        src="/icons/backbuttonn.svg"
                        alt="Back"
                        width={32}
                        height={32}
                        className="w-8 h-8 flex-shrink-0" // Good practice to add it here too
                      />
                    </button>

                    {/* Main Image - FIXED */}
                    <Image
                      src={
                        otherUser?.profilePicture || "/icons/similarlisting.png"
                      }
                      alt="User"
                      width={40}
                      height={40}
                      className="rounded-full flex-shrink-0 object-cover w-[40px] h-[40px] mr-3"
                    />

                    {/* Chat Title */}
                    <span className="text-white font-inter text-[14px] font-medium leading-[194%]">
                      {formatChatTitle(selectedChat)}
                    </span>
                  </div>

                  {/* View Button */}
                  <button
                    onClick={() => {
                      if (!selectedChat || !selectedChat.rentalProperty) return;
                      const isOwner =
                        selectedChat.rentalProperty.listedBy._id ===
                        currentUserId;
                      const otherUser = selectedChat.users.find(
                        (user) => user._id !== currentUserId,
                      );
                      if (isOwner && otherUser) {
                        router.push(`/show-profile/${otherUser._id}`);
                      } else if (selectedChat.rentalProperty) {
                        router.push(
                          `/show-listing/${selectedChat.rentalProperty._id}`,
                        );
                      }
                    }}
                    className="rounded-[57px] bg-[#353537] px-6 py-1.5 flex-shrink-0" // Added shrink-0 here just in case
                  >
                    <span className="text-white text-center text-[12px] font-medium leading-[194%]">
                      View
                    </span>
                  </button>
                </header>

                {/* Messages Area - ONLY THIS PART SCROLLS */}
                <div className="flex-1 overflow-y-auto rounded-t-3xl bg-white">
                  <div className="p-5 flex flex-col">
                    <>
                      {messages?.map((message) => (
                        <div
                          key={message._id}
                          className={`mb-3 ${
                            message.sender._id === currentUserId
                              ? "self-end ml-auto"
                              : "self-start text-left mr-auto"
                          }`}
                        >
                          <div
                            className={`max-w-64 p-3 ${
                              message.sender._id === currentUserId
                                ? "rounded-tl-xl rounded-bl-xl rounded-tr-xl bg-[#0A84FF]"
                                : "rounded-tr-xl rounded-br-xl rounded-tl-xl bg-[#F4F4F4]"
                            }`}
                          >
                            <p
                              className={`${
                                message.sender._id === currentUserId
                                  ? "text-white font-medium"
                                  : "text-[#2C3C4E] font-normal"
                              } font-inter text-sm leading-relaxed max-w-64 break-words overflow-wrap`}
                            >
                              {message.content}
                            </p>
                            {message.image && (
                              <Image
                                src={message.image}
                                // <Image
                                // src={
                                //     listingLength > 0
                                //       ? message.users?.[0]?.profilePicture || "/icons/similarlisting.png"
                                //       : chat.rentalProperty?.images?.[0] || "/icons/similarlisting.png"
                                //   }
                                alt="Attachment"
                                width={200}
                                height={150}
                                className="mt-2 rounded-md"
                              />
                            )}
                          </div>
                          <span
                            className="text-xs"
                            style={{
                              fontSize: "12px",
                              color: "rgba(44, 60, 78, 0.80)",
                              fontFamily: "Inter",
                              fontWeight: 400,
                              lineHeight: "194%",
                              display: "block",
                            }}
                          >
                            {new Date(message.time).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ))}

                      {imagePreview && (
                        <div className="w-full max-w-xs mx-auto my-4 relative">
                          <div className="relative">
                            <Image
                              src={imagePreview}
                              alt="Selected image"
                              width={300}
                              height={200}
                              className="rounded-lg w-full h-auto"
                            />
                            <button
                              onClick={handleRemoveImage}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black bg-opacity-60 text-white flex items-center justify-center"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </>
                  </div>
                </div>

                {/* Fixed Footer with Input */}
                <footer className="bg-[#1C1C1C] sticky bottom-0 w-full">
                  {!isProfileComplete && (
                    <div className="flex flex-row items-center py-4 px-5">
                      <div className="flex items-center bg-white rounded-full p-2 mr-3">
                        <Image
                          src={"/icons/usercomplete.svg"}
                          alt="create Profile"
                          height={24}
                          width={24}
                        />
                      </div>
                      <div className="text-white font-normal text-sm">
                        <span
                          onClick={() => {
                            router.push("/complete-account");
                          }}
                          className="font-medium underline"
                        >
                          Create your profile
                        </span>{" "}
                        to ensure landlords <br /> respond promptly to your
                        messages.
                      </div>
                    </div>
                  )}
                  <div className="flex py-4 px-6 items-center space-x-4">
                    <button
                      className="w-10 h-10 rounded-full bg-white flex items-center justify-center"
                      onClick={handleImageClick}
                      disabled={isUploading}
                    >
                      <Image
                        src="/icons/plusicon.svg"
                        alt="add"
                        height={120}
                        width={120}
                        className="w-4 h-4 filter invert"
                      />
                    </button>
                    <input
                      type="text"
                      placeholder="Type your message"
                      className="flex-grow rounded-md px-3 py-4 bg-white text-black text-sm placeholder-[#7D7D7D] outline-none"
                      style={{
                        fontFamily: "Inter",
                        fontWeight: 400,
                        fontSize: "16px",
                      }}
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      disabled={isUploading}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    <button
                      className={`w-10 h-10 rounded-full ${
                        isUploading ? "bg-gray-400" : "bg-[#007AFF]"
                      } flex items-center justify-center`}
                      onClick={handleSendMessage}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Image
                          src="/icons/sendicon.svg"
                          alt="Send"
                          width={128}
                          height={128}
                          className="h-4 w-4"
                        />
                      )}
                    </button>
                  </div>
                </footer>
              </div>
            ) : (
              // CHAT LIST VIEW
              <div className="flex flex-col h-screen w-screen">
                {/* Fixed Header */}
                {
                  <header className="flex-none">
                    <MessagesNavbar
                      handleStarChats={handleStarChats}
                      handleUnreadChats={handleUnreadChats}
                      handleRenterChats={handleRenterChats}
                      handleLandlordChats={handleLandlordChats}
                      chatFilter={chatFilter}
                      roleFilter={roleFilter}
                      setSearchQuery={setSearchQuery}
                    />
                  </header>
                }

                {/* Chat List - Scrollable Area */}
                <div className="flex-1 overflow-y-auto bg-white mt-5 rounded-t-3xl">
                  {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-5 text-center">
                      <p className="text-gray-500">No messages yet</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Your conversations will appear here
                      </p>
                    </div>
                  ) : (
                    chats?.map((chat) => (
                      <div key={chat._id}>
                        <div
                          className={`${
                            chat.unreadCount > 0 ? "bg-[#F9F9F9]" : "bg-white"
                          } flex justify-between items-start p-5 cursor-pointer`}
                          onClick={() => handleChatClick(chat)}
                        >
                          {/* Left Section: Image + Text */}
                          <div className="flex items-center flex-1 min-w-0">
                            <Image
                              src={
                                listingLength > 0
                                  ? chat.otherUsers?.[0]?.profilePicture ||
                                    "/icons/similarlisting.png"
                                  : chat.rentalProperty?.images?.[0] ||
                                    "/icons/similarlisting.png"
                              }
                              alt="Thumbnail"
                              width={40}
                              height={40}
                              className="rounded-full h-10 w-10 mr-3 object-cover"
                            />

                            <div className="flex flex-col space-y-2 flex-1 min-w-0">
                              {/* Title + Date Row */}
                              <div className="flex items-center justify-between w-full">
                                <span
                                  className="font-semibold text-[#2C3C4E] truncate"
                                  style={{
                                    fontFamily: "Inter",
                                    fontSize: "14px",
                                    lineHeight: "124%",
                                  }}
                                  // title={formatChatTitle(chat)} // tooltip
                                >
                                  {formatChatTitle(chat)}
                                </span>
                                <span
                                  style={{
                                    color: "#2C3C4E",
                                    fontFamily: "Inter",
                                    lineHeight: "120%",
                                  }}
                                  className={`${
                                    chat.unreadCount === 0
                                      ? "font-normal"
                                      : "font-medium"
                                  } text-sm whitespace-nowrap ml-2`}
                                >
                                  {formatRelativeTime(chat.lastMessage.time)}
                                </span>
                              </div>

                              {/* Last Message */}
                              <span
                                style={{
                                  color: "#2C3C4E",
                                  fontFamily: "Inter",
                                  fontSize: "14px",
                                  fontWeight: 400,
                                  lineHeight: "120%",
                                }}
                                className="flex items-center truncate"
                              >
                                {chat.unreadCount > 0 && (
                                  <p className="h-1.5 w-1.5 rounded-full bg-[#0A84FF] mr-2 flex-shrink-0"></p>
                                )}
                                {chat.lastMessage?.content || "No messages yet"}
                              </span>
                            </div>
                          </div>

                          {/* Right Section: Star */}
                          <div className="flex flex-col items-end flex-shrink-0 ml-3">
                            <div className="mt-1">
                              <svg
                                width="48"
                                height="48"
                                viewBox="0 0 20 18"
                                className="h-6 w-6"
                                onClick={(e) => handleStarToggle(chat._id, e)}
                              >
                                <path
                                  d="M9.04894 0.927052C9.3483 0.00574112 10.6517 0.00573993 10.9511 0.927051L12.4697 5.60081C12.6035 6.01284 12.9875 6.2918 13.4207 6.2918H18.335C19.3037 6.2918 19.7065 7.53141 18.9228 8.10081L14.947 10.9894C14.5966 11.244 14.4499 11.6954 14.5838 12.1074L16.1024 16.7812C16.4017 17.7025 15.3472 18.4686 14.5635 17.8992L10.5878 15.0106C10.2373 14.756 9.7627 14.756 9.41221 15.0106L5.43648 17.8992C4.65276 18.4686 3.59828 17.7025 3.89763 16.7812L5.41623 12.1074C5.55011 11.6954 5.40345 11.244 5.05296 10.9894L1.07722 8.10081C0.293507 7.53141 0.696283 6.2918 1.66501 6.2918H6.57929C7.01252 6.2918 7.39647 6.01284 7.53035 5.60081L9.04894 0.927052Z"
                                  fill={chat.starred ? "#FFBA1A" : "#D9D9D9"}
                                />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <hr />
                      </div>
                    ))
                  )}
                  {/* Add padding at the bottom for mobile navigation */}
                  <div className="h-36"></div>
                </div>

                {/* Fixed Footer with Bottom Tabs */}
                <footer className="fixed bottom-0 w-full">
                  <MobileBottomTabs />
                </footer>
              </div>
            )}
            <ProfileCreationModal onConfirm={handleProfileComplete} />
          </div>

          {/* =======================
        DESKTOP VIEW
        - Uses "hidden md:flex" to appear only on md+ screens
       ======================= */}
          <div className="hidden md:flex flex-col h-screen bg-[#1c1c1c]">
            {/* Navbar */}
            <div className="h-auto">
              {" "}
              {/* Updated: removed h-full to prevent cutting */}
              <MessagesNavbar
                handleStarChats={handleStarChats}
                handleUnreadChats={handleUnreadChats}
                handleRenterChats={handleRenterChats}
                handleLandlordChats={handleLandlordChats}
                chatFilter={chatFilter}
                roleFilter={roleFilter}
                setSearchQuery={setSearchQuery}
                // selectedChat={selectedChat}
                // currentUserId={currentUserId}
              />
            </div>

            {/* Desktop View - 3 sections */}
            <div className="flex flex-1 bg-white rounded-t-3xl overflow-hidden">
              {" "}
              {/* Updated: replaced h-full with flex-1 */}
              {/* Left sidebar - Message list */}
              <div className="w-full border-r rounded-tl-3xl overflow-y-auto bg-white flex justify-end">
                {" "}
                {/* Updated: added overflow-y-auto */}
                <div className="w-full h-auto">
                  {" "}
                  {/* Updated: removed h-full to avoid cutting */}
                  {loading ? (
                    <div className="flex h-full items-center justify-center">
                      <p>Loading...</p>
                    </div>
                  ) : chats.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                      <p className="text-gray-500">No messages yet</p>
                    </div>
                  ) : (
                    chats?.map((chat) => (
                      <div key={chat?._id}>
                        <div
                          className={`${
                            selectedChat?._id === chat._id ? "bg-[#F9F9F9]" : ""
                          } flex justify-between items-start h-20 p-5 cursor-pointer`}
                          onClick={() => handleChatClick(chat)}
                        >
                          <div className="flex items-start">
                            <Image
                              src={
                                chat.rentalProperty?.images?.[0] ||
                                "/icons/similarlisting.png"
                              }
                              alt="Thumbnail"
                              width={40}
                              height={40}
                              className="rounded-full w-10 h-10 mr-3"
                            />
                            <div className="flex flex-col">
                              <div className="flex items-center">
                                <span className="text-[#2C3C4E] font-inter text-[14px] font-semibold leading-[124%]">
                                  {formatChatTitle(chat)}
                                </span>
                                <span className="text-[#2C3C4E] text-[10px] font-normal ml-2">
                                  {formatRelativeTime(
                                    chat.lastMessage?.time
                                      ? chat.lastMessage.time.toString()
                                      : chat.updatedAt,
                                  )}
                                </span>
                              </div>
                              <div className="mt-1">
                                <span className="text-[#2C3C4E] font-inter text-[14px] font-medium leading-[120%]">
                                  {chat.lastMessage?.content ||
                                    "No messages yet"}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-auto">
                            <svg
                              width="48"
                              height="48"
                              viewBox="0 0 20 18"
                              className="h-6 w-6"
                              onClick={(e) => handleStarToggle(chat._id, e)}
                            >
                              <path
                                d="M9.04894 0.927052C9.3483 0.00574112 10.6517 0.00573993 10.9511 0.927051L12.4697 5.60081C12.6035 6.01284 12.9875 6.2918 13.4207 6.2918H18.335C19.3037 6.2918 19.7065 7.53141 18.9228 8.10081L14.947 10.9894C14.5966 11.244 14.4499 11.6954 14.5838 12.1074L16.1024 16.7812C16.4017 17.7025 15.3472 18.4686 14.5635 17.8992L10.5878 15.0106C10.2373 14.756 9.7627 14.756 9.41221 15.0106L5.43648 17.8992C4.65276 18.4686 3.59828 17.7025 3.89763 16.7812L5.41623 12.1074C5.55011 11.6954 5.40345 11.244 5.05296 10.9894L1.07722 8.10081C0.293507 7.53141 0.696283 6.2918 1.66501 6.2918H6.57929C7.01252 6.2918 7.39647 6.01284 7.53035 5.60081L9.04894 0.927052Z"
                                fill={chat.starred ? "#FFBA1A" : "#D9D9D9"}
                              />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              {/* Middle section - Chat/Message view */}
              <div className=" flex flex-col border-r w-full">
                {" "}
                {/* Updated: replaced w-full h-full with flex-1 */}
                {selectedChat ? (
                  <>
                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto p-6">
                      {" "}
                      {/* Updated: added flex-1 and overflow-y-auto */}
                      {messages?.map((message) => (
                        <div
                          key={message._id}
                          className={`mb-4 max-w-52 ${
                            message.sender._id === currentUserId
                              ? "ml-auto"
                              : "mr-auto"
                          }`}
                        >
                          <div
                            className={`p-4 ${
                              message.sender._id === currentUserId
                                ? "rounded-tl-xl rounded-bl-xl rounded-tr-xl bg-[#0A84FF] text-white"
                                : "rounded-tr-xl rounded-br-xl rounded-tl-xl bg-[#F4F4F4] text-black"
                            } `}
                          >
                            <p className="font-inter text-[15px] font-normal leading-relaxed">
                              {message.content}
                            </p>
                            {message.image && (
                              <Image
                                src={message.image}
                                alt="Attachment"
                                width={200}
                                height={150}
                                className="mt-2 rounded-md"
                              />
                            )}
                          </div>
                          <span
                            className={`text-xs text-[rgba(44,60,78,0.8)] mt-1 ${
                              message.sender._id === currentUserId
                                ? "text-right"
                                : "text-left"
                            }`}
                          >
                            {new Date(message.time).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat input */}
                    <div className="p-4 border-t flex items-center bg-[#F4F4F4]">
                      <button
                        className="w-10 h-10 rounded-full bg-white flex items-center justify-center mr-3"
                        onClick={handleImageClick}
                        disabled={isUploading}
                      >
                        <Image
                          src="/icons/plusiconsend.svg"
                          alt="add"
                          height={120}
                          width={120}
                          className="w-3 h-3"
                        />
                      </button>

                      {imagePreview && (
                        <div className="relative mr-2">
                          <div className="h-10 w-10 bg-gray-200 rounded-md overflow-hidden">
                            <Image
                              src={imagePreview}
                              alt="Preview"
                              width={40}
                              height={40}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            onClick={handleRemoveImage}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      )}

                      <input
                        type="text"
                        placeholder="Type your message"
                        className="flex-grow rounded-md px-4 py-3 bg-white text-[#7D7D7D] text-sm placeholder-[#7D7D7D] outline-none"
                        style={{
                          fontFamily: "Inter",
                          fontWeight: 400,
                        }}
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        disabled={isUploading}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                      />

                      <button
                        className={`w-10 h-10 rounded-full ${
                          isUploading ? "bg-gray-400" : "bg-[#007AFF]"
                        } flex items-center justify-center ml-3`}
                        onClick={handleSendMessage}
                        disabled={isUploading}
                      >
                        {isUploading ? (
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Image
                            src="/icons/sendicon.svg"
                            alt="Send"
                            width={120}
                            height={120}
                            className="h-4 w-4"
                          />
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1">
                    {" "}
                    {/* Updated: added flex-1 */}
                    <p className="text-gray-500">
                      Select a conversation to start chatting
                    </p>
                  </div>
                )}
              </div>
              {/* Right section - Profile completion */}
              <div className="w-full overflow-y-auto bg-white">
                <div className="flex flex-col items-center p-6 h-full">
                  <h2 className="text-xl font-semibold mb-2">
                    Complete your profile!
                  </h2>
                  <p className="text-base mb-6">Stand out and Shine ✨</p>

                  {/* PROFILE PHOTO */}
                  <div className="relative w-24 h-24 overflow-visible">
                    <div className="relative w-24 h-24">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <Image
                          src={
                            profilePreview ||
                            "/icons/personaldetailplaceholder.svg"
                          }
                          alt="profile"
                          width={96}
                          height={96}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => profileFileInputRef.current?.click()}
                      className="absolute bottom-2 right-2 bg-[#007AFF] text-white
                            rounded-full w-5 h-5 flex items-center justify-center shadow text-xs"
                    >
                      +
                    </button>

                    <input
                      type="file"
                      ref={profileFileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setProfileImageFile(file);
                        // createObjectURL returns string
                        setProfilePreview(URL.createObjectURL(file));
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => profileFileInputRef.current?.click()}
                    className="text-sm text-gray-600 mb-6"
                  >
                    Add your profile picture
                  </button>

                  {/* FORM */}
                  <div className="w-full max-w-md space-y-5">
                    {/* GENDER */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Gender
                      </label>
                      <select
                        value={profileGender}
                        onChange={(e) => setProfileGender(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      >
                        <option value="Select">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* LANGUAGES */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Select the languages that apply
                      </label>

                      <div className="grid grid-cols-4 gap-2">
                        {profileLanguageOptions.map((lang) => {
                          const isSelected =
                            profileSelectedLanguages.includes(lang);
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() =>
                                setProfileSelectedLanguages((prev: string[]) =>
                                  prev.includes(lang)
                                    ? prev.filter((l) => l !== lang)
                                    : [...prev, lang],
                                )
                              }
                              className={`px-3 py-1 rounded-full text-xs border ${
                                isSelected
                                  ? "bg-[#007AFF] text-white border-[#007AFF]"
                                  : "border-gray-400 text-gray-700"
                              }`}
                            >
                              {lang}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ABOUT */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        About you?
                      </label>
                      <textarea
                        value={profileAbout}
                        onChange={(e) => setProfileAbout(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                        rows={4}
                        placeholder="Eg: work, hobby, lifestyle, anything"
                      />
                    </div>

                    {/* SAVE BUTTON */}
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const formData = new FormData();
                          if (profileImageFile)
                            formData.append("profilePicture", profileImageFile);
                          formData.append("gender", profileGender);
                          formData.append("aboutYou", profileAbout);

                          profileSelectedLanguages.forEach((lang) =>
                            formData.append("languages", lang),
                          );

                          await api.put("/api/auth/update-profile", formData, {
                            headers: { "Content-Type": "multipart/form-data" },
                          });

                          // SUCCESS TOAST
                          toast("Profile updated successfully!", {
                            icon: (
                              <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            ),
                            duration: 2000,
                            position: "bottom-right",
                            style: {
                              background: "rgba(31,31,33,1)",
                              color: "#fff",
                            },
                          });
                        } catch (err) {
                          console.error("Profile save failed:", err);

                          // ERROR TOAST
                          toast("Failed to save profile", {
                            icon: (
                              <div className="bg-red-500 p-2 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" />
                                </svg>
                              </div>
                            ),
                            duration: 3000,
                            position: "bottom-right",
                            style: {
                              background: "rgba(31,31,33,1)",
                              color: "#fff",
                            },
                          });
                        }
                      }}
                      className="w-full bg-black text-white rounded-full py-2 font-medium mt-6"
                    >
                      Save
                    </button>
                    <p></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

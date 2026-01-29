"use client";

import AuthCallback from "@/components/AuthCallback";
import MobileBottomTabs from "@/components/MobileBottomTabs";
import Navbar from "@/components/NavBar";
import PropertyCardCarousel from "@/components/PropertyCard";
import TabsBar from "@/components/TabsBar";
import { fetchPropertiesByCategory } from "@/redux/slices/categorySlice";
import { selectIsPopupOpen } from "@/redux/slices/showPopups";
import { RootState } from "@/redux/store/store";
import axios from "axios";
import api from "@/lib/axios";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const inter = Inter({ subsets: ["latin"] });

// Your API base URL - should come from env vars in production
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Define category type for type safety
type CategoryType =
  | "privateRoom"
  | "apartments"
  | "houses"
  | "sharing"
  | "basement";

// Define the property type map
const categoryToPropertyTypeMap: Record<CategoryType, string[]> = {
  privateRoom: ["Private room in Apartment", "Private room in House"],
  apartments: ["Apartment / Condo"],
  houses: ["House / Townhouse"],
  sharing: ["Shared Room in House", "Shared Room in Apartment"],
  basement: ["Basement"],
};

interface WishlistedId {
  _id: string;
}

interface RentalProperty {
  _id: string;
  listedBy: User;
  propertyType: string;
  location: string;
  images: string[];
  monthlyPrice: number;
}

export interface User {
  _id: string;
  email: string;
  fullName: string;
  profilePicture: string;
  wishlist: string[]; // Assuming IDs of wishlisted items
  listingsCreated: string[]; // Assuming IDs of created listings
  accountActivity: boolean;
  listingActivity: boolean;
  phoneNumber: number;
  messages: boolean;
  languages: string[];
  gender: "male" | "female" | "rather not say" | string;
  role: "user" | "admin" | string;
  isActive: boolean;
  lastLogin: string; // ISO date string
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  __v: number; // MongoDB version key
  displayName: string;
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

export default function Home() {
  const router = useRouter();
  const dispatch = useDispatch();

  const isAnyAuthPopupOpen = useSelector(
    (state: RootState) =>
      selectIsPopupOpen(state, "onboarding") ||
      selectIsPopupOpen(state, "login") ||
      selectIsPopupOpen(state, "signup"),
  );

  // State and ref for bottom bar visibility
  const [bottomBarVisible, setBottomBarVisible] = useState(true);
  // State for tracking if the content is docked
  const [contentDocked, setContentDocked] = useState(false);
  // State for tracking transition position
  const [dockPosition, setDockPosition] = useState(0);
  // State to store navbar height
  const [navbarHeight, setNavbarHeight] = useState(0);
  console.log("Navbar height:", navbarHeight);

  // Add state to track initial load
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  // Add state to track if device is mobile
  const [isMobileView, setIsMobileView] = useState(false);

  // State for properties filtered by location
  const [propertiesByLocation, setPropertiesByLocation] = useState([]);
  const [isLoadingLocationProperties, setIsLoadingLocationProperties] =
    useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [, setCheckingAuth] = useState<boolean>(true);
  const [wishlistedId, setWishlistedId] = useState<WishlistedId[]>([]);
  // const [currentUserId, setCurrentUserId] = useState<string>("");
  // const [chatExists, setChatExists] = useState<boolean>(false);
  // const [chatId, setChatId] = useState<string>("");

  // Get location state from Redux
  const { selectedLocation } = useSelector(
    (state: RootState) => state.location,
  );

  const prevScrollY = useRef(0);
  const scrollableContentRef = useRef<HTMLDivElement>(null);
  const whiteContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const SCROLL_POSITION_KEY = "home_scroll_pos";

  // Get category state values
  const selectedCategory = useSelector(
    (state: RootState) => state.category.selectedCategory,
  ) as CategoryType;
  const properties = useSelector(
    (state: RootState) => state.category.properties,
  );
  const status = useSelector((state: RootState) => state.category.status);
  const error = useSelector((state: RootState) => state.category.error);
  const shouldRefetch = useSelector(
    (state: RootState) => state.category.shouldRefetch,
  );
  const isFilterModalOpen = useSelector(
    (state: RootState) => state.filterModal.isOpen,
  );

  useEffect(() => {
    const clearPendingMessage = () => {
      console.log("🧹 Clearing pending message data from localStorage");
      localStorage.removeItem("pendingMessage");
      localStorage.removeItem("pendingPropertyId");
      localStorage.removeItem("pendingReceiverId");
    };

    const findOrCreateChat = async (token: string): Promise<string | null> => {
      const sendMessage = localStorage.getItem("pendingMessage");
      const propertyId = localStorage.getItem("pendingPropertyId");
      const receiverId = localStorage.getItem("pendingReceiverId");

      console.log("📩 Pending message details:", {
        sendMessage,
        propertyId,
        receiverId,
      });

      if (!sendMessage || !propertyId || !receiverId) {
        console.warn("⚠️ Missing one of the pending message items.");
        return null;
      }

      try {
        console.log("🔑 Verifying token...");
        const userResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-details`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (!userResponse.ok) {
          console.error("❌ Token verification failed");
          clearPendingMessage();
          return null;
        }

        const userData = await userResponse.json();
        const currentUserId = userData.user?._id;
        console.log("👤 Current user ID:", currentUserId);

        if (receiverId === currentUserId) {
          console.warn("🚫 Receiver ID equals current user ID — skipping.");
          clearPendingMessage();
          return null;
        }

        console.log("💬 Fetching existing chats...");
        const chatsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/chats`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const chatData = await chatsResponse.json();
        const existingChat = chatData.data?.find(
          (chat: Chat) =>
            chat.rentalProperty?._id === propertyId &&
            chat.otherUsers.some((user: User) => user._id === receiverId),
        );

        if (existingChat) {
          console.log("✅ Existing chat found:", existingChat._id);
          clearPendingMessage();
          return existingChat._id;
        }

        console.log("🆕 Creating new chat...");
        const createChatResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/chats`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              receiverId,
              initialMessage: sendMessage,
              rentalPropertyId: propertyId,
            }),
          },
        );

        const newChat = await createChatResponse.json();
        console.log("🎉 New chat created:", newChat.data._id);

        clearPendingMessage();
        return newChat.data._id;
      } catch (error) {
        console.error("💥 Error in findOrCreateChat:", error);
        clearPendingMessage();
        return null;
      }
    };

    const processPendingMessage = async () => {
      let token = localStorage.getItem("token");
      let retries = 0;

      while (!token && retries < 10) {
        console.log(`⏳ Waiting for token... attempt ${retries + 1}`);
        await new Promise((resolve) => setTimeout(resolve, 500));
        token = localStorage.getItem("token");
        retries++;
      }

      if (!token) {
        console.error("❌ No token found after waiting — aborting");
        return;
      }

      console.log("✅ Token found:", token);
      const chatId = await findOrCreateChat(token);
      console.log("➡️ Final chatId result:", chatId);

      if (chatId) {
        console.log("📨 Redirecting to:", `/messages/${chatId}`);
        router.push(`/messages?chatId=${chatId}`);
      } else {
        console.warn("⚠️ No chatId found, not redirecting.");
      }
    };

    console.log("🚀 useEffect mounted: starting pending message check...");
    processPendingMessage();
  }, [router]);

  // Calculate how far to move the content when docked
  const dockedTopPosition = -165;

  // Check if the current view is mobile
  useEffect(() => {
    const checkIfMobile = () => {
      // Using 768px as the breakpoint for mobile/desktop (md in Tailwind)
      setIsMobileView(window.innerWidth < 768);
    };

    // Check initially
    checkIfMobile();

    // Re-check on window resize
    window.addEventListener("resize", checkIfMobile);

    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  // Measure header height on mount and window resize
  useEffect(() => {
    const measureHeaderHeight = () => {
      if (headerRef.current) {
        // Get the actual height of the header element
        const height = headerRef.current.offsetHeight;
        setNavbarHeight(height);
      }
    };

    // Measure initially
    measureHeaderHeight();

    // Re-measure on window resize
    window.addEventListener("resize", measureHeaderHeight);

    return () => {
      window.removeEventListener("resize", measureHeaderHeight);
    };
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check if token exists in localStorage
        const token = localStorage.getItem("token");

        if (!token) {
          setIsAuthenticated(false);
          setCheckingAuth(false);
          return;
        }

        // Validate token with a lightweight API call
        const response = await api.get("/api/auth/get-details");

        if (response.data.success) {
          setIsAuthenticated(true);
        } else {
          // Invalid token
          localStorage.removeItem("token"); // Clear invalid token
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

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchWishlist = async () => {
      try {
        const response = await api.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist`,
        );

        if (response.data.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ids = response.data.wishlist.map((item: any) => item._id);
          setWishlistedId(ids);
        } else {
          console.error("Failed to load wishlist");
        }
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };

    fetchWishlist();
  }, [isAuthenticated]);

  useEffect(() => {
    console.log("Updated wishlistedId:", wishlistedId);
  }, [wishlistedId]);

  // Set up scroll event listener for the inner scrollable div
  useEffect(() => {
    const scrollableContent = scrollableContentRef.current;

    if (!scrollableContent || !isMobileView) return;

    let isScrollingUp = false;
    let lastScrollTop = 0;

    const handleScroll = () => {
      // Only apply scroll effects on mobile
      if (!isMobileView) return;

      const currentScrollY = scrollableContent.scrollTop;

      // Determine scroll direction
      isScrollingUp = currentScrollY < lastScrollTop;
      lastScrollTop = currentScrollY;

      // If we're scrolling down, hide the bottom bar and dock the content
      if (!isScrollingUp && currentScrollY > 50) {
        setBottomBarVisible(false);
        setContentDocked(true);
        setDockPosition(dockedTopPosition);
      }
      // If we're scrolling up and near the top (< 50px)
      else if (isScrollingUp && currentScrollY < 50) {
        setBottomBarVisible(true);

        // No delay - immediately start the animation
        setDockPosition(0);

        // Only change the contentDocked state after animation completes
        // This ensures the animation plays smoothly without a sudden snap
        setTimeout(() => {
          setContentDocked(false);
        }, 300); // Match this with the transition duration
      }
      // If scrolling up but not near the top
      else if (isScrollingUp) {
        setBottomBarVisible(true);
      }

      // Update previous scroll position
      prevScrollY.current = currentScrollY > 0 ? currentScrollY : 0;
    };

    // Add scroll event listener to the scrollable content
    scrollableContent.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    // Clean up event listener
    return () => {
      if (scrollableContent) {
        scrollableContent.removeEventListener("scroll", handleScroll);
      }
    };
  }, [dockedTopPosition, isMobileView]);

  // Initial fetch on component mount - This ensures properties are loaded on initial page load
  useEffect(() => {
    if (!initialLoadComplete) {
      // @ts-expect-error - TS might complain about dispatch type
      dispatch(fetchPropertiesByCategory(selectedCategory));
      setInitialLoadComplete(true);
    }
  }, [dispatch, selectedCategory, initialLoadComplete]);

  // Fetch properties by category when category changes or when filters are applied
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (shouldRefetch && !selectedLocation) {
      // Only fetch by category if no location is selected
      // @ts-expect-error - TS might complain about dispatch type
      dispatch(fetchPropertiesByCategory(selectedCategory));
    } else if (selectedLocation && (shouldRefetch || initialLoadComplete)) {
      // If location is selected and category changes, refetch with both filters
      fetchPropertiesByLocationAndCategory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dispatch,
    selectedCategory,
    shouldRefetch,
    selectedLocation,
    initialLoadComplete,
  ]);

  // When location changes, fetch properties filtered by both location and category
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selectedLocation) {
      fetchPropertiesByLocationAndCategory();
    } else {
      // Clear properties by location when location is cleared
      setPropertiesByLocation([]);
      setLocationError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocation]);

  // When category changes and we have a location filter, refetch properties
  // eslint-disable-next-line react-hooks/exhaustive-deps
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    if (selectedLocation) {
      fetchPropertiesByLocationAndCategory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  // Function to fetch properties by location AND category
  const fetchPropertiesByLocationAndCategory = async () => {
    if (!selectedLocation) return;

    setIsLoadingLocationProperties(true);
    setLocationError(null);

    try {
      // Get the property types for the selected category from our type-safe mapping
      const propertyTypes = categoryToPropertyTypeMap[selectedCategory] || [];

      console.log(
        `Fetching properties for location: ${selectedLocation} and category: ${selectedCategory}`,
      );
      console.log("Property types:", propertyTypes);

      // Create params object with location
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params: any = {
        location: selectedLocation,
      };

      // CRITICAL: Always include property types for the current category
      // This ensures we only get properties of the correct type for this category
      if (propertyTypes.length > 0) {
        // For axios to properly send multiple values for the same parameter name
        // we need to use the propertyType[] format in the query string
        propertyTypes.forEach((type, index) => {
          params[`propertyType[${index}]`] = type;
        });
      }

      console.log("Request params:", params);

      // Make API call to fetch properties by location AND category
      const response = await axios.get(`${API_BASE_URL}/api/rentals`, {
        params,
      });

      console.log("API Response for location + category:", response.data);

      if (response.data && response.data.success) {
        console.log(
          `Found ${response.data.count} properties in location: ${selectedLocation} for category: ${selectedCategory}`,
        );

        // Additional safety check: Filter results to ensure they match the current category's property types
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filteredResults = response.data.data.filter((property: any) =>
          propertyTypes.includes(property.propertyType),
        );

        console.log(
          `After filtering: ${filteredResults.length} properties match the ${selectedCategory} category`,
        );

        setPropertiesByLocation(filteredResults);

        // If no properties found, set a user-friendly message
        if (filteredResults.length === 0) {
          setLocationError(null);
        }
      } else {
        console.error("Failed to fetch properties by location and category");
        setLocationError(
          response.data?.message || "Failed to fetch properties",
        );
      }
    } catch (error) {
      console.error(
        "Error fetching properties by location and category:",
        error,
      );

      if (axios.isAxiosError(error)) {
        if (error.response) {
          console.error("Response status:", error.response.status);
          setLocationError(null);
        } else if (error.request) {
          console.error("No response received");
          setLocationError(null);
        } else {
          setLocationError(null);
        }
      } else {
        setLocationError(null);
      }
    } finally {
      setIsLoadingLocationProperties(false);
    }
  };

  // Get display name for selected category
  const getCategoryDisplayName = (category: CategoryType): string => {
    switch (category) {
      case "privateRoom":
        return "private rooms";
      case "apartments":
        return "apartments";
      case "houses":
        return "houses";
      case "sharing":
        return "shared rooms";
      case "basement":
        return "basements";
      default:
        return "properties";
    }
  };

  // Determine which properties to show - if location is selected, show location-filtered properties
  const displayProperties = selectedLocation
    ? propertiesByLocation
    : properties;
  const isLoading = selectedLocation
    ? isLoadingLocationProperties
    : status === "loading";
  const displayError = selectedLocation ? locationError : error;

  // --- 1. Restore scroll position on mount ---
  useEffect(() => {
    const savedPosition = sessionStorage.getItem(SCROLL_POSITION_KEY);
    if (savedPosition && scrollableContentRef.current) {
      // Small delay to ensure content has rendered before scrolling
      const timer = setTimeout(() => {
        scrollableContentRef.current!.scrollTop = parseInt(savedPosition, 10);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [displayProperties]); // Trigger when properties are loaded

  // --- 2. Save scroll position on scroll ---
  useEffect(() => {
    const scrollContainer = scrollableContentRef.current;
    if (!scrollContainer) return;

    const handleSaveScroll = () => {
      sessionStorage.setItem(
        SCROLL_POSITION_KEY,
        scrollContainer.scrollTop.toString(),
      );
    };

    // Using a scroll listener to update position
    // Alternatively, you could save this only when 'unmounting'
    scrollContainer.addEventListener("scroll", handleSaveScroll);

    return () => {
      scrollContainer.removeEventListener("scroll", handleSaveScroll);
    };
  }, []);

  return (
    <div
      className={`${inter.className} h-screen flex flex-col bg-[#1F1F21] fixed w-screen`}
    >
      <Suspense fallback={null}>
        <AuthCallback />
      </Suspense>

      {/* Fixed header section - z-20 so it appears above the content when docked */}
      <header ref={headerRef} className="flex-none z-20">
        <Navbar />
        <TabsBar />
      </header>

      {/* Main container - takes full height */}
      <main className="flex-grow relative rounded-t-3xl bg-[#1F1F21]">
        {/* White container with rounded top corners */}
        <div
          ref={whiteContainerRef}
          style={{
            // Apply animation styles only for mobile
            top: isMobileView && contentDocked ? `${dockPosition}px ` : 0,
            height:
              isMobileView && contentDocked
                ? `calc(100% + ${-dockedTopPosition}px)`
                : "100%",
            // Only apply transition on mobile
            transition: isMobileView
              ? "all 1s cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
          className={`absolute inset-x-0 bottom-0 bg-white rounded-t-3xl flex flex-col
                        ${
                          contentDocked ? "z-20 rounded-t-3xl" : "rounded-t-3xl"
                        } overflow-hidden`}
        >
          {/* Scrollable content area */}
          <div
            ref={scrollableContentRef}
            className="flex-grow overflow-y-auto pb-16 box-border"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: "contain",
            }}
          >
            {isLoading ? (
              // Loading state
              <div className="flex justify-center items-center p-12 h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <div className="max-w-7xl md:max-w-full mx-auto grid grid-cols-1 p-4 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:px-20 overflow-x-hidden z-10 pb-28">
                {displayProperties && displayProperties.length > 0 ? (
                  // Properties from API
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  displayProperties
                    .filter(
                      (property) =>
                        property.isRented !== true && property.hidden !== true,
                    )
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    .map((property: any, index: number) => {
                      const isWishlisted =
                        Array.isArray(wishlistedId) && wishlistedId.length > 0
                          ? wishlistedId.includes(property._id?.toString())
                          : false;

                      console.log("Rendering property:", {
                        propertyId: property._id,
                        isWishlisted,
                        wishlistedId,
                        typeOfPropertyId: typeof property._id,
                        allWishlistedIds: wishlistedId,
                      });

                      return (
                        <div key={index} className="touch-vertical-scroll">
                          <PropertyCardCarousel
                            propertyId={property._id}
                            key={property._id || index}
                            images={
                              property.images && property.images.length > 0
                                ? property.images
                                : [
                                    "https://i.pinimg.com/736x/c8/42/c8/c842c87b22e9b538c8b6fe5024029f46.jpg",
                                  ]
                            }
                            address={property.location || "No address provided"}
                            streetName={property.streetName}
                            nearestIntersection={property.nearestIntersection}
                            initialIsWishlisted={isWishlisted}
                            price={property.monthlyPrice || 0}
                            date={
                              property.startDate
                                ? new Date(property.startDate)
                                : new Date()
                            }
                            onClick={() =>
                              router.push(`/show-listing/${property._id}`)
                            }
                          />
                        </div>
                      );
                    })
                ) : displayError ? (
                  // No properties found with error message
                  <div className="col-span-full text-center py-12">
                    <p className="text-lg font-medium">
                      {selectedLocation
                        ? `No ${getCategoryDisplayName(
                            selectedCategory,
                          )} found in ${selectedLocation}`
                        : "No properties found with these filters"}
                    </p>
                    <p className="text-gray-500">
                      {selectedLocation
                        ? "Try searching for a different location or changing the category"
                        : "Try adjusting your filters or selecting a different category"}
                    </p>
                  </div>
                ) : (
                  // No properties found without error message
                  <div className="col-span-full text-center py-12">
                    <p className="text-lg font-medium">
                      No properties found with these filters
                    </p>
                    <p className="text-gray-500">
                      Try adjusting your filters or selecting a different
                      category
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom tabs as overlay at the bottom of the screen */}
        <div
          style={{
            // Only apply transition on mobile
            transition: isMobileView
              ? "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
          className={`fixed bottom-0 left-0 right-0 
                        ${
                          bottomBarVisible || !isMobileView
                            ? "translate-y-0 z-0"
                            : "translate-y-full md:translate-y-0"
                        } 
                        ${isFilterModalOpen ? "hidden" : "z-20"} 
                        ${isAnyAuthPopupOpen ? "-z-50 hidden" : "z-20"}`}
        >
          <MobileBottomTabs />
        </div>
      </main>
    </div>
  );
}

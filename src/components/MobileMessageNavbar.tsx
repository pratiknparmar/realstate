"use client";

import { Menu as MenuIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import api from "@/lib/axios";
import { Inter, Knewave } from "next/font/google";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store/store";
import LanguageFilterModal from "./LanguageFilterModal";

// Fonts
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});
const knewave = Knewave({ weight: "400", subsets: ["latin"] });

interface MessagesNavbarProps {
  roleFilter?: string;
  chatFilter?: string;
  setSearchQuery?: React.Dispatch<React.SetStateAction<string>>;
  handleStarChats?: () => void;
  handleUnreadChats?: () => void;
  handleRenterChats?: () => void;
  handleLandlordChats?: () => void;
   selectedChat?: any | null;     // the chat currently open
  currentUserId?: string;        // logged-in user ID
}

export default function MessagesNavbar({ handleStarChats, handleUnreadChats, handleRenterChats, handleLandlordChats, chatFilter, roleFilter, setSearchQuery, selectedChat,currentUserId }: MessagesNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Mobile filter modal state (unchanged)
  const [showMobileFilterModal, setShowMobileFilterModal] = useState(false);
  const [hasSentMessage, setHasSentMessage] = useState(false);

  // Desktop menus
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"star" | "unread" | null>(null);

  // Extract filter data from Redux store
  const {
    selectedFilters,
    minValue,
    maxValue,
    bedrooms,
    bathrooms,
    selectedStayDuration,
    selectedSort,
  } = useSelector((state: RootState) => state.filter);

  // Compute composite filter count
  const compositeCount =
    (minValue.trim() !== "" ? 1 : 0) +
    (maxValue.trim() !== "" ? 1 : 0) +
    (bedrooms.trim() !== "" ? 1 : 0) +
    (bathrooms.trim() !== "" ? 1 : 0) +
    (selectedStayDuration ? 1 : 0) +
    (selectedFilters.length > 0 ? 1 : 0) +
    (selectedSort !== "price" ? 1 : 0);

  const handleLogout = () => {
    // Add your logout logic
    setShowLogoutModal(false);
  };

  const [listingLength, setListingsLength] = useState(0);
  const [, setLoading] = useState(true);

  useEffect(() => {
    const checkMessageStatus = async () => {
      try {
        const res = await api.get("/api/chats/has-sent-message", {
          withCredentials: true,
        });
        setHasSentMessage(res.data.hasSentMessage);
      } catch (err) {
        console.error("Error checking message status:", err);
      }
    };


    // run once on mount
    checkMessageStatus();

    // assign intervalId immediately with proper type
    const intervalId: NodeJS.Timeout = setInterval(checkMessageStatus, 5000) as unknown as NodeJS.Timeout;

    return () => clearInterval(intervalId); // cleanup
  }, []);


  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await api.get('/api/rentals/user/mylistings');
        console.log(response);
        setListingsLength(response.data.data.length || 0);
      } catch (error) {
        console.error('Failed to fetch listings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);


  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);



  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSortDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className={`sticky w-full top-0 z-10 bg-[#1c1c1c] text-white ${inter.className}`}>
      {/* MOBILE VIEW (remains unchanged) */}
      <div className="md:hidden w-full mt-2 px-5 py-0 pt-2 rounded-t-3xl flex flex-col space-y-5">
        <h1 className="text-sm self-center text-white font-medium">Message</h1>
        <div className="flex items-center justify-between">
          <div className="bg-[#2F2F2F] rounded-full flex items-center py-2 flex-1 mr-3">
            <div className="bg-[#1c1c1c] p-2 rounded-full ml-2">
              <Image
                src="/icons/search-icon.svg"
                height={15.43}
                width={15.43}
                alt="search-icon"
              />
            </div>
            <input
              type="text"
              placeholder="Search messages"
              className="ml-3 flex-1 border-none outline-none bg-transparent text-[14px] text-white font-light tracking-[-0.3px] placeholder:text-white"
              onChange={(e) => setSearchQuery?.(e.target.value)}
            />
          </div>
          {listingLength > 0 &&
            <div className={`relative flex-shrink-0`}>
              <button
                onClick={() => setShowMobileFilterModal(true)}
                className={`h-11 w-11 rounded-full flex items-center justify-center relative ${compositeCount > 0 ? "bg-[#0A84FF]" : "bg-[#353537]"
                  }`}
              >
                <Image
                  src="/icons/mobileslider.svg"
                  alt="Slider Icon"
                  width={15}
                  height={12}
                />
                {compositeCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {compositeCount}
                  </span>
                )}
              </button>
            </div>}
        </div>
        {listingLength > 0 ?
          hasSentMessage && <div className="flex items-center space-x-5">
            <button className={`px-5 py-2 rounded-full font-normal transition-all ${roleFilter === 'renter' ? 'bg-white text-[#2C3C4E]' : 'bg-[#353537] text-white '}`}
              onClick={() => handleRenterChats?.()}>
              Renter
            </button>
            <button className={`px-5 py-2 rounded-full font-normal transition-all ${roleFilter === 'landlord' ? 'bg-white text-[#2C3C4E]' : 'bg-[#353537] text-white '}`}
              onClick={() => handleLandlordChats?.()}>
              Landlord
            </button>
          </div> : <div className="flex items-center space-x-5">
            <button className={`px-5 py-2 rounded-full font-normal transition-all ${chatFilter === 'starred' ? 'bg-white text-[#2C3C4E]' : 'bg-[#353537] text-white '}`}
              onClick={() => handleStarChats?.()}
            >
              Star messages
            </button>
            <button className={`px-5 py-2 rounded-full font-normal transition-all ${chatFilter === 'unread' ? 'bg-white text-[#2C3C4E]' : 'bg-[#353537] text-white'}`}
              onClick={() => handleUnreadChats?.()}>
              Unread
            </button>
          </div>}
      </div>

      <LanguageFilterModal
        isOpen={showMobileFilterModal}
        onClose={() => setShowMobileFilterModal(false)}
      />

      {/* DESKTOP VIEW */}
      <div className="hidden md:flex p-0  flex-col w-full">
        {/* TOP ROW: Logo, Brand, "Messages," "Create listing," and User/Hamburger menus */}
        <div className="flex w-full py-5 items-center justify-between px-32">
          <div className="flex items-center">
            <div className="mr-4 h-[32px] w-[32px] rounded-full bg-[#0A84FF]" />
            <div
              onClick={() => router.push("/home")}
              className={`cursor-pointer text-[20px] text-white ${knewave.className}`}
            >
              Findmyrentals
            </div>

            <div className={`${inter.className} ml-5 text-white text-[1rem] xl:ml-[14rem] leading-[40px] font-normal flex gap-5`}>
              <button
                onClick={() => router.push("/manage-listing")}
                className="px-4 py-1 rounded-full  bg-[#2F2F2F] text-white font-medium transition-all hover:opacity-80"
              >
                Listings
              </button>
              {/* Messages Button - Inactive */}
              <button
                onClick={() => router.push("/messages")}
                className="px-4 py-1 rounded-full bg-white text-black font-medium transition-all hover:opacity-80"
              >
                Messages
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-20">
            <button
              onClick={() => router.push("/create-listing")}
              type="button"
              className={`${pathname === "/create-listing-steps" ? "hidden" : "flex"
                } text-sm font-semibold bg-transparent text-white hover:underline hover:opacity-80 transition-all`}
            >
              Create listing
            </button>
            <div
              ref={menuRef}
              className={`relative flex items-center px-3 py-2 rounded-full transition-all duration-200 ${menuOpen || profileMenuOpen ? "bg-[#0A84FF]" : "bg-[#353537]"
                }`}
            >
              <button
                className="mr-4"
                onClick={() => {
                  if (profileMenuOpen) setProfileMenuOpen(false);
                  setMenuOpen((prev) => !prev);
                }}
              >
                <MenuIcon className="h-[1.25rem] w-[1.25rem] text-white" />
              </button>
              <button
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  if (menuOpen) setMenuOpen(false);
                }}
                className="flex h-5 w-5 items-center justify-center rounded-full"
              >
                <Image
                  src="/icons/userIcon.png"
                  alt="User Icon"
                  width={38}
                  height={38}
                />
              </button>
              {menuOpen && (
                <div className="absolute right-2 top-[110%] mt-2 w-[10rem] bg-white text-black rounded-lg shadow-md">
                  <ul className="flex flex-col py-2 text-[0.875rem]">
                    <li
                      onClick={() => setShowLoginModal(true)}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Login
                    </li>
                    <li
                      onClick={() => setShowSignUpModal(true)}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Sign up
                    </li>
                    <li
                      onClick={() => router.push("/create-listing")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      List your place
                    </li>
                    <li
                      onClick={() => router.push("/help-feedback")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Help center
                    </li>
                  </ul>
                </div>
              )}
              {profileMenuOpen && (
                <div className="absolute right-2 top-[110%] mt-2 w-[10rem] bg-white text-black rounded-lg shadow-md">
                  <ul className="flex flex-col py-2 text-[0.875rem]">
                    <li
                      onClick={() => router.push("/messages")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Messages
                    </li>
                    <li
                      onClick={() => router.push("/wishlist")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Wishlist
                    </li>
                    <li
                      onClick={() => router.push("/complete-account")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Create profile
                    </li>
                    <li
                      onClick={() => router.push("/notifications")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Notifications
                    </li>
                    <li
                      onClick={() => router.push("/personal-details")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Personal detail
                    </li>
                    <li
                      onClick={() => router.push("/help-feedback")}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Feedback
                    </li>
                    <li
                      onClick={() => setShowLogoutModal(true)}
                      className="cursor-pointer px-4 py-2 hover:bg-gray-100"
                    >
                      Logout
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* SECOND ROW: Search + Sort + Property + Role buttons */}
        <div className="flex w-full items-center justify-between px-32 py-5 border-t border-[#2F2F2F]">
          {/* Group 1: Search messages input and Sort dropdown */}
          <div className="flex items-center grow space-x-6 relative">
            <div className="flex items-center bg-[#2F2F2F] rounded-full px-4 py-2 w-[17.18rem]">
              <div className="bg-[#1c1c1c] p-2 rounded-full">
                <Image
                  src="/icons/firrsearch.png"
                  height={15.43}
                  width={15.43}
                  alt="search-icon"
                />
              </div>
              <input
                type="text"
                placeholder="Search messages"
                className="ml-2 w-full border-none outline-none font-normal bg-transparent text-[14px] text-white placeholder-white"
                onChange={(e) => setSearchQuery?.(e.target.value)}
              />
            </div>


            {/* Sort Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                className={`px-6 py-2.5 rounded-full font-medium transition-all 
    ${activeFilter ? "bg-white text-black" : "bg-[#353537] text-white"} 
    hover:opacity-80`}
                onClick={() => setSortDropdownOpen((prev) => !prev)}
              >
                Sort
              </button>

              {sortDropdownOpen && (
                <div className="absolute mt-2 w-40 bg-white rounded-lg shadow-lg text-black text-sm z-20 -translate-x-24">
                  <ul className="flex flex-col py-1">
                    <li
                      onClick={() => {
                        handleStarChats?.();
                        setActiveFilter("star");
                        setSortDropdownOpen(false);
                      }}
                      className="px-4 py-2 cursor-pointer"
                    >
                      Star Messages
                    </li>

                    <li
                      onClick={() => {
                        handleUnreadChats?.();
                        setActiveFilter("unread");
                        setSortDropdownOpen(false);
                      }}
                      className="px-4 py-2 cursor-pointer "
                    >
                      Unread
                    </li>

                  </ul>
                </div>
              )}
            </div>

          </div>

          {/* Group 2: Property image and View button */}
         <div className="flex  items-center   gap-6 pr-20">
  {selectedChat ? (
    <>
      {/* Property Name & Image */}
      <div className="flex items-center ml-2">
        <Image
          src={
            selectedChat.rentalProperty?.images?.[0] ||
            "/icons/placeholderimageformessage.svg"
          }
          alt="property"
          width={48}
          height={48}
          className="rounded-full object-cover w-12 h-12 aspect-square mr-2"
        />

        <span className="text-white text-sm font-medium">
          {selectedChat.rentalProperty?.location || "Listing"}
        </span>
      </div>

      {/* VIEW BUTTON */}
      <button
        onClick={() => {
          if (!selectedChat) return;

          const isOwner =
            selectedChat.rentalProperty?.listedBy?._id === currentUserId;

          const otherUser = selectedChat.users?.find(
            (u:any) => u._id !== currentUserId
          );

          if (isOwner && otherUser) {
            router.push(`/show-profile/${otherUser._id}`);
          } else if (selectedChat.rentalProperty?._id) {
            router.push(`/show-listing/${selectedChat.rentalProperty._id}`);
          }
        }}
        className="bg-[#353537]  text-white px-5 py-2 rounded-full font-normal hover:opacity-80 transition-all"
      >
        View
      </button>
    </>
  ) : (
    // Nothing selected → hide section fully
    <div></div>
  )}
</div>


          {/* Group 3: Renter / Landlord buttons */}
          {listingLength > 0 && (
            <div className="flex items-center space-x-5">
              {/* Renter Button */}
              <button
                className={`
        px-5 py-2 rounded-full font-normal transition-all
        ${roleFilter === "renter"
                    ? "bg-white text-[#2C3C4E]"
                    : "bg-[#353537] text-white"}
      `}
                onClick={handleRenterChats}
              >
                Renter
              </button>

              {/* Landlord Button */}
              <button
                className={`
        px-5 py-2 rounded-full font-normal transition-all
        ${roleFilter === "landlord"
                    ? "bg-white text-[#2C3C4E]"
                    : "bg-[#353537] text-white"}
      `}
                onClick={handleLandlordChats}
              >
                Landlord
              </button>
            </div>
          )}


        </div>

      </div>

      {/* PLACEHOLDER MODALS */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-md text-black">
            <p>Are you sure you want to logout?</p>
            <div className="flex mt-4 space-x-2">
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Logout
              </button>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-md text-black">
            <p>Login Form Here</p>
            <button
              onClick={() => setShowLoginModal(false)}
              className="mt-4 px-4 py-2 bg-gray-300 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showSignUpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-md text-black">
            <p>Sign Up Form Here</p>
            <button
              onClick={() => setShowSignUpModal(false)}
              className="mt-4 px-4 py-2 bg-gray-300 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

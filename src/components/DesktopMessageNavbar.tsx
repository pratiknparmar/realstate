"use client";

import Image from "next/image";
import { Menu as MenuIcon } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Inter, Knewave } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

const knewave = Knewave({ weight: "400", subsets: ["latin"] });

export default function DesktopMessageNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);


  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);


  // close menu when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <nav className={`hidden md:flex flex-col w-full bg-[#1c1c1c] text-white ${inter.className}`}>

      {/* ------------------- FIRST ROW (same as your navbar) ------------------- */}
      <div className="flex w-full py-5 items-center justify-between px-32">
        <div className="flex items-center">
          <div className="mr-4 h-[32px] w-[32px] rounded-full bg-[#0A84FF]" />
          <div
            onClick={() => router.push("/home")}
            className={`cursor-pointer text-[20px] text-white ${knewave.className}`}
          >
            Findmyrentals
          </div>

          <div className="ml-5 text-[1rem] xl:ml-[16rem] flex gap-2 bg-[#1F1F1F] p-1 rounded-full w-max">
            {/* Listings Button - Active */}
            <button
              onClick={() => router.push("/manage-listing")}
              className="px-5 py-2 rounded-full bg-white text-black font-medium transition-all hover:opacity-80"
            >
              Listings
            </button>

            {/* Messages Button - Inactive */}
            <button
              onClick={() => router.push("/messages")}
              className="px-5 py-2 rounded-full bg-[#2F2F2F] text-white font-medium transition-all hover:opacity-80"
            >
              Messages
            </button>
          </div>

        </div>

        {/* Profile + Menu */}
        <div className="flex items-center space-x-20">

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

      {/* ------------------- SECOND ROW (new buttons row) ------------------- */}
      <div className="flex w-full items-center px-32 py-5 border-t border-[#2F2F2F] relative">
        {/* Back Button */}
        <button
          onClick={() => router.push("/profile")}
          className="flex items-center gap-2 text-white bg-[#2C2C2C] px-5 py-2 rounded-full hover:opacity-80 transition-all"
        >
          <span>Back</span>
        </button>

        {/* Create Listing Button - Slightly right of center */}
        <button
          onClick={() => router.push("/create-listing")}
          className="absolute left-1/2 transform -translate-x-1/4 text-white bg-blue-600 px-6 py-2 rounded-full hover:opacity-80 transition-all"
        >
          Create new listing
        </button>
      </div>


      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-md text-black">
            <p>Are you sure you want to logout?</p>
            <div className="flex mt-4 space-x-2">
              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  // Add logout logic here
                }}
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

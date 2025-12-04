"use client";

import { Inter } from "next/font/google";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";

const inter = Inter({ subsets: ["latin"] });
interface User {
    _id: string;
    fullName: string;
    email?: string;
    profilePicture?: string;
}

interface Message {
    _id: string;
    sender: User;
    receiver: User;
    content: string;
    image?: string;
    time: Date;
}

interface RentalProperty {
    _id: string;
    listedBy: User;
    propertyType: string;
    location: string;
    images: string[];
    monthlyPrice: number;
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
    rentalProperty?: RentalProperty;
    unreadCount: number;
    createdAt: string;
    updatedAt: string;
    starred?: boolean; // UI state property
    isStarred?: boolean; // Backend property
}

export default function MobileBottomTabs() {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();

    const isActive = (path: string) => {
        return pathname === path;
    };

    const [hasUnread, setHasUnread] = useState(false);

    const fetchChats = async () => {
        try {
            const url = '/api/chats';

            const response = await api.get(url, {
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'Expires': '0',
                },
            });

            if (response.data.success) {
                const chatList = response.data.data;

                // Check if ANY unreadCount > 0
                const unreadExists = chatList.some(
                    (chat: Chat) => chat.unreadCount && chat.unreadCount > 0
                );
                setHasUnread(unreadExists);

                console.log(chatList);
            }
        } catch (error) {
            console.error("Error fetching chats:", error);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) return;

        const intervalId = setInterval(() => {
            fetchChats();
        }, 15000);

        // run immediately on mount (optional)
        fetchChats();

        return () => clearInterval(intervalId);
    }, [isAuthenticated]);


    return (
        <div
            className={`
        ${inter.className}
        md:hidden             /* Hide on desktop, show only on mobile */
        sticky
        left-0 right-0
        bottom-0
        w-full
        mx-auto
        bg-[#1F1F21]
        flex
        justify-between
        items-center
        px-7              /* x-axis padding 27px */
        py-4              /* y-axis padding 16px */
      `}
        >
            {/* Home */}
            <button onClick={() => { router.push('/home') }} className="flex flex-col items-center">
                <Image
                    src={isActive('/home') ? "/icons/Homea.svg" : "/icons/Home.svg"}
                    alt="Home"
                    width={20}
                    height={20}
                    className={`mb-2`}
                />
                <span className={`text-white text-xs leading-[151.688%] ${isActive('/home') ? "font-bold" : "font-light"}`}>Home</span>
            </button>

            {/* Maps */}
            <button onClick={() => { router.push('/maps') }} className="flex flex-col items-center">
                <Image
                    src={isActive('/maps') ? "/icons/Mapsa.svg" : "/icons/Maps.svg"}
                    alt="Maps"
                    width={20}
                    height={20}
                    className="mb-2"
                />
                <span className={`text-white text-xs leading-[151.688%] ${isActive('/maps') ? "font-bold" : "font-light"}`}>Maps</span>
            </button>

            {/* Wishlist */}
            <button onClick={() => { router.push('/wishlist') }} className="flex flex-col items-center">
                <Image
                    src={isActive('/wishlist') ? "/icons/Wishlista.svg" : "/icons/Wishlist.svg"}
                    alt="Wishlist"
                    width={20}
                    height={20}
                    className="mb-2"
                />
                <span className={`text-white text-xs leading-[151.688%] ${isActive('/wishlist') ? "font-bold" : "font-light"}`}>Wishlist</span>
            </button>

            {/* Messages */}
            <button onClick={() => { router.push('/messages') }} className="flex flex-col items-center">
                <Image
                    src={isActive('/messages') ? "/icons/Messagesa.svg" : "/icons/Messages.svg"}
                    alt="Messages"
                    width={20}
                    height={20}
                    className="mb-2"
                />
                <div className="flex items-center gap-1">
                    {
                        hasUnread && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]"></span>
                        )
                    }
                    <span className={`text-white text-xs leading-[151.688%] ${isActive('/messages') ? "font-bold" : "font-light"}`}>Messages</span>
                </div>
            </button>

            {/* Profile */}
            <button onClick={() => { router.push("/profile") }} className="flex flex-col items-center">
                <Image
                    src={isActive('/profile') ? "/icons/Profilea.svg" : "/icons/ProfileInactive.svg"}
                    alt="Profile"
                    width={20}
                    height={20}
                    className="mb-2"
                />
                <span className={`text-white text-xs leading-[151.688%] ${isActive('/profile') ? "font-bold" : "font-light"}`}>Profile</span>
            </button>
        </div>
    );
}
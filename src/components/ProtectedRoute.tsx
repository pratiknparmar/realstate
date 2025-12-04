// components/ProtectedRoute.tsx
'use client';
import { useEffect, useRef } from 'react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { openPopup } from '@/redux/slices/showPopups';
import toast from 'react-hot-toast';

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

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();

  // Define public routes that don't require authentication
  const publicRoutes = ['/home', '/show-listing', '/messages', '/profile', "/wishlist", "/reset-password", "/maps","/terms-and-conditions","/privacy-policy"];
  const isPublicRoute = publicRoutes.some(route =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  const lastNotifiedTimesRef = useRef<Record<string, string>>({});

  const checkForNewMessages = async () => {
    
    if (!isAuthenticated) return;

    try {
      const response = await api.get("/api/chats", {
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
          Expires: "0",
        },
      });

      if (response.data.success) {
        const chatList: Chat[] = response.data.data || [];


        chatList.forEach((chat) => {

          if (!chat.lastMessage?.time) return;

          // ✅ Only process chats with unread messages
          if (!chat.unreadCount || chat.unreadCount <= 0) return;


          const lastMessageTime = new Date(chat.lastMessage.time).toISOString();

          // Only notify if last message time changed
          if (lastNotifiedTimesRef.current[chat._id] !== lastMessageTime) {

            toast(
              <span
                style={{ cursor: "pointer" }}
                onClick={() => {
                  router.push(`/messages?chatId=${chat._id}`);
                  toast.dismiss(); // optionally dismiss immediately on click
                }}
              >
                You have a new message from {(chat.lastMessage.sender as User).fullName}
              </span>,
              {
                duration: 5000,
                position: "top-right",
              }
            );

            // Update ref immediately so next call sees new time
            lastNotifiedTimesRef.current[chat._id] = lastMessageTime;
          }
        });
      }
    } catch (error) {
      console.error("Error fetching chats:", error);
    }
  };

  useEffect(() => {
    checkForNewMessages(); // run on mount
    const intervalId = setInterval(checkForNewMessages, 15000);
    return () => clearInterval(intervalId);
  }, []);



  useEffect(() => {
    // Skip authentication check for public routes
    if (isPublicRoute) return;

    // If not authenticated and not loading, show onboarding popup and redirect to home
    if (!isAuthenticated && !loading) {
      // Store the intended route in localStorage so you can redirect back after login
      localStorage.setItem('redirectAfterLogin', pathname);

      console.log('Not Authenticated')

      // Open the onboarding popup
      dispatch(openPopup('onboarding'));

      // Redirect to home
      router.push('/home');
    }
  }, [isAuthenticated, loading, pathname, router, dispatch, isPublicRoute]);

  // If it's a public route, always render children
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // If loading, show loading indicator
  if (loading) {
    return <div className="flex h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>;
  }

  // For protected routes, only render if authenticated
  return isAuthenticated ? <>{children}</> : null;
};

export default ProtectedRoute;
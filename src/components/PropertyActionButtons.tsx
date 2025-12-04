"use client";

import api from "@/lib/axios";
import { openPopup } from "@/redux/slices/showPopups";
import Image from "next/image";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";

interface PropertyActionButtonsProps {
  propertyId: string;
  className?: string; // Optional for positioning
}

export default function PropertyActionButtons({
  propertyId,
  className
}: PropertyActionButtonsProps) {
  const [wishlistedId, setWishlistedId] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [, setCheckingAuth] = useState<boolean>(true);
  const dispatch = useDispatch();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Wishlist functionality
  const handleAddWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (localStorage.getItem("token") === null) {
      toast("Please login to use the wishlist feature", {
        icon: (
          <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex justify-center items-center">
            <img alt="tick" src="/icons/tick.svg" />
          </div>
        ),
        duration: 3000,
        position: "bottom-right",
        style: { background: "rgba(31,31,33,1)", color: "#fff" },
      });
      dispatch(openPopup("onboarding"));
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    try {
      if (isWishlisted) {
        const response = await api.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist/${propertyId}`
        );
        if (response.data.success) {
          setIsWishlisted(false);
          toast.success("Removed from wishlist");
        } else {
          toast.error(response.data.message || "Failed to remove from wishlist");
        }
      } else {
        const response = await api.post(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist`,
          { propertyId }
        );
        if (response.data.success) {
          setIsWishlisted(true);
          toast.success("Added to wishlist");
        } else {
          toast.error(response.data.message || "Failed to add to wishlist");
        }
      }
    } catch (error: any) {
      console.error("Error toggling wishlist:", error);
      if (error.response && error.response.status === 401) {
        toast("Please login to use the wishlist feature", {
          icon: (
            <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex justify-center items-center">
              <img alt="tick" src="/icons/tick.svg" />
            </div>
          ),
          duration: 3000,
          position: "bottom-right",
          style: { background: "rgba(31,31,33,1)", color: "#fff" },
        });
        dispatch(openPopup("onboarding"));
      } else {
        toast.error(error.response?.data?.message || "An error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sharing property link
  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const propertyUrl = `${window.location.origin}/show-listing/${propertyId}`;
    navigator.clipboard.writeText(propertyUrl)
      .then(() => {
        toast("Property link copied to clipboard!", {
          icon: (
            <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex justify-center items-center">
              <img alt="tick" src="/icons/tick.svg" />
            </div>
          ),
          duration: 3000,
          position: "bottom-right",
          style: { background: "rgba(31,31,33,1)", color: "#fff" },
        });
      })
      .catch(() => toast.error("Failed to copy link to clipboard"));
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setIsAuthenticated(false);
          setCheckingAuth(false);
          return;
        }
        const response = await api.get("/api/auth/get-details");
        setIsAuthenticated(response.data.success);
        if (!response.data.success) localStorage.removeItem("token");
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
        const response = await api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist`);
        if (response.data.success) {
          const ids = response.data.wishlist.map((item: any) => item._id);
          setWishlistedId(ids);
        }
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };
    fetchWishlist();
  }, [isAuthenticated]);

  useEffect(() => {
    setIsWishlisted(wishlistedId.includes(propertyId));
  }, [wishlistedId, propertyId]);

  return (
    <div className={`flex gap-2 ${className}`}>
         <button
        onClick={handleShare}
        className="flex items-center justify-center h-8 w-8 bg-white p-1 rounded-full shadow-md"
      >
        <Image alt="Share" src="/icons/sharebutton.svg" width={16} height={16} />
      </button>
      <button
        onClick={handleAddWishlist}
        className="flex items-center justify-center h-8 w-8 bg-white p-1 rounded-full shadow-md"
      >
        {isWishlisted ? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="#FF385C"
            stroke="#FF385C"
            strokeWidth="1"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        ) : (
          <Image alt="Favourite" src="/icons/heart2.svg" width={16} height={16} />
        )}
      </button>
    </div>
  );
}

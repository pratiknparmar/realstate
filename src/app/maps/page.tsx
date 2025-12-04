// src/app/page.tsx
"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { PropertyLocationMapMobile } from "@/components/PropertyLocationMapMobile";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { RootState } from "@/redux/store/store";
import { fetchPropertiesByCategory } from "@/redux/slices/categorySlice";
import PropertyCardCarousel from "@/components/PropertyCard";
import Navbar from "@/components/NavBar";
import TabsBar from "@/components/TabsBar";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Image from "next/image";
import { DrawerProvider, useDrawer } from "@/context/DrawerContext";
import { usePathname } from "next/navigation";
import api from "@/lib/axios";

interface PropertyType {
  _id: string;
  propertyType: string;
  monthlyPrice: number;
  nearestIntersection: string;
  location: string;
  streetName: string;
  numberOfBedrooms: number;
  numberOfBathrooms: number;
  coupleFriendly: boolean;
  amenities: string[];
  description: string[];
  startDate: string;
  leaseDuration: string;
  walkingDistanceTo?: string[];
  images: string[];
  price: number;
}

type CategoryType =
  | "privateRoom"
  | "apartments"
  | "houses"
  | "sharing"
  | "basement";

const PageContent = () => {
  const [propertyCoords, setPropertyCoords] = useState<
    { property: PropertyType; lat: number; lng: number }[]
  >([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [, setLocationError] = useState<string | null>(null);
  const { dragDownAndClose } = useDrawer();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [wishlistedId, setWishlistedId] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [, setCheckingAuth] = useState<boolean>(true);
  const [headerHeight, setHeaderHeight] = useState<number>(0);
  const [, setMapKey] = useState(0);
  const router = useRouter();

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const dispatch = useDispatch();

  const selectedCategory = useSelector(
    (state: RootState) => state.category.selectedCategory
  ) as CategoryType;
  const properties = useSelector(
    (state: RootState) => state.category.properties
  );
  const shouldRefetch = useSelector(
    (state: RootState) => state.category.shouldRefetch
  );
  const { selectedLocation } = useSelector(
    (state: RootState) => state.location
  );

  const screenHeight = typeof window !== "undefined" ? window.innerHeight : 800;
  const COLLAPSED_HEIGHT = 80;
  const collapsedY = screenHeight - COLLAPSED_HEIGHT;
  const expandedY = headerHeight; // dynamic height

  const y = useMotionValue(collapsedY);
  const ySpring = useSpring(y, { stiffness: 400, damping: 40 });

  const categoryToPropertyTypeMap: Record<CategoryType, string[]> = {
    privateRoom: ["Private room in Apartment", "Private room in House"],
    apartments: ["Apartment / Condo"],
    houses: ["House / Townhouse"],
    sharing: ["Shared Room in House", "Shared Room in Apartment"],
    basement: ["Basement"],
  };

  function formatCategoryLabel(category: CategoryType): string {
    const mapping: Record<CategoryType, string> = {
      privateRoom: "Private room",
      apartments: "Apartment",
      houses: "Houses",
      sharing: "Sharing",
      basement: "Basement",
    };

    return mapping[category] || category;
  }

  const pathname = usePathname();

  useEffect(() => {
    setMapKey((prev) => prev + 1); // force remount whenever pathname changes
  }, [pathname]);

  useEffect(() => {
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist`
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

  useEffect(() => {
    if (!initialLoadComplete) {
      // @ts-expect-error: Redux thunk typing not inferred for dispatch
      dispatch(fetchPropertiesByCategory(selectedCategory));
      setInitialLoadComplete(true);
    }
  }, [dispatch, selectedCategory, initialLoadComplete]);

  useEffect(() => {
    if (shouldRefetch && !selectedLocation) {
      // @ts-expect-error: Redux thunk typing not inferred for dispatch
      dispatch(fetchPropertiesByCategory(selectedCategory));
    } else if (selectedLocation && (shouldRefetch || initialLoadComplete)) {
      fetchPropertiesByLocationAndCategory();
    }
  }, [
    dispatch,
    selectedCategory,
    shouldRefetch,
    selectedLocation,
    initialLoadComplete,
  ]);

  const fetchPropertiesByLocationAndCategory = async () => {
    if (!selectedLocation) return;
    setLocationError(null);

    try {
      const propertyTypes = categoryToPropertyTypeMap[selectedCategory] || [];
      const params: Record<string, string> = { location: selectedLocation };

      if (propertyTypes.length > 0) {
        propertyTypes.forEach((type, index) => {
          params[`propertyType[${index}]`] = type;
        });
      }

      const response = await axios.get(`${API_BASE_URL}/api/rentals`, {
        params,
      });

      if (response.data?.success) {
        const filteredResults = response.data.data.filter(
          (property: PropertyType) =>
            propertyTypes.includes(property.propertyType)
        );
        if (filteredResults.length === 0) {
          setLocationError(null);
        }
      } else {
        setLocationError(
          response.data?.message || "Failed to fetch properties"
        );
      }
    } catch {
      setLocationError(null);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchCoords = async () => {
      const coords = await Promise.all(
        properties.map(async (property: PropertyType) => {
          // 🟦 Choose correct address with fallback
          const addressToUse = property.location?.trim()
            ? property.location
            : property.streetName?.trim()
            ? property.streetName
            : property.nearestIntersection?.trim()
            ? property.nearestIntersection
            : "";

          if (!addressToUse) return null; // nothing to geocode

          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              addressToUse
            )}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
          );

          const data = await res.json();

          if (data.status === "OK") {
            const { lat, lng } = data.results[0].geometry.location;
            return { property, lat, lng };
          }

          return null;
        })
      );

      if (isMounted) {
        setPropertyCoords(
          coords.filter(Boolean) as {
            property: PropertyType;
            lat: number;
            lng: number;
          }[]
        );
      }
    };

    fetchCoords();

    return () => {
      isMounted = false;
    };
  }, [properties]);

  const handleDragEnd = (
    _: unknown,
    info: { offset: { y: number }; velocity: { y: number } }
  ) => {
    const offset = info.offset.y;
    const velocity = info.velocity.y;

    if (offset < -100 || velocity < -500) {
      y.set(expandedY);
      setIsExpanded(true);
    } else if (offset > 100 || velocity > 500) {
      y.set(collapsedY);
      setIsExpanded(false);
    } else {
      y.set(isExpanded ? expandedY : collapsedY);
    }
  };

  useEffect(() => {
    const node = drawerRef.current;
    if (!node) return;
    const handleScroll = () => {
      node.style.touchAction = node.scrollTop === 0 ? "none" : "auto";
    };
    node.addEventListener("scroll", handleScroll);
    return () => node.removeEventListener("scroll", handleScroll);
  }, [isExpanded]);

  useEffect(() => {
    if (dragDownAndClose) {
      y.set(collapsedY);
      setIsExpanded(false);
    }
    console.log(dragDownAndClose);
  }, [dragDownAndClose, collapsedY, y]);

  useEffect(() => {
    if (isExpanded) {
      const timeout = setTimeout(() => {
        router.push("/home");
      }, 3000);

      return () => clearTimeout(timeout); // cleanup if unmounted or isExpanded changes
    }
  }, [isExpanded, router]);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <header className="fixed z-20 w-full" ref={headerRef}>
        <Navbar />
        <TabsBar />
      </header>

      <div className="absolute top-0 left-0 w-full h-full z-0">
        {propertyCoords.length > 0 && (
          <PropertyLocationMapMobile
            key={propertyCoords.length}
            propertiesWithCoords={propertyCoords}
          />
        )}
      </div>

      {dragDownAndClose === false && (
        <motion.div
          className="absolute left-0 right-0 bg-white rounded-t-2xl shadow-lg z-10"
          style={{ y: ySpring }}
          drag="y"
          dragConstraints={{ top: expandedY, bottom: collapsedY }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          initial={false}
          transition={{ duration: 0.25 }}
        >
          <div className="relative px-4 pt-3 pb-5 bg-white rounded-t-3xl">
            <div className="text-[#2C3C4E] font-medium text-center text-base mb-3">
              <div className="text-[#2C3C4E] font-medium text-center text-base mb-3">
                {properties.length} {formatCategoryLabel(selectedCategory)}
              </div>
            </div>
            <button
              onClick={() => {
                router.push("/home");
              }}
              className="absolute top-2 right-4 flex items-center justify-center h-7 w-7 bg-[#F4F4F4] p-1.5 rounded-full transition-transform"
            >
              <Image
                alt="Close"
                src="/icons/fi-rr-cross-small.svg"
                width={20}
                height={20}
              />
            </button>
          </div>

          <div
            ref={drawerRef}
            className={`w-full h-[calc(100vh-60px)] px-4 pt-2 transition-all duration-200 ${
              isExpanded
                ? "overflow-y-scroll pointer-events-auto"
                : "overflow-hidden pointer-events-none"
            }`}
          >
            <div className="space-y-4 pb-24">
              {properties.map((property) => {
                const isWishlisted =
                  Array.isArray(wishlistedId) && wishlistedId.length > 0
                    ? wishlistedId.includes(property._id?.toString())
                    : false;
                return (
                  <PropertyCardCarousel
                    key={property._id}
                    streetName={property.streetName}
                    propertyId={property._id}
                    images={property.images}
                    nearestIntersection={property.nearestIntersection}
                    address={property.location}
                    price={property.monthlyPrice}
                    date={new Date(property.startDate)}
                    initialIsWishlisted={isWishlisted}
                    onClick={() => router.push(`/show-listing/${property._id}`)}
                  />
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const Page = () => {
  return (
    <DrawerProvider>
      <PageContent />
    </DrawerProvider>
  );
};

export default Page;

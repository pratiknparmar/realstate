"use client";

import React, { useEffect, useState, useRef } from "react";
import { PropertyLocationMapMobile } from "@/components/PropertyLocationMapMobile";
import MobileBottomTabs from "@/components/MobileBottomTabs";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { RootState } from "@/redux/store/store";
import { fetchPropertiesByCategory } from "@/redux/slices/categorySlice";
import PropertyCardCarousel from "@/components/PropertyCard";
import Navbar from "@/components/NavBar";
import TabsBar from "@/components/TabsBar";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Image from "next/image";

interface PropertyType {
  _id: string;
  propertyType: string;
  monthlyPrice: number;
  location: string;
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

const COLLAPSED_HEIGHT = 120;

type CategoryType =
  | "privateRoom"
  | "apartments"
  | "houses"
  | "sharing"
  | "basement";

const Page = () => {
  const [propertyCoords, setPropertyCoords] = useState<
    { property: PropertyType; lat: number; lng: number }[]
  >([]);

  const [isExpanded, setIsExpanded] = useState(true); // Start expanded
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [, setLocationError] = useState<string | null>(null);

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

  const screenHeight =
    typeof window !== "undefined" ? window.innerHeight : 800;
  const collapsedY = screenHeight - COLLAPSED_HEIGHT;
  const expandedY = screenHeight * 0.3;

  const y = useMotionValue(expandedY); // Start expanded
  const ySpring = useSpring(y, { stiffness: 400, damping: 40 });

  const categoryToPropertyTypeMap: Record<CategoryType, string[]> = {
    privateRoom: ["Private room in Apartment", "Private room in House"],
    apartments: ["Apartment / Condo"],
    houses: ["House / Townhouse"],
    sharing: ["Shared Room in House", "Shared Room in Apartment"],
    basement: ["Basement"],
  };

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
  }, [dispatch, selectedCategory, shouldRefetch, selectedLocation, initialLoadComplete]);

  useEffect(() => {
    if (selectedLocation) {
      fetchPropertiesByLocationAndCategory();
    } else {
      setLocationError(null);
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (selectedLocation) {
      fetchPropertiesByLocationAndCategory();
    }
  }, [selectedCategory]);

  const fetchPropertiesByLocationAndCategory = async () => {
    if (!selectedLocation) return;
    setLocationError(null);

    try {
      const propertyTypes = categoryToPropertyTypeMap[selectedCategory] || [];

      const params: Record<string, string> = {
        location: selectedLocation,
      };

      if (propertyTypes.length > 0) {
        propertyTypes.forEach((type, index) => {
          params[`propertyType[${index}]`] = type;
        });
      }

      const response = await axios.get(`${API_BASE_URL}/api/rentals`, {
        params,
      });

      if (response.data && response.data.success) {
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
    if (!properties.length) return;
    const fetchCoords = async () => {
      const coords = await Promise.all(
        properties.map(async (property: PropertyType) => {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              property.location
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
      setPropertyCoords(
        coords.filter(Boolean) as { property: PropertyType; lat: number; lng: number }[]
      );
    };
    fetchCoords();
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

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <header className="fixed z-20 w-full">
        <Navbar />
        <TabsBar />
      </header>

      {/* Map */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        {propertyCoords.length > 0 && (
          <PropertyLocationMapMobile propertiesWithCoords={propertyCoords} />
        )}
      </div>

      {/* Draggable Drawer */}
      <motion.div
        className="absolute left-0 right-0 bg-white rounded-t-2xl shadow-lg z-10"
        style={{ y: ySpring }}
        drag="y"
        dragConstraints={{ top: expandedY, bottom: collapsedY }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
      >
        {/* Header */}
        <div className="relative px-4 pt-3 pb-5 bg-white rounded-t-3xl">
          <div className="text-[#2C3C4E] font-medium text-center text-base mb-3">
            {properties.length} Rentals
          </div>
          {isExpanded && (
            <button
              onClick={() => {
                y.set(collapsedY);
                setIsExpanded(false);
              }}
              className="absolute top-2 right-4 flex items-center justify-center h-7 w-7 bg-[#F4F4F4] p-1.5 rounded-full shadow-md transition-transform"
            >
              <Image
                alt="Close"
                src="/icons/fi-rr-cross-small.svg"
                width={20}
                height={20}
              />
            </button>
          )}
        </div>

        {/* Scrollable content */}
        <div
          ref={drawerRef}
          className={`w-full h-[calc(100vh-60px)] px-4 pt-2 transition-all duration-200 ${
            isExpanded
              ? "overflow-y-scroll pointer-events-auto"
              : "overflow-hidden pointer-events-none"
          }`}
        >
          <div className="space-y-4 pb-24">
            {properties.map((property) => (
              <PropertyCardCarousel
                key={property._id}
                propertyId={property._id}
                images={property.images}
                address={property.location}
                price={property.monthlyPrice}
                date={new Date(property.startDate)}
                onClick={() => {}}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Bottom Tabs only when collapsed */}
      {!isExpanded && (
        <div className="fixed bottom-0 left-0 w-full z-20">
          <MobileBottomTabs />
        </div>
      )}
    </div>
  );
};

export default Page;

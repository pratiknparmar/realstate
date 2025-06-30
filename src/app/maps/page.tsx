"use client";

import React, { useEffect, useState, useRef } from "react";
import { PropertyLocationMapMobile } from "@/components/PropertyLocationMapMobile";
import MobileBottomTabs from "@/components/MobileBottomTabs";
import { motion, useMotionValue, useSpring } from "framer-motion";
import PropertyCardCarousel from "@/components/PropertyCard";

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

const Page = () => {

    const [properties, setProperties] = useState<PropertyType[]>([]);
    const [propertyCoords, setPropertyCoords] = useState<
        { property: PropertyType; lat: number; lng: number }[]
    >([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const drawerRef = useRef<HTMLDivElement | null>(null);

    const screenHeight = typeof window !== "undefined" ? window.innerHeight : 800;
    const collapsedY = screenHeight - COLLAPSED_HEIGHT;
    const expandedY = 100;

    const y = useMotionValue(collapsedY);
    const ySpring = useSpring(y, { stiffness: 400, damping: 40 });

    // Fetch property listings
    const fetchData = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/rentals`);
            const result = await res.json();
            if (result.success && result.data) {
                setProperties(result.data);
            } else {
                throw new Error(result.message || "Failed to fetch data");
            }
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
         catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Geocode properties to lat/lng
    useEffect(() => {
        if (!properties.length) return;

        const fetchCoords = async () => {
            const coords = await Promise.all(
                properties.map(async (property) => {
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
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            setPropertyCoords(coords.filter(Boolean) as any);
        };

        fetchCoords();
    }, [properties]);

    // Handle snap after drag
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleDragEnd = (_: any, info: any) => {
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

    if (loading) return <div>Loading properties...</div>;
    if (error) return <div className="text-red-600">Error: {error}</div>;


    return (
        <div className="relative h-screen w-full overflow-hidden">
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
                dragListener={drawerRef.current?.scrollTop === 0}
                onDragEnd={handleDragEnd}
            >
                <div
                    ref={drawerRef}
                    className={`w-full h-[100vh] p-4 pt-2 ${isExpanded ? "overflow-y-scroll" : "overflow-hidden"}`}
                    onScroll={() => {
                        if (drawerRef.current) {
                            const scrollTop = drawerRef.current.scrollTop;
                            if (scrollTop === 0) {
                                // re-enable drag
                                drawerRef.current.style.touchAction = "none";
                            } else {
                                // disable drag while scrolling
                                drawerRef.current.style.touchAction = "auto";
                            }
                        }
                    }}
                >
                    {/* Drag handle */}
                    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />
                    <h2 className="text-lg font-semibold mb-4 px-2">Places to stay</h2>
                    <div className="space-y-4 pb-24">
                        {properties.map((property) => (

                                <PropertyCardCarousel
                                    propertyId={property._id}
                                    key={property._id}
                                    images={property.images}
                                    address={property.location}
                                    price={property.monthlyPrice}
                                    date={new Date(property.startDate)}
                                    onClick={() => { }}
                                />
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Bottom Tabs only when collapsed */}
            {!isExpanded && (
                <div className="absolute bottom-0 left-0 w-full z-20">
                    <MobileBottomTabs />
                </div>
            )}
        </div>
    );
};

export default Page;

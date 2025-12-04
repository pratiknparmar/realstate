"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function WishlistCardCarousel({
    images,
    address,
    price,
    date,
    onCancel,
    id,
}: {
    images: string[];
    address: string;
    price: number;
    date: Date;
    onCancel: () => void;
    id: string;
}) {
    const [current, setCurrent] = useState(0);
    const [isClient, setIsClient] = useState(false);
    const router = useRouter();
    const scrollRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleCancel = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
    };

    if (!isClient) return null;

    return (
        <div
            onClick={() => router.push(`/show-listing/${id}`)}
            className="relative max-w-sm rounded-3xl overflow-hidden shadow-sm bg-white outline outline-[#F4F4F4]"
        >
            {/* Swipeable carousel with snap */}
            <div
                ref={scrollRef}
                className="relative w-full h-[16rem] flex overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar"
                onScroll={(e) => {
                    const container = e.currentTarget;
                    const newIndex = Math.round(
                        container.scrollLeft / container.clientWidth
                    );
                    setCurrent(newIndex);
                }}
            >
                {images.map((src, idx) => (
                    <div
                        key={idx}
                        className="flex-shrink-0 w-full h-[16rem] snap-center relative"
                    >
                        <Image
                            src={src}
                            alt={`Slide ${idx}`}
                            fill
                            className="object-cover w-full h-full"
                        />
                        {images.length > 1 && (
                            <div className="absolute bottom-2 left-4 flex space-x-1 z-10">
                                {images.map((_, idx) => (
                                    <span
                                        key={idx}
                                        className={`h-1 w-1.5 rounded-full transition-all duration-300 ${current === idx ? "bg-white w-5" : "bg-[#000000] opacity-40 w-2"
                                            }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Dots Indicator (fixed left side) */}

            {/* Property Info */}
            <div className="py-5 px-4">
                <div className="flex justify-between items-center">
                    <h2 className="font-medium text-[#2C3C4E] text-sm">{address}</h2>
                    <p className="font-medium text-[#2C3C4E] text-xs">
                        ${price}
                        <span className="font-light">/month</span>
                    </p>
                </div>
                <p className="mt-1 text-[0.75rem] text-[#2C3C4E] flex flex-row items-center">
                    <Image
                        src={"/icons/calender.svg"}
                        alt="calender"
                        height={12}
                        width={12}
                        className="mr-2"
                    />
                    {new Date(date).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                    })}
                </p>
            </div>

            {/* Cancel Icon */}
            <button
                onClick={handleCancel}
                className="absolute top-4 right-4 flex items-center justify-center h-6 w-6 bg-white p-1.5 rounded-full shadow-md"
            >
                <Image alt="Cancel" src="/icons/xmark.svg" width={15} height={15} />
            </button>
        </div>
    );
}

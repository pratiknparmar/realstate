import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import Image from "next/image";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from '@/lib/axios';
import DeleteListingModal from './DeleteListingModal';

interface ManageLIstingCardProps {
    onEditListing?: () => void;
    images: string[];
    address: string;
    streetName?: string;
    nearestIntersection?: string;
    price: number;
    date: Date;
    isRented: boolean;
    propertyId?: string;
    initialIsWishlisted?: boolean;
    onRentedChange: () => void;
}

export default function ManageLIstingCard({
    onEditListing,
    images,
    streetName,
    nearestIntersection,
    price,
    date,
    isRented,
    propertyId,
    onRentedChange,
}: ManageLIstingCardProps) {

    const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);

    const [isClient, setIsClient] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const markAsRented = async (propertyId: string) => {
        try {
            await api.put('/api/rentals/user/editListing', {
                id: propertyId,
                rented: true,
            });
            await api.delete(`/api/chats/property/${propertyId}`);
        } catch (error) {
            console.error("Error marking as rented:", error);
        }
    };

    const markAsAvailable = async (propertyId: string) => {
        try {
            await api.put('/api/rentals/user/editListing', {
                id: propertyId,
                rented: false,
            });
        } catch (error) {
            console.error("Error marking as available:", error);
        }
    };

    const handleRentedChange = async (propertyId: string) => {
        toast("listing is archived", {
            icon: (
                <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>
            ),
            duration: 3000,
            position: "top-center",
            style: { background: "rgba(31,31,33,1)", color: "#fff" },
        });
        await markAsRented(propertyId || '');
        onRentedChange();
    };

    const handleAvailableChange = async (propertyId: string) => {
        toast("listing is available now", {
            icon: (
                <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>
            ),
            duration: 3000,
            position: "top-center",
            style: { background: "rgba(31,31,33,1)", color: "#fff" },
        });
        await markAsAvailable(propertyId || '');
        onRentedChange();
    };

    const handleDeleteListing = async () => {
        if (!propertyId) return;
        try {
            await api.delete(`/api/rentals/${propertyId}`);
            setIsDeleteModalOpen(false);
            onRentedChange();
        } catch (error) {
            console.error("Failed to delete listing:", error);
        }
    };

    useEffect(() => {
        setIsClient(true);

        if (carouselApi) {
            setCurrentSlide(carouselApi.selectedScrollSnap());
            carouselApi.on("select", () =>
                setCurrentSlide(carouselApi.selectedScrollSnap())
            );
        }
    }, [carouselApi]);

    if (!isClient) return null;

    return (
        <>
            <div className="relative cursor-pointer max-w-sm rounded-3xl overflow-hidden outline outline-[#F4F4F4] shadow-sm bg-white">

                {/* ONE CAROUSEL FOR BOTH MOBILE + DESKTOP */}
                <Carousel setApi={setCarouselApi} className="relative w-full">
                    <CarouselContent>
                        {images.map((src, idx) => (
                            <CarouselItem key={idx} className="h-[16rem] w-full">
                                <Image
                                    src={src}
                                    alt={`Slide ${idx}`}
                                    width={350}
                                    height={266}
                                    className="w-full h-full object-cover"
                                />
                            </CarouselItem>
                        ))}
                    </CarouselContent>

                    <div className="absolute bottom-2 left-4 flex space-x-1">
                        {images.length > 1 &&
                            images.map((_, idx) => (
                                <span
                                    key={idx}
                                    onClick={() => {
                                        carouselApi?.scrollTo(idx);
                                        setCurrentSlide(idx);
                                    }}
                                    className={`h-1 w-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                        currentSlide === idx ? "bg-white w-5" : "bg-black opacity-30 w-2"
                                    }`}
                                />
                            ))}
                    </div>
                </Carousel>

                {/* DETAILS */}
                <div className="py-5 px-4">
                    <div className="flex justify-between items-center">
                        <h2 className="font-medium text-[#2C3C4E] text-sm">
                            {streetName ? streetName : nearestIntersection}
                        </h2>
                        <p className="font-medium text-[#2C3C4E] text-sm">
                            ${price}
                            <span className="font-light text-xs">/month</span>
                        </p>
                    </div>
                    <p className="mt-1 text-[0.75rem] text-[#2C3C4E] flex flex-row items-center">
                        <Image
                            src={'/icons/calender.svg'}
                            alt="calender"
                            height={12}
                            width={12}
                            className="mr-2"
                        />
                        {new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    </p>
                </div>

                {/* DELETE BUTTON */}
                <button
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="absolute top-4 right-4 flex items-center justify-center h-7 w-7 bg-white p-1.5 rounded-full shadow-md active:scale-95"
                >
                    <Image alt="Delete Property" src="/icons/fi-sr-trash.svg" width={20} height={20} />
                </button>

                {/* ACTION BUTTONS */}
                <div className="flex flex-row space-x-2 pb-4 px-4">
                    {!isRented ? (
                        <button
                            onClick={() => propertyId && handleRentedChange(propertyId)}
                            className="py-2 w-full px-2 border-[#E3E2E0] border text-[#2C3C4E] text-sm font-normal rounded-full"
                        >
                            Mark as rented
                        </button>
                    ) : (
                        <button
                            className="py-2 w-full px-2 bg-black border text-[#E3E2E0] text-sm font-normal rounded-full"
                            onClick={() => propertyId && handleAvailableChange(propertyId)}
                        >
                            Mark as available
                        </button>
                    )}

                    <button
                        onClick={onEditListing}
                        className="py-2 w-full px-6 border-[#E3E2E0] border text-[#2C3C4E] text-sm font-normal rounded-full"
                    >
                        Edit listing
                    </button>
                </div>
            </div>

            <DeleteListingModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteListing}
            />
        </>
    );
}

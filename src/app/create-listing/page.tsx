'use client'
import React from "react";
import Image from "next/image";
import { Inter } from "next/font/google";
import Navbar from "@/components/NavBar";
import { useRouter } from "next/navigation";
const inter = Inter({
    subsets: ["latin"],
})



// Common step data
const steps = [
    {
        step: "Step 1",
        title: "Tell us about your rental",
        description:
            "Share some basic details such as rental cost, location, and description.",
        imgSrc: "/icons/House_lisiting.svg",
        imgAlt: "bedroom image",
    },
    {
        step: "Step 2",
        title: "Make it stand out",
        description: "Click some beauty shots of your space and upload them.",
        imgSrc: "/icons/hat.svg",
        imgAlt: "hat image",
    },
    {
        step: "Step 3",
        title: "Publish and make it live",
        description: "Review all your details and publish the listing.",
        imgSrc: "/icons/Publsih_Lisitng.svg",
        imgAlt: "mailbox image",
    },
];

// A reusable component for a single step. It accepts a "variant" prop so that you can
// tweak any wrapper styling based on whether it’s rendered on mobile or desktop.
const StepItem = ({
    variant,
    step,
    title,
    description,
    imgSrc,
    imgAlt,
}: {
    variant: "mobile" | "desktop";
    step: string;
    title: string;
    description: string;
    imgSrc: string;
    imgAlt: string;
}) => {

    return (
        <div className={variant === "mobile" ? "flex flex-col space-y-3 justify-center flex-1" : ""}>
            <div
                className={`bg-[#F4F4F4] text-[#2C3C4E] px-3 py-1 rounded-full w-max text-xs font-normal ${variant === "desktop" ? "mb-2" : ""
                    }`}
            >
                {step}
            </div>
            <div className="flex flex-row justify-between items-start">
                <div className="flex flex-col space-y-2 text-sm max-w-[65%]">
                    <span className="font-medium text-sm text-[#2C3C4E] ">{title}</span>
                    <p className="text-xs text-[#2C3C4E]">{description}</p>
                </div>
                <div className={` ${step === 'Step 1'? 'w-18 h-18':'w-16 h-16'} p-1 flex items-center justify-center rounded-full overflow-hidden`}>
                    <Image
                        src={imgSrc}
                        alt={imgAlt}
                        width={64}
                        height={64}
                        className="object-contain"
                    />
                </div>
            </div>
        </div>
    );
};



export default function CreateListing() {
    const router = useRouter();
    return (
        <div className="h-screen flex flex-col">
            {/* MOBILE LAYOUT */}
            <div className={`${inter.className} flex flex-col h-full justify-center md:hidden bg-[#1F1F21]`}>
                {/* Top Section: Black background */}
                <div className="flex flex-col flex-1 h-full bg-[#1F1F21] text-white p-5 pb-5">
                    {/* Back arrow + Title */}
                    <div className="flex items-center w-full">
                        <button onClick={() => { router.push('/profile') }} className="flex items-center justify-center h-8 w-8 bg-[#353537] rounded-full">
                            <Image src="/icons/backarrow.svg" alt="Back" width={12} height={12} />
                        </button>
                        <div className="flex-1 text-center text-sm font-medium">Listing</div>
                        <div className="h-8 w-8" />
                    </div>
                    {/* Heading text */}
                    <div className="mt-6 text-3xl font-semibold w-full">
                        It&apos;s easy to <br />
                         publish
                        your listing.
                    </div>
                </div>

                {/* Bottom Section: White background, rounded top */}
                <div className="rounded-t-2xl  flex-grow-0  text-[#2C3C4E] w-full bg-white p-6 flex flex-col h-full">
                    <div className="flex flex-col space-y-0 flex-1">
                        {/* Render each step */}
                        <div className="flex flex-col justify-around flex-1 space-y-3">
                            {steps.map((item, index) => (
                                <React.Fragment key={index}>
                                    <StepItem variant="mobile" {...item} />
                                    {index < steps.length - 1 && <hr />}
                                </React.Fragment>
                            ))}
                            {/* Placeholder div */}
                            <div className="flex-1" />
                        </div>
                        {/* Get Started Button */}
                        <button onClick={() => { router.push('create-listing-steps') }} className="bg-black text-white w-full py-3 rounded-full font-semibold text-sm">
                            Get Started
                        </button>
                        <div className=" h-12 md:hidden"></div>
                    </div>
                </div>
            </div>

            {/* DESKTOP LAYOUT */}

            <div className={`${inter.className} hidden md:flex flex-col justify-center w-full bg-white`}>
                <Navbar />
                {/* Left Column: Headline + Button */}
                <div className=" flex items-center justify-center">
                    <div className="flex flex-col justify-center items-start p-16">
                        <h1 className="text-[2rem] leading-tight font-semibold mb-6 text-[#2C3C4E]">
                            It&apos;s easy to publish
                            <br />
                            your listing.
                        </h1>
                        <button onClick={() => { router.push('/create-listing-steps') }} className="bg-[#353537] text-white px-6 py-3 w-full rounded-full font-semibold text-sm">
                            Get Started
                        </button>
                    </div>
                    {/* Right Column: Steps */}
                    <div className="flex flex-col justify-center p-16 space-y-8">
                        {steps.map((item, index) => (
                            <React.Fragment key={index}>
                                <StepItem variant="desktop" {...item} />
                                {index < steps.length - 1 && <hr />}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
        </div>

    );
}

"use client";
import Navbar from "@/components/NavBar";
import { Inter } from "next/font/google";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Dispatch, SetStateAction } from "react";
import toast from "react-hot-toast";
import api from "@/lib/axios";
import { useRef } from "react";

const inter = Inter({
    subsets: ["latin"],
});

// Move FormElements outside the CompleteProfile component
interface FormElementsProps {
    gender: string;
    setGender: (gender: string) => void;
    about: string;
    setAbout: (about: string) => void;
    selectedLanguages: string[];
    toggleLanguage: (lang: string) => void;
    languages: string[];
    languageOptions: string[];
    isOpen: boolean;
    setIsOpen: Dispatch<SetStateAction<boolean>>;
    handleSubmit: (e: React.FormEvent) => void;
}

// External FormElements Component
const FormElements = ({
    gender,
    setGender,
    about,
    setAbout,
    selectedLanguages,
    toggleLanguage,
    isOpen,
    setIsOpen,
    languageOptions,
    handleSubmit
}: FormElementsProps) => (


    <>
        {/* Gender Select */}
        <div className="mb-6">
            <label className="block mb-2 text-sm text-[#2C3C4E] font-medium">
                Gender
            </label>
            <div className="relative w-96">
                <ChevronDown
                    className={`absolute top-1/2 right-4 transform -translate-y-1/2 transition-transform duration-300 pointer-events-none text-gray-500 ${isOpen ? "rotate-180" : "rotate-0"
                        }`}
                />
                <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    onClick={() => setIsOpen(prev => !prev)}
                    className="border border-[#E3E2E0] text-[#2C3C4E] rounded-xl py-3 px-4 bg-transparent w-96 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
                >
                    <option value="Select">
                        Select
                    </option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="prefer-not-to-disclose">
                        Prefer not to disclose
                    </option>
                </select>
            </div>
        </div>

        {/* Languages */}
        <div className="mb-6">
            <label className="block mb-3 text-sm font-medium text-[#2C3C4E]">
                Select the languages that apply
            </label>
            <div className="w-full grid grid-cols-8 gap-2">
                {languageOptions.map((lang) => {
                    const isSelected = selectedLanguages.includes(lang);
                    return (
                        <button
                            type="button"
                            key={lang}
                            onClick={() => toggleLanguage(lang)}
                            className={`w-full px-2 py-1 rounded-full text-xs border transition-colors text-center truncate ${isSelected
                                ? "bg-[#0A84FF] border-[#0A84FF] text-white"
                                : "border-[#2C3C4E] hover:bg-gray-50 text-[#2C3C4E]"
                                }`}
                            title={lang} // tooltip for long text
                        >
                            {lang}
                        </button>
                    );
                })}
            </div>



        </div>

        {/* About */}
        <div className="mb-6">
            <label className="block mb-2 text-sm font-medium text-[#2C3C4E]">
                About you?
            </label>
            <textarea
                rows={4}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Eg: work, hobby, lifestyle, anything"
                className="w-full border border-none placeholder:text-[rgba(44,60,78,0.50)] text-[#2C3C4E] focus-within:border-none rounded-xl p-4 bg-[#F4F4F4] focus:outline-none"
            />
        </div>

        {/* Save Button */}
        <button
            type="button"
            onClick={handleSubmit}
            className="w-2/4 bg-black text-white py-3 rounded-full font-medium hover:bg-gray-900 transition-colors"
        >
            Save
        </button>
    </>
);

export default function CompleteProfile() {
    const router = useRouter();
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [, setError] = useState('');
    const [, setIsLoading] = useState(true);
    const [gender, setGender] = useState("other");
    const [languages,] = useState<string[]>([]);
    const [about, setAbout] = useState("");
    const [preview, setPreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Fetch user details
    useEffect(() => {
        const getDetails = async () => {
            setIsLoading(true);
            try {
                const response = await api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-details`);
                console.log(`\n\n Response from the personal-details${response.data.user}`)
                if (response.data.success) {
                    // Initialize form data with user values
                    setPreview(response.data.user.profilePicture)
                    setAbout(response.data.user.aboutYou)
                    setSelectedLanguages(response.data.user.languages)
                    setGender(response.data.user.gender)
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
                setError('Failed to load user details. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };
        getDetails();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            // Create a FormData object for sending both text fields and file
            const formDataToSend = new FormData();

            if (selectedLanguages.length > 0) {
                selectedLanguages.forEach((lang) => {
                    formDataToSend.append("languages", lang);
                });
            }


            if (about) {
                formDataToSend.append('aboutYou', about)
            }

            if (gender) {
                formDataToSend.append('gender', gender)
            }


            // Add profile image if selected
            if (imageFile) {
                console.log(imageFile)
                formDataToSend.append('profilePicture', imageFile);
                console.log(`FormData to send : ${formDataToSend}`)
            }

            console.log(formDataToSend)

            const response = await api.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/update-profile`,
                formDataToSend,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.data.success) {
                // Show success toast
                toast("Profile updated successfully!", {
                    icon: (
                        <div className="bg-[rgba(52,178,51,1)] p-2 rounded-full items-center text-center justify-center flex">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                    ),
                    duration: 3000,
                    position: "bottom-right",
                    style: {
                        background: "rgba(31,31,33,1)",
                        color: "#fff",
                    }
                });

                // Clean up the object URL to avoid memory leaks
                if (preview) {
                    URL.revokeObjectURL(preview);
                }
                setImageFile(null);

            } else {
                setError(response.data.message || 'Failed to update profile');
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            setError(error.response?.data?.message || 'An error occurred while updating your profile');
            console.error('Error updating profile:', error);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith("image/") && file.size <= 2 * 1024 * 1024) {
            setImageFile(file);
            setPreview(URL.createObjectURL(file));
        } else {
            toast.error("Invalid image (only images under 2MB allowed)");
        }
    };

    const languageOptions = [
        "English",
        "French",
        "Hindi",
        "Gujarati",
        "Punjabi",
        "Mandarin",
        "Telugu",
        "Urdu",
        "Spanish",
        "Korean",
        "Russian",
        "Filipino",
        "Tamil",
        "Malayalam",
        "Not listed",
        "Skip",
    ];

    const toggleLanguage = (lang: string) => {
        setSelectedLanguages((prev) =>
            prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
        );
    };

    return (
        <>
            {/* Mobile View */}
            <div
                className={`md:hidden h-full overflow-hidden w-screen bg-black flex flex-col ${inter.className}`}
            >
                <div className="relative bg-black text-white pt-6 pb-6 px-4">
                    <button
                        type="button"
                        onClick={() => { router.push('/home') }}
                        className="absolute top-6 left-4 text-white"
                    >
                        <Image
                            src={"/icons/backarrow.svg"}
                            alt="back icon"
                            width={20}
                            height={20}
                        />
                    </button>

                    <h1 className="text-center text-base">Profile</h1>

                    <div className="mt-4 mb-3 flex flex-col items-center">
                        <h2 className="text-xl font-semibold">Complete your profile!</h2>
                        <p className="text-sm text-gray-400 mt-1">Stand out and Shine ✨</p>

                        {/* Image Preview or Placeholder */}
                        <div className="relative mt-4">
                            <div className="w-20 h-20 rounded-full flex items-center justify-center overflow-hidden">
                                <Image
                                    src={preview || "/icons/personaldetailplaceholder.svg"}
                                    alt="profile"
                                    height={80}
                                    width={80}
                                    className="object-cover rounded-full"
                                />
                            </div>

                            {/* Button outside */}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute right-0 bottom-0 bg-blue-500 text-white p-1 rounded-full"
                            >
                                <Image src="/icons/plusicon.svg" alt="Add" width={16} height={16} />
                            </button>
                        </div>


                        {/* Hidden File Input */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-2 text-gray-400 text-sm"
                        >
                            Add your profile picture
                        </button>
                    </div>

                </div>

                <div className="bg-white flex-1 rounded-t-3xl px-4 pt-6">
                    <FormElements
                        gender={gender}
                        setGender={setGender}
                        about={about}
                        setAbout={setAbout}
                        selectedLanguages={selectedLanguages}
                        languages={languages}
                        toggleLanguage={toggleLanguage}
                        languageOptions={languageOptions}
                        isOpen={isOpen}
                        setIsOpen={setIsOpen}
                        handleSubmit={handleSubmit}
                    />
                </div>
            </div>

            {/* Desktop View */}
            <div className="bg-black">
                <div
                    className={`hidden text-[#2C3C4E] md:flex min-h-screen w-full bg-white flex-col ${inter.className} rounded-t-3xl`}
                >
                    <Navbar />
                    {/* Main Content */}
                    <div className="flex-1 max-w-2xl mx-auto w-full py-12 px-4">
                        <div className="text-start mb-8">
                            <h2 className="text-xl  font-semibold mb-2">
                                Complete your profile!
                            </h2>
                            <p className="">Stand out and Shine ✨</p>

                            <div className="mt-6 mb-2">
                                <div className="relative w-24 h-24 overflow-visible">
                                    {/* Emoji Circle */}
                                    <div className="w-full h-full rounded-full overflow-hidden">
                                        <Image
                                            src={preview || "/icons/personaldetailplaceholder.svg"}
                                            alt="profile"
                                            width={96}
                                            height={96}
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    </div>

                                    {/* Plus Button Attached to Circle */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-3 right-2
                                               bg-blue-500 text-white p-1 rounded-full shadow-md"
                                    >
                                        <Image src="/icons/plusicon.svg" alt="Add" width={14} height={14} className="" />
                                    </button>
                                </div>
                            </div>

                            {/* Hidden File Input */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageChange}
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="mt-2 text-gray-400 text-sm"
                            >
                                Add your profile picture
                            </button>
                        </div>

                        <FormElements
                            gender={gender}
                            setGender={setGender}
                            about={about}
                            setAbout={setAbout}
                            languageOptions={languageOptions}
                            selectedLanguages={selectedLanguages}
                            toggleLanguage={toggleLanguage}
                            languages={languages}
                            isOpen={isOpen}
                            setIsOpen={setIsOpen}
                            handleSubmit={handleSubmit}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
"use client";

import { closePopup, openPopup, selectIsPopupOpen } from "@/redux/slices/showPopups";
import { RootState } from "@/redux/store/store";
import { Inter, Knewave } from "next/font/google";
import Image from "next/image";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";

const inter = Inter({
  subsets: ["latin"],
});
const knewave = Knewave({
  subsets: ["latin"],
  weight: ["400"],
})

const OnBoardingPopup: React.FC = () => {
  const dispatch = useDispatch();
  const [error, setError] = React.useState<string | null>(null);
  console.log(error)
  const isOpen = useSelector((state: RootState) => selectIsPopupOpen(state, 'onboarding'));

  const handleClose = () => {
    localStorage.removeItem("pendingMessage");
    localStorage.removeItem("pendingPropertyId");
    localStorage.removeItem("pendingReceiverId");
    dispatch(closePopup('onboarding'));
  };

  const handleOpenLogin = () => {
    dispatch(closePopup('onboarding'));
    dispatch(openPopup('login'));
  };

  const handleOpenSignup = () => {
    dispatch(closePopup('onboarding'));
    dispatch(openPopup('signup'));
  };

  // Early return based on isOpen AFTER all hooks have been called
  if (!isOpen) return null;

  // Handle form submission
  const handleGoogleLogin = async () => {
    console.log("Google login clicked");
    console.log(process.env.API_URL)

    setError('');

    try {
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleFacebookLogin = () => {
    // Simply redirect the user to the backend's authentication route
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/facebook`;
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${inter.className}`}>
      {/* Overlay / Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={handleClose} />

      {/* =======================
          DESKTOP VIEW
      ======================= */}
      <div className="hidden md:block relative z-50 w-[36rem] rounded-2xl bg-white px-28 py-10 shadow-lg">
        {/* Close Button */}
        <div className="absolute top-4 right-4 border rounded-full px-2 py-1 text-gray-500 hover:text-gray-800">
          <button onClick={handleClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Star Icon */}
        <div className="absolute top-4 left-4">
          <Image src="/icons/Shining.svg" alt="Star" width={24} height={24} />
        </div>

        {/* Logo */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center justify-center space-x-2">
            <div className="text-3xl h-4 w-4 bg-[#0A84FF] rounded-full"></div>
            <span className={`${knewave.className} font-normal text-[#0A84FF] text-xl`}>Findmyrentals</span>
          </div>
        </div>

        {/* Title */}
        <div className="mb-6 text-center">
          <h2 className="text-lg font-semibold mb-2 text-[#2C3C4E]">
            Log in or sign up to continue:
          </h2>
          <p className="text-base text-[rgba(44,60,78,0.80)]">
            To send your message, please log in or <br /> create an account.
          </p>
        </div>

        {/* Google Sign In Button */}
        <button
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center space-x-2 rounded-full bg-[#1F1F21] text-white py-3 px-4 mb-8"
        >
          <span className="bg-white rounded-full p-1">
            <Image src="/icons/googlelogo.svg" alt="Google" height={24} width={24} />
          </span>
          <span className="text-sm w-full font-semibold text-white">Continue with Google</span>
        </button>

        {/* Other Login Options */}
        <div className="flex justify-center space-x-6 mb-8">
          {/* Apple */}
          <div className="flex flex-col items-center">
            <button className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition">
              <Image src="/icons/apple-fill.svg" alt="Apple" height={24} width={24} />
            </button>
            <span className="text-sm text-[#2C3C4E] mt-1">Apple</span>
          </div>

          {/* Facebook */}
          <div className="flex flex-col items-center">
            <button
              onClick={handleFacebookLogin}
              className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition">
              <Image src="/icons/facebooklogo.svg" alt="Facebook" height={24} width={24} />
            </button>
            <span className="text-sm text-[#2C3C4E] mt-1">Facebook</span>
          </div>

          {/* Email */}
          <div className="flex flex-col items-center">
            <button onClick={handleOpenLogin} className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition">
              <Image src="/icons/Email.svg" alt="Facebook" height={24} width={24} />
              Email
            </button>
            <span className="text-sm text-[#2C3C4E] mt-1">Email</span>
          </div>
        </div>

        {/* Other Ways to Sign Up */}
        <div className="text-center mb-6">
          <p className="text-[#2C3C4E] text-sm">
            Other ways to <span onClick={handleOpenSignup} className="text-[#0A84FF] font-medium cursor-pointer">Sign up</span>
          </p>
        </div>

        {/* Terms & Privacy */}
        <p className="text-xs text-[#2C3C4E] font-light text-center mt-6">
          By continuing in, you agree to our          <Link href="terms-and-conditions" className="text-gray-500">
            Terms of Service
          </Link>{" "} and <Link href="/privacy-policy" className="text-gray-500">Privacy Policy</Link>.
        </p>

      </div>

      {/* =======================
          MOBILE VIEW
      ======================= */}
      <div className="block md:hidden absolute bottom-0 z-40 w-full max-w-md mx-auto rounded-t-2xl bg-white px-6 py-8 shadow-lg">
        {/* Close Button */}
        <div className="absolute top-4 right-4">
          <button onClick={handleClose} aria-label="Close" className="text-gray-500 hover:text-gray-800">
            <Image src={'/icons/closeicon.svg'} alt="close" height={28} width={28} />
          </button>
        </div>

        <div className="absolute top-7 left-7">
          <button aria-label="Close" className="text-gray-500 hover:text-gray-800">
            <Image src={'/icons/Shining.svg'} alt="close" height={28} width={28} />
          </button>
        </div>

        {/* Star Icon and Logo */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center justify-center space-x-2">
            <Image
              src="/icons/FMRBlue.svg"
              width={118}
              height={50}
              alt="Picture of the author"
            />
            {/* <span className={`${knewave.className} font-normal text-[#0A84FF] text-xl`}>Findmyrentals</span> */}
          </div>

        </div>

        {/* Title */}
        <div className="mb-6 text-center">
          <h2 className="text-base font-medium mb-2 text-[#2C3C4E]">
            Log in or sign up to continue
          </h2>
          {/* <p className="text-sm font-normal text-[rgba(44,60,78,0.80)]">
            To send your message
          </p> */}
        </div>

        {/* Google Sign In Button */}

        <div className=" space-y-4 mb-4">
          <button
            onClick={() => handleGoogleLogin()}
            className="relative w-full flex items-center justify-center rounded-full bg-[#1F1F21] text-white py-4 px-4"
          >
            {/* Google Icon fixed to the left */}
            <span className="absolute left-4 bg-white rounded-full p-1">
              <Image src={'/icons/googlelogo.svg'} alt="google Logo" height={24} width={24} />
            </span>

            {/* Text stays centered */}
            <p className="text-sm font-semibold text-white">
              Continue with Google
            </p>
          </button>
          <button
            onClick={handleFacebookLogin}
            className="relative w-full flex items-center justify-center rounded-full bg-[#1F1F21] text-white py-4 px-4"
          >
            <span className="absolute left-4 bg-white rounded-full p-1">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12.001 2C6.47813 2 2.00098 6.47715 2.00098 12C2.00098 16.9913 5.65783 21.1283 10.4385 21.8785V14.8906H7.89941V12H10.4385V9.79688C10.4385 7.29063 11.9314 5.90625 14.2156 5.90625C15.3097 5.90625 16.4541 6.10156 16.4541 6.10156V8.5625H15.1931C13.9509 8.5625 13.5635 9.33334 13.5635 10.1242V12H16.3369L15.8936 14.8906H13.5635V21.8785C18.3441 21.1283 22.001 16.9913 22.001 12C22.001 6.47715 17.5238 2 12.001 2Z" fill="#0080FF" />
              </svg>
            </span>

            {/* Text stays centered */}
            <p className="text-sm font-semibold text-white">
              Continue with Facebook
            </p>
          </button>
          <button
            onClick={handleOpenLogin}
            className="relative w-full flex items-center justify-center rounded-full bg-[#1F1F21] text-white py-4 px-4"
          >

            <span className="absolute left-4 bg-white rounded-full p-1">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#0A84FF" />
              </svg>
            </span>

            {/* Text stays centered */}
            <p className="text-sm font-semibold text-white">
              Continue with Email
            </p>
          </button>
        </div>

        {/* Other Ways to Sign Up */}
        <div className="text-center mb-6">
          <p className="text-[#2C3C4E] text-sm">
            Other ways to <span onClick={handleOpenSignup} className="text-[#0A84FF] font-medium cursor-pointer">Sign up</span>
          </p>
        </div>

        {/* Terms & Privacy */}
        <p className="text-[10px] text-[#2C3C4E] font-light text-center mt-6">
          By continuing in, you agree to our
          <Link href="terms-and-conditions" className="text-gray-500">
            Terms of Service
          </Link>{" "} and <Link href="privacy-policy" className="text-gray-500">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
};

export default OnBoardingPopup;
"use client";

// Removed Next.js-specific imports
import { useEffect } from "react";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID; // Your G- Measurement ID

// This function will append the Google Analytics scripts to the document head
const loadGoogleAnalytics = () => {
  if (!GA_MEASUREMENT_ID || document.getElementById("google-analytics-script")) {
    return; // Don't load if ID is missing or script is already added
  }

  // Create the external script tag
  const scriptGtag = document.createElement("script");
  scriptGtag.id = "google-analytics-script";
  scriptGtag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  scriptGtag.async = true;
  document.head.appendChild(scriptGtag);

  // Create the inline script tag
  const scriptInline = document.createElement("script");
  scriptInline.id = "google-analytics-inline";
  scriptInline.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    
    gtag('config', '${GA_MEASUREMENT_ID}', {
      page_path: window.location.pathname,
    });
  `;
  document.head.appendChild(scriptInline);
};

export const GoogleAnalytics = () => {
  // We remove the Next.js routing hooks as they caused the error.
  // This component will now load the scripts once on initial page load.

  useEffect(() => {
    // Load the scripts when the component mounts
    loadGoogleAnalytics();

    // We remove the page change tracking, as it relied on Next.js hooks.
    // The inline script will still track the initial page load.
  }, []); // Empty array ensures this runs only once on mount

  // This component doesn't need to render any visible HTML
  return null;
};


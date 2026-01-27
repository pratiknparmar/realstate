"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store/store";
import {
  clearSelectedLocation,
  setSelectedLocation,
} from "@/redux/slices/locationSlice";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { applyFilters } from "@/redux/slices/categorySlice";

// Google Places Hook
import usePlacesAutocomplete from "use-places-autocomplete";

interface SearchResultsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  searchValue: string;
  onClearLocation?: () => void;
  scriptLoaded: boolean; // ADDED
}

export default function SearchResultsPanel({
  isOpen,
  onClose,
  searchValue,
  scriptLoaded,
}: SearchResultsPanelProps) {
  const dispatch = useDispatch();
  const panelRef = useRef<HTMLDivElement>(null);
  const { recentSearches } = useSelector((state: RootState) => state.location);

  const [headerHeight, setHeaderHeight] = useState(0);

  const searchOptions = useMemo(
    () => ({
      componentRestrictions: { country: "ca" },
      types: ["geocode"], // Optional: keeps your setting for geocoding results
    }),
    [],
  );

  // --------------------------
  // Google Places Autocomplete
  // --------------------------
  const {
    ready,
    // value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
    init,
  } = usePlacesAutocomplete({
    requestOptions: searchOptions,
    debounce: 300,
    initOnMount: false,
  });

  // Final readiness check
  const isAutocompleteReady = scriptLoaded && ready;

  useEffect(() => {
    if (scriptLoaded) {
      init();
    }
  }, [scriptLoaded, init]);

  // Log 'data' whenever it changes
  useEffect(() => {
    if (status === "OK") {
      console.log("📍 Google Places Data:", data);
    }
  }, [data, status]);

  // Sync searchValue → Autocomplete hook
  useEffect(() => {
    if (!isAutocompleteReady) return;

    if (!searchValue) {
      setValue("");
      clearSuggestions();
      return;
    }
    setValue(searchValue, true);
  }, [searchValue, isAutocompleteReady]);

  // Measure header height
  useEffect(() => {
    const measureHeaderHeight = () => {
      const headerElement = document.querySelector("header");
      if (headerElement) {
        const height = headerElement.getBoundingClientRect().height;
        setHeaderHeight(height - 100);
      }
    };
    measureHeaderHeight();
    window.addEventListener("resize", measureHeaderHeight);
    return () => window.removeEventListener("resize", measureHeaderHeight);
  }, []);

  // Handle selecting a location
  const handleSelectLocation = (location: string) => {
    if (!location.trim()) {
      dispatch(clearSelectedLocation());
    } else {
      dispatch(setSelectedLocation(location));
      dispatch(applyFilters());
    }
    clearSuggestions();
    onClose();
  };

  // Use current location
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`,
          );
          const data = await response.json();

          if (data.status === "OK") {
            // ⭐ Best + most relevant full formatted address
            const fullAddress = data.results[0].formatted_address;

            dispatch(setSelectedLocation(fullAddress));
            dispatch(applyFilters());
            onClose();
          } else {
            alert("Unable to get your address.");
          }
        } catch (error) {
          console.error(error);
          alert("Failed to get location");
        }
      },
      () => alert("Unable to get your location. Check permissions."),
    );
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        clearSuggestions();
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Animations
  const panelVariants = {
    hidden: { y: "100%" },
    visible: {
      y: 0,
      transition: { type: "spring", damping: 30, stiffness: 300, mass: 0.8 },
    },
    exit: {
      y: "100%",
      transition: { type: "spring", damping: 40, stiffness: 300 },
    },
  };

  // Filter only Canada results
  const filteredData = useMemo(() => {
    if (status !== "OK") return [];
    return data.filter((item) => {
      const lastTerm = item.terms?.[item.terms.length - 1]?.value;
      return lastTerm === "Canada";
    });
  }, [data, status]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="md:hidden fixed inset-x-0 bottom-0 bg-white rounded-t-3xl overflow-hidden z-30"
          style={{
            top: `${headerHeight}px`,
            maxHeight: `calc(100vh - ${headerHeight}px)`,
          }}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={panelVariants}
        >
          {/* Use current location */}
          <button
            onClick={handleUseCurrentLocation}
            className="flex items-center w-full py-5 px-7 border-b border-gray-200"
          >
            <div className="bg-[#F4F4F4] rounded-full p-2 mr-4 flex items-center justify-center">
              <Image
                src={"/icons/searchlocation.svg"}
                alt="search"
                height={12}
                width={12}
              />
            </div>
            <span className="text-[#0A84FF] font-normal text-sm">
              Use my current location
            </span>
          </button>

          {/* Recent Searches */}
          {!searchValue && recentSearches.length > 0 && (
            <div className="w-full">
              <h3 className="px-7 py-2 text-sm text-gray-500">
                Recent searches
              </h3>
              <ul>
                {recentSearches.map((location, index) => (
                  <li
                    key={index}
                    className="w-full px-7 border-b border-gray-200 last:border-b-0"
                  >
                    <button
                      onClick={() => handleSelectLocation(location)}
                      className="flex items-center w-full py-3"
                    >
                      <div className="bg-[#F4F4F4] rounded-full p-2 mr-4 flex items-center justify-center">
                        <Image
                          src={"/icons/searchicon.svg"}
                          alt="search"
                          height={12}
                          width={12}
                        />
                      </div>
                      <span className="font-normal text-sm text-[#2C3C4E]">
                        {location}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Search Results from Google */}
          {searchValue && (
            <div className="p-4">
              <h3 className="text-sm text-gray-500 mb-2">
                {status === "OK" ? "Search results" : "Searching..."}
              </h3>

              <ul>
                {searchValue.length < 2 ? (
                  <li className="text-center py-4 text-gray-500">
                    Type at least 2 characters to search
                  </li>
                ) : status === "OK" && filteredData.length > 0 ? (
                  filteredData.map(({ place_id, description }) => (
                    <li key={place_id}>
                      <button
                        onClick={() => handleSelectLocation(description)}
                        className="flex px-3 items-center w-full py-3 text-left"
                      >
                        <div className="bg-[#F4F4F4] rounded-full p-2 mr-4 shrink-0">
                          <Image
                            src={"/icons/searchicon.svg"}
                            alt="search"
                            height={12}
                            width={12}
                          />
                        </div>
                        <span className="font-normal text-sm text-[#2C3C4E] flex-1">
                          {description}
                        </span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="text-center py-4 text-gray-500">
                    {`No locations found matching ${searchValue}`}
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="h-20"></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

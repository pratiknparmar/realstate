"use client";

import React, { useEffect, useRef, useState , useMemo } from "react";
import toast from "react-hot-toast";
import usePlacesAutocomplete, { getGeocode } from "use-places-autocomplete";

interface LocationSelectorProps {
  setActiveStep: (step: number) => void;
  streetName: string;
  setStreetName: (streetName: string) => void;
  location: string;
  setLocation: (location: string) => void;
  intersection: string;
  setIntersection: (intersection: string) => void;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  setActiveStep,
  location,
  setLocation,
  intersection,
  setIntersection,
  streetName,
  setStreetName,
}) => {
  const searchOptions = useMemo(
    () => ({
      componentRestrictions: { country: "ca" },
    }),
    [],
  );

  const locRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [disableNext, setDisableNext] = useState(true);

  useEffect(() => {
    if (!location || location.trim() === "") {
      setStreetName("");
    }
  }, [location, setStreetName]);

  // Load Google Maps Places API script once
  useEffect(() => {
    if (window.google?.maps?.places) {
      setScriptLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    document.head.appendChild(script);
  }, []);

  // Initialize usePlacesAutocomplete hook
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: searchOptions,
    debounce: 300,
  });

  const filteredData = useMemo(() => {
    if (status !== "OK") return [];
    return data.filter((item) => {
      // Check the last term in the address description (usually the country)
      const lastTerm = item.terms?.[item.terms.length - 1]?.value;
      return lastTerm === "Canada";
    });
  }, [data, status]);

  // New centralized logic
  useEffect(() => {
    const hasValidAddress =
      location?.trim() !== "" && streetName?.trim() !== "";
    const hasIntersection = intersection?.trim() !== "";

    // If EITHER address is valid OR intersection is valid, enable button
    if (hasValidAddress || hasIntersection) {
      setDisableNext(false);
    } else {
      setDisableNext(true);
    }
  }, [location, streetName, intersection]);

  // Sync hook's value with location prop only when they differ (and script loaded)
  useEffect(() => {
    if (scriptLoaded && location !== value) {
      // 'true' tells the hook to fetch suggestions for this value
      setValue(location, true);
      if (location) handleStreetname(location);
    }
  }, [location, scriptLoaded, setValue, value]);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        clearSuggestions();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [clearSuggestions]);

  const handleStreetname = async (description: string) => {
    try {
      const results = await getGeocode({ address: description });
      if (!results[0]) {
        toast("Please enter a valid full address.", {
          icon: (
            <div className="bg-[rgba(220,38,38,1)] p-2 rounded-full flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          ),
          duration: 3000,
          position: "bottom-right",
          style: { background: "rgba(31,31,33,1)", color: "#fff" },
        });
        return "";
      }

      const components = results[0].address_components;

      const number =
        components.find((c) => c.types.includes("street_number"))?.long_name ||
        "";
      const name =
        components.find((c) => c.types.includes("route"))?.long_name || "";

      if (!name || !number) {
        toast.error(
          "Please enter your full street address (e.g., 123 Main St).",
        );
        return "";
      }

      setDisableNext(false);
      const streetName = number && name ? `${number}, ${name}` : number || name;
      console.log(streetName);
      setStreetName(streetName);
    } catch (error) {
      console.error("Error getting street name:", error);
      return "";
    }
  };

  const handleSelect =
    ({ description }: { description: string }) =>
    async () => {
      setValue(description, false);
      setLocation(description);
      clearSuggestions();
      await handleStreetname(description);
    };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setLocation(e.target.value);
    // setDisableNext(true);
    setStreetName("");
  };

  const handleContinue = () => {
    if (!location.trim() && !intersection.trim() && !streetName) {
      toast("Please provide either your location or nearest intersection", {
        icon: (
          <div className="bg-[rgba(220,38,38,1)] p-2 rounded-full items-center justify-center flex">
            <svg
              className="w-4 h-4 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        ),
        duration: 3000,
        position: "bottom-center",
        style: {
          background: "rgba(31,31,33,1)",
          color: "#fff",
        },
      });
      return;
    }
    if (!disableNext) setActiveStep(4);
  };

  useEffect(() => {
    if (locRef.current) {
      locRef.current.focus();
    }
  }, []);

  return (
    <div className="bg-white rounded-t-[2rem] h-full overflow-y-auto">
      <div className="max-w-md mx-auto w-full flex flex-col max-sm:justify-between h-full">
        <div className="space-y-6">
          {/* Your location */}
          <div
            className="flex flex-col space-y-3 relative px-6 pt-6"
            ref={containerRef}
          >
            <label className="text-sm font-medium text-[#2C3C4E]">
              Your location?
            </label>
            <input
              type="text"
              placeholder="123 Main st"
              value={value}
              ref={locRef}
              onChange={handleInput}
              disabled={!ready && !scriptLoaded}
              className="
                w-full
                rounded-lg
                p-3
                text-sm
                text-[#2C3C4E]
                bg-[#F4F4F4] 
                focus:bg-white 
                focus:border-black
                focus:outline-none
                focus:border
              "
            />

            {status === "OK" && (
              <ul className="border rounded-lg absolute top-20 bg-white shadow-lg w-full max-h-60 overflow-y-auto z-30">
                {/* Check if we have results left after filtering for Canada */}
                {filteredData.length > 0 ? (
                  filteredData.map(({ place_id, description }) => (
                    <li
                      key={place_id}
                      onClick={handleSelect({ description })}
                      className="p-2 cursor-pointer hover:bg-gray-100 text-sm"
                    >
                      {description}
                    </li>
                  ))
                ) : (
                  /* Render this if Google found results, but your filter removed them all */
                  <li className="p-4 text-sm text-gray-500 text-center select-none">
                    No results found in Canada
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className="relative flex items-center justify-center">
            <hr className="absolute w-full border-gray-200 z-10" />{" "}
            <hr className="absolute w-full border-gray-200 z-10" />
            <span className="bg-white px-2 text-gray-400 text-xs z-20">or</span>
          </div>

          {/* Nearest intersection */}
          <div className="flex flex-col space-y-3 px-6">
            <label className="text-sm font-medium text-[#2C3C4E]">
              Nearest intersection
            </label>
            <textarea
              placeholder="Main St & Danforth"
              value={intersection}
              onChange={(e) => setIntersection(e.target.value)}
              className="
                w-full
                rounded-lg
                p-3
                text-sm
                text-[#2C3C4E]
                bg-[#F4F4F4] 
                focus:bg-white 
                focus:outline-black
                focus:outline
                h-12
                resize-none
              "
            />
          </div>
        </div>

        {/* Continue button */}
        <div className=" px-6 pb-6">
          <button
            onClick={handleContinue}
            type="button"
            className="
            bg-black
            text-white
            w-full
            py-4
            md:mt-10
            rounded-full
            font-semibold
            text-sm
            focus:outline-none
            focus:ring-2
            focus:ring-black
          "
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationSelector;

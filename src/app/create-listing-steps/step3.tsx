"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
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

const PlacesAutocompleteInput: React.FC<{
  location: string;
  setLocation: (loc: string) => void;
  setStreetName: (streetName: string) => void;
}> = ({ location, setLocation, setStreetName }) => {
  const searchOptions = useMemo(
    () => ({
      componentRestrictions: { country: "ca" },
    }),
    [],
  );

  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: searchOptions,
    debounce: 300,
    defaultValue: location || "",
  });

  const locRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [, setDisable] = useState(true);

  const filteredData = useMemo(() => {
    if (status !== "OK") return [];
    return data.filter((item) => {
      // Check the last term in the address description (usually the country)
      const lastTerm = item.terms?.[item.terms.length - 1]?.value;
      return lastTerm === "Canada";
    });
  }, [data, status]);

  useEffect(() => {
    if (locRef.current) locRef.current.focus();
  }, []);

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
      setDisable(false);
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
      await handleStreetname(description);
      clearSuggestions();
    };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setLocation(e.target.value);
  };

return (
    <div className="flex flex-col space-y-3 relative" ref={containerRef}>
      <label className="text-sm font-medium text-[#2C3C4E]">
        Your location?
      </label>
      <input
        type="text"
        placeholder="123 Main st"
        value={location ? location : value}
        ref={locRef}
        onChange={handleInput}
        disabled={!ready}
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
          font-medium
        "
      />

      {/* Check if status is OK (API responded) to render the container */}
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
  );
};

const LocationSelector: React.FC<LocationSelectorProps> = ({
  setActiveStep,
  streetName,
  setStreetName,
  location,
  setLocation,
  intersection,
  setIntersection,
}) => {
  useEffect(() => {
    if (!location) {
      setStreetName("");
      return;
    }
    // If the user revisits the page and both location & streetName exist,
    // skip forcing them to re-enter anything
    if (location && !streetName) {
      // Try to extract a fallback street name from location text
      const parts = location.split(",");
      const possibleStreet = parts[0]?.trim();
      if (possibleStreet) {
        setStreetName(possibleStreet);
      }
    }
  }, [location]);

  const handleContinue = () => {
    if (!location.trim() && !intersection.trim()) {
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
    if (!streetName.trim() && !intersection.trim()) {
      toast.error("Please enter your full street address (e.g., 123 Main St).");
      return;
    }
    setActiveStep(4);
  };

  return (
    <div className="bg-white rounded-t-[2rem] h-full overflow-y-auto">
      <div className=" pb-6 max-w-md mx-auto w-full flex flex-col max-sm:justify-between h-full">
        <div className="space-y-6">
          <div className="px-6 pt-6">
            <PlacesAutocompleteInput
              location={location}
              setLocation={setLocation}
              setStreetName={setStreetName}
            />
          </div>

          <div className="relative flex items-center justify-center">
            <hr className="absolute w-full border-gray-200 z-10" />{" "}
            <hr className="absolute w-full border-gray-200 z-10" />
            <span className="bg-white px-2 text-gray-400 text-xs z-20">or</span>
          </div>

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
                font-medium
              "
            />
          </div>
        </div>

        <div className="px-6">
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

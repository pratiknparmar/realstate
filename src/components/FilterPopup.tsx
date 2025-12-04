"use client";

import { applyFilters } from "@/redux/slices/categorySlice";
import React from "react";
import { Inter } from "next/font/google";
import { useDispatch, useSelector } from "react-redux";
import {
  resetFilters,
  setBathrooms,
  setBedrooms,
  setMaxValue,
  setMinValue,
  setSelectedSort,
  setSelectedStayDuration,
  toggleSelectedFilter,
} from "../redux/slices/filterSlice";
import type { RootState } from "../redux/store/store";
import SearchDropdown from "./SearchDropdown";

const inter = Inter({ subsets: ["latin"] });

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { properties } = useSelector((state: RootState) => state.category);
  const {
    selectedStayDuration,
    selectedFilters,
    bedrooms,
    bathrooms,
    minValue,
    maxValue,
    selectedSort,
  } = useSelector((state: RootState) => state.filter);

  // If not open, don't render anything
  if (!isOpen) return null;

  // Event Handlers
  const handleToggleFilter = (filterName: string) => {
    dispatch(toggleSelectedFilter(filterName));
  };

  const handleClearFilter = () => {
    dispatch(resetFilters());
    dispatch(applyFilters());
  };

  return (
    <div className={`fixed inset-0 flex items-center justify-center space-x-4 z-50 ${inter.className}`}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-[30rem] rounded-2xl bg-white px-5 py-4 shadow-lg">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 border rounded-full px-2 py-1"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-[15px] font-semibold text-[#2C3C4E] text-center mb-4">
          Filter
        </h2>

        <div className="flex px-10 flex-col text-[13px]">

          {/* Price Range */}
          <div className="mb-3">
            <label className="block text-[13px] font-medium text-[#2C3C4E] mb-1">
              Price range
            </label>
            <div className="flex space-x-2">

              {/* Min Price */}
              <div className="relative w-full">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2C3C4E]">$</span>
                <input
                  type="number"
                  placeholder="Min"
                  value={minValue}
                  onChange={(e) => dispatch(setMinValue(e.target.value))}
                  className="w-full p-2 pl-7 border border-[#E3E2E0] text-[#2C3C4E] rounded-md outline-none text-[13px]"
                />
              </div>

              {/* Max Price */}
              <div className="relative w-full">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2C3C4E]">$</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxValue}
                  onChange={(e) => dispatch(setMaxValue(e.target.value))}
                  className="w-full p-2 pl-7 border border-[#E3E2E0] text-[#2C3C4E] rounded-md outline-none text-[13px]"
                />
              </div>

            </div>
          </div>

          {/* Number of Bedrooms / Bathrooms */}
          <div className="mb-3">
            <label className="block text-[13px] font-medium text-[#2C3C4E] mb-1">
              Number of bedrooms & bathrooms ?
            </label>
            <div className="flex space-x-2">
              <SearchDropdown
                options={["1 Bedroom", "2 Bedrooms", "3 Bedrooms", "4 Bedrooms", "5 Bedrooms"]}
                setValue={(val) => dispatch(setBedrooms(val))}
                value={bedrooms}
                placeholder="Bedrooms"
              />
              <SearchDropdown
                options={["1 Bathroom", "2 Bathrooms", "3 Bathrooms", "4 Bathrooms", "5 Bathrooms"]}
                setValue={(val) => dispatch(setBathrooms(val))}
                value={bathrooms}
                placeholder="Bathrooms"
              />
            </div>
          </div>

          {/*Preferred Stay Duration */}
          <div className="mb-3">
            <label className="block text-[13px] font-medium text-[#2C3C4E] mb-1">
              Preferred stay duration ?
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => dispatch(setSelectedStayDuration("lt6"))}
                className={`border rounded-full px-3 py-2 text-[13px] ${selectedStayDuration === "lt6"
                  ? "bg-[#0A84FF] text-white"
                  : "border-[#E3E2E0] text-[#2C3C4E]"
                  }`}
              >
                1 - 6 months
              </button>

              <button
                onClick={() => dispatch(setSelectedStayDuration("gt6"))}
                className={`border rounded-full px-3 py-2 text-[13px] ${selectedStayDuration === "gt6"
                  ? "bg-[#0A84FF] text-white"
                  : "border-[#E3E2E0] text-[#2C3C4E]"
                  }`}
              >
                6+ months
              </button>
            </div>
          </div>

          {/* Popular filters */}
          <div className="mb-3">
            <label className="block text-[13px] font-medium text-[#2C3C4E] mb-1">
              Popular filters
            </label>
            <div className="flex space-x-2 flex-wrap">
              {["Parking", "Pet friendly", "Couple"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => handleToggleFilter(filter)}
                  className={`border rounded-full px-3 py-2 text-[13px] ${selectedFilters.includes(filter)
                    ? "bg-[#0A84FF] text-white"
                    : "border-[#E3E2E0] text-[#2C3C4E]"
                    }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Listing */}
          <div className="mb-3">
            <label className="block text-[13px] font-medium text-[#2C3C4E] mb-1">
              Sort listing
            </label>

            <div className="flex flex-col space-y-3">

              {/* Price low → high */}
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="price"
                  className="peer"
                  checked={selectedSort === "price"}
                  onChange={() => dispatch(setSelectedSort("price"))}
                />
                <span className="text-[13px] text-[#2C3C4E]">Price: low to high</span>
              </label>

              {/* Newest */}
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="newest"
                  className="peer"
                  checked={selectedSort === "newest"}
                  onChange={() => dispatch(setSelectedSort("newest"))}
                />
                <span className="text-[13px] text-[#2C3C4E]">Newest first</span>
              </label>

              {/* Most Relevant */}
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="relevant"
                  className="peer"
                  checked={selectedSort === "relevant"}
                  onChange={() => dispatch(setSelectedSort("relevant"))}
                />
                <span className="text-[13px] text-[#2C3C4E]">Most relevant</span>
              </label>
            </div>
          </div>


          {/* Buttons */}
          <div className="flex items-center justify-between mt-5">
            <button
              onClick={handleClearFilter}
              className="text-[#0A84FF] px-5 py-2 text-[13px] rounded-full border border-slate-300"
            >
              Clear filter
            </button>

            <button
              className="bg-black text-white text-[13px] rounded-full px-5 py-2 font-medium hover:bg-gray-800"
              onClick={() => {
                dispatch(applyFilters());
                onClose();
              }}
            >
              View {properties.length} rentals
            </button>
          </div>

        </div>
      </div>
    </div>

  );
};

export default FilterModal;
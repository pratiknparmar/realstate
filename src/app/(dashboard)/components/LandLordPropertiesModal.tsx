"use client"
import { useState } from "react";
import { X } from "lucide-react";

interface PropertyResponse {
  id: string;
  _id: string;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  fullDescription: string;
  isRented: boolean;
}

interface EditFormData {
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  fullDescription: string;
  images: string[];
  isRented: boolean;
}

export const EditLandLordPropertiesModal: React.FC<{
  property: PropertyResponse;
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: EditFormData) => void;
}> = ({ property, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<EditFormData>({
    propertyType: property.propertyType,
    monthlyPrice: property.monthlyPrice,
    leaseDuration: property.leaseDuration,
    location: property.location,
    amenities: property.amenities || [],
    fullDescription: property.fullDescription || "",
    images: property.images,
    isRented: property.isRented,
  });

  const handleInputChange = (
    field: keyof EditFormData,
    value: string | number | boolean | string[]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const availableAmenities = [
    "Pet Friendly",
    "Parking",
    "Utilities",
    "Wi-Fi",
    "Laundry",
    "Air Conditioning",
    "Furnished",
    "Storage",
    "Balcony",
    "Heating",
    "Dishwasher",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Edit Property</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(formData);
          }}
          className="p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Property Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type
              </label>
              <input
                type="text"
                value={formData.propertyType}
                onChange={(e) => handleInputChange("propertyType", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Monthly Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Price
              </label>
              <input
                type="number"
                value={formData.monthlyPrice}
                onChange={(e) =>
                  handleInputChange("monthlyPrice", Number(e.target.value))
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Lease Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lease Duration
              </label>
              <input
                type="text"
                value={formData.leaseDuration}
                onChange={(e) =>
                  handleInputChange("leaseDuration", e.target.value)
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Full Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.fullDescription}
              onChange={(e) =>
                handleInputChange("fullDescription", e.target.value)
              }
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="Enter description"
            />
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amenities
            </label>
            <div className="flex flex-wrap gap-3">
              {availableAmenities.map((amenity) => (
                <label key={amenity} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => {
                      const updated = formData.amenities.includes(amenity)
                        ? formData.amenities.filter((a) => a !== amenity)
                        : [...formData.amenities, amenity];
                      handleInputChange("amenities", updated);
                    }}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Is Rented */}
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isRented}
                onChange={(e) => handleInputChange("isRented", e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Property is Rented</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

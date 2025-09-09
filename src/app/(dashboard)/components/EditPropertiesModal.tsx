"use client"
import { useState } from "react";
import { X, ChevronDown } from 'lucide-react';

interface Landlord {
    _id: string;
    email: string;
    fullName: string;
    profilePicture: string;
}
interface Property {
    _id: string;
    listedBy: Landlord | null;
    images: string[];
    propertyType: string;
    monthlyPrice: number;
    startDate: string;
    leaseDuration: string;
    location: string;
    nearestIntersection: string;
    numberOfBedrooms: number;
    numberOfBathrooms: number;
    coupleFriendly: boolean;
    amenities: string[];
    description: string[];
    walkingDistanceTo: string[];
    isRented: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

interface EditFormData {
    propertyType: string;
    monthlyPrice: number;
    location: string;
    numberOfBedrooms: number;
    numberOfBathrooms: number;
    leaseDuration: string;
    coupleFriendly: boolean;
    isRented: boolean;
    startDate: string;
    description: string;
    amenities: string[];
    images: string[];
}
export const EditModal: React.FC<{
    property: Property;
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: EditFormData) => void;
}> = ({ property, isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState<EditFormData>({
        propertyType: property.propertyType,
        monthlyPrice: property.monthlyPrice,
        location: property.location,
        numberOfBedrooms: property.numberOfBedrooms,
        numberOfBathrooms: property.numberOfBathrooms,
        leaseDuration: property.leaseDuration,
        coupleFriendly: property.coupleFriendly,
        isRented: property.isRented,
        startDate: property.startDate ? property.startDate.split('T')[0] : '',
        description: property.description.join(', '),
        amenities: property.amenities,
        images: property.images
    });

    const handleInputChange = (field: keyof EditFormData, value: string | number | boolean | string[]) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

   const availableAmenities = [
        { title: "Pet Friendly", icon: '/icons/amenities/petfriendly.svg' },
        { title: "Parking", icon: '/icons/amenities/amenetiesparking.svg' },
        { title: "Utilities", icon: '/icons/amenities/amenetiesutilities.svg' },
        { title: "Wi-Fi", icon: '/icons/amenities/amenetieswifi.svg' },
        { title: "Gym", icon: 'icons/amenities/Gym.svg' },
        { title: "Air Conditioning", icon: '/icons/amenities/amenetiesac.svg' },
        { title: "Laundry", icon: '/icons/amenities/amenetieslaundry.svg' },
        { title: "Furnished", icon: '/icons/amenities/amenetiesfurnished.svg' },
        { title: "Storage", icon: '/icons/amenities/amenetiesstorage.svg' },
        { title: "Balcony", icon: '/icons/amenities/amenetiesbalconies.svg' },
        { title: "Heating", icon: '/icons/amenities/amenetiesheating.svg' },
        { title: "Dishwasher", icon: '/icons/amenities/amenetiesdishwasher.svg' },
    ];

    const leaseDurationOptions = Array.from({ length: 13 }, (_, i) =>
        i === 0
            ? { value: 'Month-To-Month / Flexible', label: 'Month-to-Month / Flexible' }
            : i === 1
                ? { value: '1 Months', label: '1 Month' }
                : { value: `${i} Months`, label: `${i} Months` }
    );

    const MultiSelectDropdown: React.FC<{
        options: { title: string; icon?: string }[];
        selectedValues: string[];
        onChange: (values: string[]) => void;
        placeholder: string;
    }> = ({ options, selectedValues, onChange, placeholder }) => {
        const [isOpen, setIsOpen] = useState(false);

        const toggleOption = (value: string) => {
            const newValues = selectedValues.includes(value)
                ? selectedValues.filter(v => v !== value)
                : [...selectedValues, value];
            onChange(newValues);
        };

        return (
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between"
                >
                    <span className={selectedValues.length === 0 ? "text-gray-500" : "text-gray-900"}>
                        {selectedValues.length === 0
                            ? placeholder
                            : `${selectedValues.length} selected`}
                    </span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {options.map((option) => (
                            <label
                                key={option.title}
                                className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedValues.includes(option.title)}
                                    onChange={() => toggleOption(option.title)}
                                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                {option.icon && (
                                    <img src={option.icon} alt={option.title} className="w-4 h-4 mr-2" />
                                )}
                                <span className="text-sm text-gray-900">{option.title}</span>
                            </label>
                        ))}
                    </div>
                )}

                {selectedValues.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                        {selectedValues.map((value) => (
                            <span
                                key={value}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                                {value}
                                <button
                                    type="button"
                                    onClick={() => toggleOption(value)}
                                    className="ml-1 text-blue-600 hover:text-blue-800"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        );
    };



    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Edit Property</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                </div>

                <form onSubmit={(e) => {
                    e.preventDefault(); // prevent page reload
                    onSave(formData);   // pass form data to parent
                }} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Property Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                            <select
                                value={formData.propertyType}
                                onChange={(e) => handleInputChange('propertyType', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option>Apartment / Condo</option>
                                <option>House / Townhouse</option>
                                <option>Private room in Apartment</option>
                                <option>Private room in House</option>
                                <option>Basement</option>
                                <option>Shared Room in Apartment</option>
                            </select>
                        </div>

                        {/* Monthly Price */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Price</label>
                            <input
                                type="number"
                                value={formData.monthlyPrice}
                                onChange={(e) => handleInputChange('monthlyPrice', Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => handleInputChange('location', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Lease Duration - Now Dropdown */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Lease Duration</label>
                            <select
                                value={formData.leaseDuration}
                                onChange={(e) => handleInputChange('leaseDuration', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                {leaseDurationOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Bedrooms */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Number of Bedrooms
                            </label>
                            <select
                                value={formData.numberOfBedrooms}
                                onChange={(e) => handleInputChange('numberOfBedrooms', Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">Select bedrooms</option>
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <option key={num} value={num}>
                                        {num} {num === 1 ? 'Bedroom' : 'Bedrooms'}
                                    </option>
                                ))}
                            </select>
                        </div>


                        {/* Bathrooms */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Number of Bathrooms
                            </label>
                            <select
                                value={formData.numberOfBathrooms}
                                onChange={(e) => handleInputChange('numberOfBathrooms', Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">Select bathrooms</option>
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <option key={num} value={num}>
                                        {num} {num === 1 ? 'Bathroom' : 'Bathrooms'}
                                    </option>
                                ))}
                            </select>
                        </div>


                        {/* Start Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => handleInputChange('startDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Checkboxes */}
                        <div className="space-y-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={formData.isRented}
                                    onChange={(e) => handleInputChange('isRented', e.target.checked)}
                                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <span className="text-sm font-medium text-gray-700">Property is Rented</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={formData.coupleFriendly}
                                    onChange={(e) => handleInputChange('coupleFriendly', e.target.checked)}
                                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <span className="text-sm font-medium text-gray-700">Couple Friendly</span>
                            </label>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            rows={4}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter description (comma-separated)"
                        />
                    </div>

                    {/* Amenities - Now Multi-Select Dropdown */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                        <MultiSelectDropdown
                            options={availableAmenities}
                            selectedValues={formData.amenities}
                            onChange={(values) => handleInputChange('amenities', values)}
                            placeholder="Select amenities"
                        />
                    </div>

                    <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 focus:ring-2 focus:ring-gray-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
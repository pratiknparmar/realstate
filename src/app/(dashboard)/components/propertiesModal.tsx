import React, { useState } from 'react';
import {  Building, X, MapPin, DollarSign, Calendar,Save, Cross } from 'lucide-react';

interface Listing {
  _id: string;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  description: string[];
  fullDescription?: string;
  isRented?: boolean;
  numberOfBedrooms?: number;
  numberOfBathrooms?: number;
  coupleFriendly?: boolean;
  startDate?: string;
  nearestIntersection?: string;
  walkingDistanceTo?: string[];
}

interface Landlord {
  _id: string;
  email: string;
  fullName: string;
  displayName?: string;
  profilePicture: string;
  phoneNumber?: string;
  wishlist: Listing[];
  listingsCreated: Listing[];
}

interface ComponentModalProps {
  landlord: Landlord;
  setOpenPropertiesModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const PropertiesModal = ({ landlord, setOpenPropertiesModal }: ComponentModalProps) => {
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Listing | null>(null);

  const handleCancelEdit = () => {
    setEditingProperty(null);
    setEditFormData(null);
  };

  const handleSaveEdit = () => {
    // Here you would typically make an API call to save the changes
    console.log('Saving property changes:', editFormData);
    
    // For demonstration, just exit edit mode
    setEditingProperty(null);
    setEditFormData(null);
    
    // You could also update the local state or trigger a refetch
    alert('Property saved successfully!');
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleInputChange = (field: keyof Listing, value: any) => {
    if (!editFormData) return;
    
    setEditFormData({
      ...editFormData,
      [field]: value
    });
  };

  const handleAmenitiesChange = (amenity: string) => {
    if (!editFormData) return;
    
    const currentAmenities = editFormData.amenities || [];
    const updatedAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter(a => a !== amenity)
      : [...currentAmenities, amenity];
    
    handleInputChange('amenities', updatedAmenities);
  };

  const availableAmenities = [
    'Wi-Fi', 'Parking', 'Pet Friendly', 'Utilities', 'Air Conditioning', 
    'Furnished', 'Laundry', 'Heating', 'Balcony', 'Storage', 'Dishwasher'
  ];

  const renderEditForm = (property: Listing) => {
    if (!editFormData || editingProperty !== property._id) return null;

    return (
      <div className="space-y-4">
        {/* Property Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
          <select
            value={editFormData.propertyType}
            onChange={(e) => handleInputChange('propertyType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Private room in Apartment">Private room in Apartment</option>
            <option value="Private room in House">Private room in House</option>
            <option value="Apartment / Condo">Apartment / Condo</option>
            <option value="House / Townhouse">House / Townhouse</option>
            <option value="Shared Room in Apartment">Shared Room in Apartment</option>
            <option value="Basement">Basement</option>
          </select>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            value={editFormData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Monthly Price and Lease Duration */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Price (₹)</label>
            <input
              type="number"
              value={editFormData.monthlyPrice}
              onChange={(e) => handleInputChange('monthlyPrice', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lease Duration</label>
            <select
              value={editFormData.leaseDuration}
              onChange={(e) => handleInputChange('leaseDuration', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Month-To-Month / Flexible">Month-To-Month / Flexible</option>
              <option value="1 Months">1 Months</option>
              <option value="2 Months">2 Months</option>
              <option value="3 Months">3 Months</option>
              <option value="6 Months">6 Months</option>
              <option value="12 Months">12 Months</option>
            </select>
          </div>
        </div>

        {/* Bedrooms and Bathrooms */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
            <input
              type="number"
              value={editFormData.numberOfBedrooms || 1}
              onChange={(e) => handleInputChange('numberOfBedrooms', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              max="10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
            <input
              type="number"
              value={editFormData.numberOfBathrooms || 1}
              onChange={(e) => handleInputChange('numberOfBathrooms', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              max="10"
            />
          </div>
        </div>

        {/* Couple Friendly */}
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={editFormData.coupleFriendly || false}
              onChange={(e) => handleInputChange('coupleFriendly', e.target.checked)}
              className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Couple Friendly</span>
          </label>
        </div>

        {/* Rental Status */}
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={editFormData.isRented || false}
              onChange={(e) => handleInputChange('isRented', e.target.checked)}
              className="rounded border-gray-300 text-green-600 shadow-sm focus:ring-green-500"
            />
            <span className="ml-2 text-sm text-gray-700">Mark as Rented</span>
          </label>
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
          <div className="grid grid-cols-3 gap-2">
            {availableAmenities.map((amenity) => (
              <label key={amenity} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(editFormData.amenities || []).includes(amenity)}
                  onChange={() => handleAmenitiesChange(amenity)}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500"
                />
                <span className="ml-2 text-xs text-gray-700">{amenity}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={editFormData.fullDescription || ''}
            onChange={(e) => handleInputChange('fullDescription', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter property description..."
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
          <button
            onClick={handleSaveEdit}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </button>
          <button
            onClick={handleCancelEdit}
            className="flex items-center px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            <Cross className="h-4 w-4 mr-2" />
            Cancel
          </button>
        </div>
      </div>
    );
  };

  const renderViewMode = (property: Listing) => {
    return (
      <>
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-1">
                {property.propertyType}
              </h4>
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="text-sm">{property.location}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {property.isRented && (
                <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  Rented
                </span>
              )}
              {!property.isRented && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                  Available
                </span>
              )}
            </div>
          </div>

          {/* Property Info Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center">
              <DollarSign className="h-4 w-4 text-green-600 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Monthly Price</p>
                <p className="font-semibold text-gray-900">₹{property.monthlyPrice.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 text-blue-600 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Lease Duration</p>
                <p className="font-semibold text-gray-900">{property.leaseDuration}</p>
              </div>
            </div>
          </div>

          {/* Additional Property Details */}
          {(property.numberOfBedrooms || property.numberOfBathrooms) && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              {property.numberOfBedrooms && (
                <div>
                  <p className="text-sm text-gray-600">Bedrooms</p>
                  <p className="font-semibold text-gray-900">{property.numberOfBedrooms}</p>
                </div>
              )}
              {property.numberOfBathrooms && (
                <div>
                  <p className="text-sm text-gray-600">Bathrooms</p>
                  <p className="font-semibold text-gray-900">{property.numberOfBathrooms}</p>
                </div>
              )}
            </div>
          )}

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Amenities:</p>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-md"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {((property.fullDescription && property.fullDescription.trim()) || 
            (property.description && property.description.length > 0)) && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-1">Description:</p>
              <p className="text-sm text-gray-600">
                {property.fullDescription || property.description?.join(', ') || ''}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          {/* <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
            <button className="flex items-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors">
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </button>
            <button
              onClick={() => handleEditClick(property)}
              className="flex items-center px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Property
            </button>
          </div> */}
        </div>
      </>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/10 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[80vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Properties by {landlord.fullName}
            </h3>
            <p className="text-gray-600 mt-1">
              {landlord.listingsCreated.length} property listings
            </p>
          </div>
          <button
            onClick={() => setOpenPropertiesModal(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto max-h-[calc(80vh-120px)] p-6">
          {landlord.listingsCreated.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No properties listed yet</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {landlord.listingsCreated.map((property) => (
                <div key={property._id} className="bg-gray-50 rounded-lg p-6">
                  <div className="flex gap-6">
                    {editingProperty === property._id ? (
                      <div className="flex-1">
                        {renderEditForm(property)}
                      </div>
                    ) : (
                      renderViewMode(property)
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertiesModal;
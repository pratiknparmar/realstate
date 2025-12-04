import React from 'react';
import { X, MapPin, Calendar, DollarSign, Home, Heart, Wifi, Car, PawPrint, Waves } from 'lucide-react';

// Types
interface Property {
  _id: string;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  fullDescription: string;
  id: string;
  listedBy?: string;
}

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  renterName: string;
}

interface RentedPropertiesModalProps extends BaseModalProps {
  properties: (Property | null)[];
}

interface WishlistedPropertiesModalProps extends BaseModalProps {
  properties: Property[];
}

// Utility function to get amenity icon
const getAmenityIcon = (amenity: string) => {
  const amenityLower = amenity.toLowerCase();
  if (amenityLower.includes('wifi') || amenityLower.includes('wi-fi')) return <Wifi className="h-4 w-4" />;
  if (amenityLower.includes('parking')) return <Car className="h-4 w-4" />;
  if (amenityLower.includes('pet')) return <PawPrint className="h-4 w-4" />;
  if (amenityLower.includes('pool') || amenityLower.includes('swimming')) return <Waves className="h-4 w-4" />;
  return <Home className="h-4 w-4" />;
};

// Property Card Component
const PropertyCard: React.FC<{ property: Property; type: 'rented' | 'wishlisted' }> = ({ property }) => {
  
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      {/* Property Image */}
      <div className="h-48 bg-gray-200 relative overflow-hidden">
        {property.images && property.images.length > 0 ? (
          <img
            src={property.images[0]}
            alt={property.propertyType}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Home className="h-12 w-12 text-gray-400" />
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-900 text-lg truncate flex-1">
            {property.propertyType}
          </h3>
          <div className="flex items-center text-green-600 font-bold ml-2">
            <DollarSign className="h-4 w-4" />
            {property.monthlyPrice.toLocaleString()}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-600 text-sm">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{property.location}</span>
          </div>
          <div className="flex items-center text-gray-600 text-sm">
            <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
            <span>{property.leaseDuration}</span>
          </div>
        </div>

        {/* Amenities */}
        {property.amenities && property.amenities.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Amenities</h4>
            <div className="flex flex-wrap gap-2">
              {property.amenities.slice(0, 4).map((amenity, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                >
                  {getAmenityIcon(amenity)}
                  <span>{amenity}</span>
                </div>
              ))}
              {property.amenities.length > 4 && (
                <div className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                  +{property.amenities.length - 4} more
                </div>
              )}
            </div>
          </div>
        )}

        {/* Description */}
        {property.fullDescription && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-1">Description</h4>
            <p className="text-sm text-gray-600 line-clamp-3">
              {property.fullDescription}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Rented Properties Modal
export const RentedPropertiesModal: React.FC<RentedPropertiesModalProps> = ({
  isOpen,
  onClose,
  renterName,
  properties
}) => {
  if (!isOpen) return null;

  const validProperties = properties.filter((property): property is Property => property !== null);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Home className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Interested Properties
              </h2>
              <p className="text-sm text-gray-600">
                {renterName} • {validProperties.length} {validProperties.length === 1 ? 'Property' : 'Properties'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {validProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {validProperties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  type="rented"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Rented Properties</h3>
              <p className="text-gray-600">This renter doesn&apos;t have any active rentals.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Wishlisted Properties Modal
export const WishlistedPropertiesModal: React.FC<WishlistedPropertiesModalProps> = ({
  isOpen,
  onClose,
  renterName,
  properties
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-pink-100 rounded-lg">
              <Heart className="h-6 w-6 text-pink-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Wishlisted Properties
              </h2>
              <p className="text-sm text-gray-600">
                {renterName} • {properties.length} {properties.length === 1 ? 'Property' : 'Properties'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  type="wishlisted"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Wishlisted Properties</h3>
              <p className="text-gray-600">This renter hasn&apos;t added any properties to their wishlist yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
// components/wishlistModal.tsx

import React from 'react';
import { Eye, Building, X, MapPin } from 'lucide-react';

// You can reuse the same interfaces from the LandlordManagement component
interface Listing {
  _id: string;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  fullDescription?: string;
  isRented?: boolean;
}

interface Landlord {
  _id: string;
  email: string;
  fullName: string;
  wishlist: Listing[];
  listingsCreated: Listing[];
}

interface ComponentModalProps {
  landlord: Landlord;
  onClose: () => void; // Using a more descriptive prop name 'onClose'
}

const WishlistModal = ({ landlord, onClose }: ComponentModalProps) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[80vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Wishlisted Properties by {landlord.fullName}
            </h3>
            <p className="text-gray-600 mt-1">
              {landlord.wishlist.length} properties in wishlist
            </p>
          </div>
          <button
            onClick={onClose} // Use the onClose prop here
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto max-h-[calc(80vh-120px)] p-6">
          {landlord.wishlist.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No properties in wishlist yet</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {/* MAPPING OVER 'wishlist' INSTEAD OF 'listingsCreated' */}
              {landlord.wishlist.map((property) => (
                <div key={property._id} className="bg-gray-50 rounded-lg p-6">
                  <div className="flex gap-6">
                    {/* Property Images */}
                    <div className="flex-shrink-0">
                      {property.images && property.images.length > 0 ? (
                        <div className="w-48 h-36 rounded-lg overflow-hidden bg-gray-200">
                          <img
                            src={property.images[0]}
                            alt={property.propertyType}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/icons/personaldetailplaceholder.svg';
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-48 h-36 rounded-lg bg-gray-200 flex items-center justify-center">
                          <Building className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      {property.images && property.images.length > 1 && (
                        <p className="text-xs text-gray-500 mt-2 text-center">
                          +{property.images.length - 1} more photos
                        </p>
                      )}
                    </div>

                    {/* Property Details */}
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
                         {/* Status tags */}
                       </div>
                       
                       {/* You can copy the rest of the property detail display from PropertiesModal here */}
                       {/* ... price, lease duration, amenities, etc. ... */}
                       <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-200">
                         <button className="flex items-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors">
                           <Eye className="h-4 w-4 mr-2" />
                           View Details
                         </button>
                       </div>
                    </div>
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

export default WishlistModal;
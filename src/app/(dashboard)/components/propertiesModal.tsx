import React from 'react'
import { Eye , Building, X , MapPin, DollarSign, Calendar, Edit } from 'lucide-react';

interface Listing {
  _id: string;
  id: string;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  leaseDuration: string;
  location: string;
  amenities: string[];
  fullDescription: string;
  isRented?: boolean;
}

interface Landlord {
  _id: string;
  id: string;
  email: string;
  fullName: string;
  displayName: string;
  profilePicture: string;
  phoneNumber?: string;
  wishlist: Listing[];
  listingsCreated: Listing[];
}

interface ComponentModalProps {
  landlord: Landlord;
  setOpenPropertiesModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const PropertiesModal = ({ landlord,setOpenPropertiesModal }: ComponentModalProps)=> {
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
                                            {property.fullDescription && property.fullDescription.trim() && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700 mb-1">Description:</p>
                                                    <p className="text-sm text-gray-600">{property.fullDescription}</p>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-200">
                                                <button className="flex items-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors">
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    View Details
                                                </button>
                                                <button className="flex items-center px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-md hover:bg-gray-100 transition-colors">
                                                    <Edit className="h-4 w-4 mr-2" />
                                                    Edit Property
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
    )
}

export default PropertiesModal
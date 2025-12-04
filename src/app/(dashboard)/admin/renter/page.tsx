'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Edit3, Heart, Home, User, Mail, Phone, Loader2 ,Trash2 } from 'lucide-react';
import api from '@/lib/axios';
import { RentedPropertiesModal } from '../../components/renterModals';
import { WishlistedPropertiesModal } from '../../components/renterModals';
import { EditRenterModal } from '../../components/EditRenterModal';

// Types based on API response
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

interface Renter {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  profilePicture: string;
  wishlist: string[];
  associatedProperties: (Property | null)[];
  wishlistedProperties: Property[];
  aboutYou: string;
}

interface RentersData {
  success: boolean;
  count: number;
  data: Renter[];
}

const RentersAdminPanel: React.FC = () => {
  const [rentersData, setRentersData] = useState<RentersData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  // Modal states
  const [selectedRenter, setSelectedRenter] = useState<Renter | null>(null);
  const [isRentedModalOpen, setIsRentedModalOpen] = useState(false);
  const [isWishlistedModalOpen, setIsWishlistedModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); // New edit modal state
  
  const itemsPerPage = 10;

  // Fetch renters data
  useEffect(() => {
    const fetchRenters = async () => {
      try {
        setLoading(true);
        const rentersRes = await api.get('/api/admin/renter-details');
        setRentersData(rentersRes.data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch renters data');
        console.error('Error fetching renters:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRenters();
  }, []);

  // Filter renters based on search term
  const filteredRenters = useMemo(() => {
    if (!rentersData?.data) return [];
    
    if (!searchTerm) return rentersData.data;
    
    return rentersData.data.filter((renter) =>
      renter.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      renter.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rentersData?.data, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredRenters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRenters = filteredRenters.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Count valid properties (excluding null values)
  const getValidPropertiesCount = (properties: (Property | null)[]): number => {
    return properties.filter(property => property !== null).length;
  };

  // Modal handlers
  const handleOpenRentedModal = (renter: Renter) => {
    setSelectedRenter(renter);
    setIsRentedModalOpen(true);
  };

  const handleOpenWishlistedModal = (renter: Renter) => {
    setSelectedRenter(renter);
    setIsWishlistedModalOpen(true);
  };

  const handleOpenEditModal = (renter: Renter) => {
    setSelectedRenter(renter);
    setIsEditModalOpen(true);
  };

  const handleCloseModals = () => {
    setSelectedRenter(null);
    setIsRentedModalOpen(false);
    setIsWishlistedModalOpen(false);
    setIsEditModalOpen(false);
  };

  // Handle renter update
  const handleRenterUpdate = async (updatedRenter: Renter) => {
    try {
      // Make API call to update renter
      const response = await api.put(`/api/admin/renter-details/${updatedRenter._id}`, {
        fullName: updatedRenter.fullName,
        email: updatedRenter.email,
        phoneNumber: updatedRenter.phoneNumber,
        aboutYou: updatedRenter.aboutYou
      });

      console.log(response)

      // Update local state
      setRentersData(prevData => {
        if (!prevData) return prevData;
        
        return {
          ...prevData,
          data: prevData.data.map(renter => 
            renter._id === updatedRenter._id ? updatedRenter : renter
          )
        };
      });

      console.log('Renter updated successfully');
    } catch (error) {
      console.error('Error updating renter:', error);
      // You might want to show an error toast or message here
      throw error; // Re-throw so the modal can handle the error
    }
  };

  // Inside RentersAdminPanel component

const handleDeleteRenter = async (renterId: string) => {
  if (!confirm('Are you sure you want to delete this renter? This action cannot be undone.')) {
    return;
  }

  try {
    await api.delete(`/api/admin/renter-details/${renterId}`);
    
    // Remove renter from local state
    setRentersData(prevData => {
      if (!prevData) return prevData;
      return {
        ...prevData,
        data: prevData.data.filter(renter => renter._id !== renterId)
      };
    });

    console.log('Renter deleted successfully');
  } catch (error) {
    console.error('Error deleting renter:', error);
    alert('Failed to delete renter. Please try again.');
  }
};


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading renters data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 mb-2">Error loading data</div>
          <div className="text-gray-600">{error}</div>
        </div>
      </div>
    );
  }

  if (!rentersData?.data?.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-gray-600">No renters data available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Renters Management</h1>
          <p className="text-gray-600">Manage and view all registered renters</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by renter name or email..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Renters Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Renter
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    About
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Interested Properties
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Wishlisted Properties
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentRenters.map((renter) => (
                  <tr key={renter._id} className="hover:bg-gray-50 transition-colors">
                    {/* Renter Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                            {renter.profilePicture && !renter.profilePicture.includes('placeholder') ? (
                              <img
                                src={renter.profilePicture}
                                alt={renter.fullName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <User className="h-6 w-6 text-blue-600" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {renter.fullName}
                          </div>
                          <div className="flex items-center text-sm text-gray-500 mt-1">
                            <Mail className="h-4 w-4 mr-1" />
                            {renter.email}
                          </div>
                          {renter.phoneNumber && (
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <Phone className="h-4 w-4 mr-1" />
                              {renter.phoneNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* About */}
                    <td className="px-6 py-4 max-w-xs">
                      <div className="text-sm text-gray-900">
                        {renter.aboutYou ? (
                          <div className="line-clamp-3" title={renter.aboutYou}>
                            {renter.aboutYou}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No description provided</span>
                        )}
                      </div>
                    </td>

                    {/* Rented Properties */}
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleOpenRentedModal(renter)}
                        className="flex items-center space-x-2 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                      >
                        <Home className="h-4 w-4 text-blue-600" />
                        <span className="text-blue-600 font-medium">
                          {getValidPropertiesCount(renter.associatedProperties)} Properties
                        </span>
                      </button>
                    </td>

                    {/* Wishlisted Properties */}
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleOpenWishlistedModal(renter)}
                        className="flex items-center space-x-2 hover:bg-pink-50 px-3 py-2 rounded-lg transition-colors"
                      >
                        <Heart className="h-4 w-4 text-pink-600" />
                        <span className="text-pink-600 font-medium">
                          {renter.wishlistedProperties.length} Properties
                        </span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                          onClick={() => handleDeleteRenter(renter._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenEditModal(renter)}
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Edit Renter"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredRenters.length)} of {filteredRenters.length} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 text-sm rounded ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedRenter && (
        <>
          <RentedPropertiesModal
            isOpen={isRentedModalOpen}
            onClose={handleCloseModals}
            renterName={selectedRenter.fullName}
            properties={selectedRenter.associatedProperties}
          />
          <WishlistedPropertiesModal
            isOpen={isWishlistedModalOpen}
            onClose={handleCloseModals}
            renterName={selectedRenter.fullName}
            properties={selectedRenter.wishlistedProperties}
          />
          <EditRenterModal
            isOpen={isEditModalOpen}
            onClose={handleCloseModals}
            renter={selectedRenter}
            onUpdate={handleRenterUpdate}
          />
        </>
      )}
    </div>
  );
};

export default RentersAdminPanel;
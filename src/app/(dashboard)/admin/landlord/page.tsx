'use client';

import React, { useState, useEffect } from 'react';
import PropertiesModal from '../../components/propertiesModal';
import WishlistModal from '../../components/wishlistModal';
import api from '@/lib/axios';
import { Search, Edit, Trash2, Phone, Mail, Heart, Building, ChevronLeft, ChevronRight } from 'lucide-react';

// Types based on your API structure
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

const LandlordManagement: React.FC = () => {
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [filteredLandlords, setFilteredLandlords] = useState<Landlord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLandlord, setSelectedLandlord] = useState<Landlord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [viewingPropertiesOf, setViewingPropertiesOf] = useState<Landlord | null>(null);
  const [viewingWishlistOf, setViewingWishlistOf] = useState<Landlord | null>(null);
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
  });

  const itemsPerPage = 10;

  // Simulate API call
  useEffect(() => {

    const fetchLandlords = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/admin/landlord-details')
        setLandlords(response.data.landlords || [])
      } catch (error) {
        console.error('Failed to fetch listings:', error)
      } finally {
        setTimeout(() => {
          setLoading(false)
        }, 500);
      }
    }

    fetchLandlords();
  }, []);

  // Search functionality
  useEffect(() => {
    const filtered = landlords.filter(landlord =>
      landlord.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      landlord.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredLandlords(filtered);
    setCurrentPage(1);
  }, [searchTerm, landlords]);

  // Pagination
  const totalPages = Math.ceil(filteredLandlords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLandlords = filteredLandlords.slice(startIndex, endIndex);

  const handleEdit = (landlord: Landlord) => {
    setSelectedLandlord(landlord);
    setEditFormData({
      fullName: landlord.fullName,
      email: landlord.email,
      phoneNumber: landlord.phoneNumber || ''
    });
    setIsEditModalOpen(true);
  };



  const handleSaveEdit = async () => {
    if (!selectedLandlord) return;

    try {
      const payload = {
  fullName: editFormData.fullName,
  email: editFormData.email,
  phoneNumber: editFormData.phoneNumber,
};


      const response = await api.put(
        `/api/admin/landlord-details/${selectedLandlord._id}`,
        payload
      );

      const data = response.data;

      if (data.success) {
        alert('Landlord updated successfully!');
        setIsEditModalOpen(false);

        // Update local state for UI
        setLandlords(prev =>
          prev.map(l =>
            l._id === selectedLandlord._id ? { ...l, fullName: payload.fullName } : l
          )
        );
      } else {
        alert(data.message || 'Failed to update landlord');
      }
    } 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    catch (error: any) {
      console.error('Error updating landlord:', error);
      alert(error.response?.data?.message || 'Something went wrong');
    }
  };




  const handleDelete = async (landlordId: string) => {
    if (confirm('Are you sure you want to delete this landlord?')) {
      try {
        const response = await api.delete(`/api/admin/landlord-details/${landlordId}`);
        if (response.data.success) {
          alert('Landlord deleted successfully!');
          setLandlords(prev => prev.filter(l => l._id !== landlordId));
        } else {
          alert(response.data.message || 'Failed to delete landlord');
        }
      } 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      catch (error: any) {
        console.error('Error deleting landlord:', error);
        alert(error.response?.data?.message || 'Something went wrong');
      }
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <h1 className="text-3xl font-bold text-gray-900">Landlords Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage all landlords and their listed properties.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Table Header */}
          <div className="bg-gray-50 px-6 py-4">
            <div className="grid grid-cols-12 gap-4 font-medium text-gray-600 text-sm">
              <div className="col-span-3">LANDLORD</div>
              <div className="col-span-3">CONTACT</div>
              <div className="col-span-2">LISTED PROPERTIES</div>
              <div className="col-span-2">WISHLISTED PROPERTIES</div>
              <div className="col-span-2">ACTIONS</div>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {currentLandlords.map((landlord) => (
              <div key={landlord._id} className="px-6 py-4 hover:bg-gray-50">
                <div className="grid grid-cols-12 gap-4 items-center">
                  {/* Landlord Info */}
                  <div className="col-span-3">
                    <div className="flex items-center">
                      <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                        {landlord.profilePicture && landlord.profilePicture !== '/icons/personaldetailplaceholder.svg' ? (
                          <img src={landlord.profilePicture} alt={landlord.fullName} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-gray-500 font-medium text-lg">
                            {landlord.fullName.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{landlord.fullName}</div>
                        <div className="text-sm text-gray-500">Joined: {new Date().toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="h-4 w-4 mr-2" />
                        {landlord.email}
                      </div>
                      {landlord.phoneNumber && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-4 w-4 mr-2" />
                          {landlord.phoneNumber}
                        </div>
                      )}
                    </div>
                  </div>

                  {viewingPropertiesOf && (
                    <PropertiesModal
                      landlord={viewingPropertiesOf}
                      setOpenPropertiesModal={() => setViewingPropertiesOf(null)}
                    />
                  )}

                  {/* Listed Properties */}
                  <div className="col-span-2">
                    <div className="flex items-center">
                      <Building className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="text-blue-600 font-medium cursor-pointer"
                        onClick={() => setViewingPropertiesOf(landlord)}
                      >
                        {landlord.listingsCreated.length} Properties
                      </span>
                    </div>
                  </div>

                  {viewingWishlistOf && (
                    <WishlistModal
                      landlord={viewingWishlistOf}
                      onClose={() => setViewingWishlistOf(null)}
                    />
                  )}

                  {/* Wishlisted Properties */}
                  <div className="col-span-2">
                    <div className="flex items-center">
                      <Heart className="h-5 w-5 text-red-500 mr-2" />
                      <span className="text-red-600 font-medium cursor-pointer"
                        onClick={() => setViewingWishlistOf(landlord)}
                      >
                        {landlord.wishlist.length} Properties
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="col-span-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(landlord)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {/* <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                        <Eye className="h-4 w-4" />
                      </button> */}
                      <button
                        onClick={() => handleDelete(landlord._id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="bg-white px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredLandlords.length)} of {filteredLandlords.length} results
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </button>

                <div className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && selectedLandlord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Landlord Details</h3>

            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editFormData.fullName}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, fullName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={editFormData.phoneNumber}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, phoneNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default LandlordManagement;
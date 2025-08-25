"use client"
import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { Edit2, X, Trash2, Eye, MapPin, Calendar, DollarSign, Home, Users, Search, Filter, RefreshCw, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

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

type FilterStatus = 'all' | 'available' | 'rented';

const availableAmenities = [
  { title: "Pet Friendly", icon: '/icons/petfriendly.svg' },
  { title: "Parking", icon: '/icons/amenetiesparking.svg' },
  { title: "Utilities", icon: '/icons/amenetiesutilities.svg' },
  { title: "Wi-Fi", icon: '/icons/amenetieswifi.svg' },
  { title: "Laundry", icon: '/icons/amenetieslaundry.svg' },
  { title: "Air Conditioning", icon: '/icons/amenetiesac.svg' },
  { title: "Furnished", icon: '/icons/amenetiesfurnished.svg' },
  { title: "Storage", icon: '/icons/amenetiesstorage.svg' },
  { title: "Balcony", icon: '/icons/amenetiesbalconies.svg' },
  { title: "Heating", icon: '/icons/amenetiesheating.svg' },
  { title: "Dishwasher", icon: '/icons/amenetiesdishwasher.svg' },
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

const ImageCarousel: React.FC<{ images: string[]; propertyId: string }> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [translateX, setTranslateX] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="h-32 w-48 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
        <Home className="h-8 w-8 text-gray-400" />
      </div>
    );
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    setTranslateX(deltaX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (Math.abs(translateX) > 50) {
      if (translateX > 0) {
        prevImage();
      } else {
        nextImage();
      }
    }

    setTranslateX(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const deltaX = e.touches[0].clientX - startX;
    setTranslateX(deltaX);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (Math.abs(translateX) > 50) {
      if (translateX > 0) {
        prevImage();
      } else {
        nextImage();
      }
    }

    setTranslateX(0);
  };

  return (
    <div className="relative h-32 w-48 flex-shrink-0 group">
      <div
        className="h-full w-full overflow-hidden rounded-lg cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={images[currentIndex]}
          alt={`Property ${currentIndex + 1}`}
          className="h-full w-full object-cover transition-transform duration-200"
          style={{
            transform: `translateX(${translateX}px)`,
            userSelect: 'none',
            pointerEvents: isDragging ? 'none' : 'auto'
          }}
          draggable={false}
        />
      </div>

      {images.length > 1 && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-1 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 w-2 rounded-full transition-all ${index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                  }`}
              />
            ))}
          </div>
        </>
      )}

      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
        {currentIndex + 1}/{images.length}
      </div>
    </div>
  );
};

const EditModal: React.FC<{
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Bedrooms</label>
              <input
                type="number"
                value={formData.numberOfBedrooms}
                onChange={(e) => handleInputChange('numberOfBedrooms', Number(e.target.value))}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Bathrooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Bathrooms</label>
              <input
                type="number"
                value={formData.numberOfBathrooms}
                onChange={(e) => handleInputChange('numberOfBathrooms', Number(e.target.value))}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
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

const PropertyManagement: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 10;

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/admin/property-details');
      setProperties(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch properties. Please try again.');
      console.error('Error fetching properties:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (property: Property): void => {
    setEditingProperty(property);
  };

  const handleSave = async (formData: EditFormData): Promise<void> => {
    
    if (!editingProperty) return;

    console.log('Updating property ID:', editingProperty._id);

    try {
      // Convert formData to match API expectations
      const apiFormData = {
        ...formData,
        description: formData.description.split(', ').filter(d => d.trim()),
        amenities: formData.amenities // Already an array now
      };

      await api.put(`/api/admin/property-details/${editingProperty._id}`, apiFormData);

      setProperties(prev => prev.map(prop =>
        prop._id === editingProperty._id
          ? {
            ...prop,
            ...apiFormData
          }
          : prop
      ));

      setEditingProperty(null);
    } catch (err) {
      console.log(err)
      setError('Failed to update property. Please try again.');
    }
  };

  const handleDelete = async (propertyId: string): Promise<void> => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await api.delete(`/api/admin/properties/${propertyId}`);
        setProperties(prev => prev.filter(prop => prop._id !== propertyId));
      } catch (err) {
        console.log(err)
        setError('Failed to delete property. Please try again.');
      }
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Filter properties based on search and status
  const filteredProperties: Property[] = properties.filter(property => {
    const matchesSearch =
      property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.propertyType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (property.listedBy?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'rented' && property.isRented) ||
      (filterStatus === 'available' && !property.isRented);

    return matchesSearch && matchesFilter;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProperties = filteredProperties.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="animate-spin h-8 w-8 text-blue-600" />
            <span className="ml-2 text-gray-600">Loading properties...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Property Management</h1>
            <button
              onClick={fetchProperties}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by location, property type, or landlord..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Properties</option>
                <option value="available">Available</option>
                <option value="rented">Rented</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Showing {paginatedProperties.length} of {filteredProperties.length} properties
          </div>
        </div>

        {/* Properties Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Images</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Landlord</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedProperties.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <Home className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      No properties found
                    </td>
                  </tr>
                ) : (
                  paginatedProperties.map((property) => (
                    <tr key={property._id} className="hover:bg-gray-50">
                      {/* Images */}
                      <td className="px-6 py-4">
                        <ImageCarousel images={property.images} propertyId={property._id} />
                      </td>

                      {/* Location */}
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-sm text-gray-900 flex items-center font-medium">
                            <MapPin className="h-3 w-3 mr-1" />
                            {property.location}
                          </p>
                          {property.nearestIntersection && (
                            <p className="text-xs text-gray-400 mt-1">
                              Near: {property.nearestIntersection}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Landlord */}
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">
                            {property.listedBy?.fullName || 'N/A'}
                          </p>
                          <p className="text-gray-500 text-xs">{property.listedBy?.email || 'N/A'}</p>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm">
                          <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                          <span className="font-medium">{formatPrice(property.monthlyPrice)}</span>
                          <span className="text-gray-500 ml-1 text-xs">/month</span>
                        </div>
                      </td>

                      {/* Details */}
                      <td className="px-6 py-4">
                        <div className="text-sm space-y-2">
                          <div className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded inline-block">
                            {property.propertyType}
                          </div>
                          <div className="flex items-center">
                            <Home className="h-3 w-3 text-gray-400 mr-1" />
                            <span className="text-xs">{property.numberOfBedrooms} bed, {property.numberOfBathrooms} bath</span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 text-gray-400 mr-1" />
                            <span className="text-xs">{property.leaseDuration}</span>
                          </div>
                          <div className="text-gray-500 text-xs">
                            Start: {formatDate(property.startDate)}
                          </div>
                          {property.amenities.length > 0 && (
                            <div className="text-xs text-blue-600">
                              {property.amenities.slice(0, 2).join(', ')}
                              {property.amenities.length > 2 && ` +${property.amenities.length - 2} more`}
                            </div>
                          )}
                          {property.description.length > 0 && (
                            <div className="text-xs text-gray-500 italic">
                              {property.description[0]}
                              {property.description.length > 1 && '...'}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${property.isRented
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                            }`}>
                            {property.isRented ? 'Rented' : 'Available'}
                          </span>
                          {property.coupleFriendly && (
                            <div className="flex items-center">
                              <Users className="h-3 w-3 text-blue-500 mr-1" />
                              <span className="text-xs text-blue-600">Couple Friendly</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(property)}
                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(property._id)}
                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          {property.images.length > 0 && (
                            <button
                              onClick={() => window.open(property.images[0], '_blank')}
                              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
                              title="View Image"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredProperties.length)} of {filteredProperties.length} results
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Edit Modal */}
        {editingProperty && (
          <EditModal
            property={editingProperty}
            isOpen={true}
            onClose={() => setEditingProperty(null)}
            onSave={handleSave}
          />
        )}
      </div>
    </div>
  );
};

export default PropertyManagement;
"use client";
import React, { useState, useEffect, useMemo } from "react";
import { EditModal } from "../../components/EditPropertiesModal";
import api from "@/lib/axios";
import {
  Edit2,
  Trash2,
  Calendar,
  DollarSign,
  Home,
  Users,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Archive,
} from "lucide-react";

// ... (Interface Landlord remains the same)
interface Landlord {
  _id: string;
  email: string;
  fullName: string;
  profilePicture: string;
}

// ... (Interface Property remains the same)
interface Property {
  _id: string;
  listedBy: Landlord | null;
  images: string[];
  propertyType: string;
  monthlyPrice: number;
  startDate: string;
  leaseDuration: string;
  location: string;
  streetName: string;
  nearestIntersection: string;
  numberOfBedrooms: number;
  numberOfBathrooms: number;
  hidden: boolean; // This field is used for archiving
  coupleFriendly: boolean;
  amenities: string[];
  description: string[];
  walkingDistanceTo: string[];
  isRented: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// ... (Interface EditFormData remains the same)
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

type FilterStatus = "all" | "available" | "rented";

// ... (Component ImageCarousel remains the same)
const ImageCarousel: React.FC<{ images: string[]; propertyId: string }> = ({
  images,
}) => {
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
            userSelect: "none",
            pointerEvents: isDragging ? "none" : "auto",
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
                className={`h-2 w-2 rounded-full transition-all ${
                  index === currentIndex ? "bg-white" : "bg-white bg-opacity-50"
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

const PropertyManagement: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  // --- NEW STATE for Archive Toggle ---
  const [showArchived, setShowArchived] = useState<boolean>(false);

  const itemsPerPage = 10;

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/api/admin/property-details");
      setProperties(response.data.data || []);
    } catch (err) {
      setError("Failed to fetch properties. Please try again.");
      console.error("Error fetching properties:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (property: Property): void => {
    setEditingProperty(property);
  };

  const handleSave = async (formData: EditFormData): Promise<void> => {
    if (!editingProperty) return;

    console.log("Updating property ID:", editingProperty._id);

    try {
      // Convert formData to match API expectations
      const apiFormData = {
        ...formData,
        description: formData.description.split(", ").filter((d) => d.trim()),
        amenities: formData.amenities, // Already an array now
      };

      await api.put(
        `/api/admin/property-details/${editingProperty._id}`,
        apiFormData
      );

      setProperties((prev) =>
        prev.map((prop) =>
          prop._id === editingProperty._id
            ? {
                ...prop,
                ...apiFormData,
              }
            : prop
        )
      );

      setEditingProperty(null);
    } catch (err) {
      console.log(err);
      setError("Failed to update property. Please try again.");
    }
  };

  const handleDelete = async (propertyId: string): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      try {
        await api.delete(`/api/rentals/${propertyId}`);
        setProperties((prev) => prev.filter((prop) => prop._id !== propertyId));
      } catch (err) {
        console.log(err);
        setError("Failed to delete property. Please try again.");
      }
    }
  };

  const handleToggleArchive = async (property: Property) => {

    console.log(property)
    const newHiddenState = !property.hidden;
    const originalProperties = properties;

    // Optimistic UI update
    setProperties((prev) =>
      prev.map((p) =>
        p._id === property._id ? { ...p, hidden: newHiddenState } : p
      )
    );

    try {
      await api.put(`/api/admin/property-details/${property._id}`, {
        hidden: newHiddenState,
      });
    } catch (err) {
      console.error("Failed to update archive status:", err);
      setError("Failed to update archive status. Reverting changes.");
      // Rollback on failure
      setProperties(originalProperties);
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  // --- UPDATED Filtering Logic ---

  // 1. Separate properties into active and archived
  const { activeProperties, archivedProperties } = useMemo(() => {
    const active: Property[] = [];
    const archived: Property[] = [];
    properties.forEach((p) => {
      if (p.hidden) {
        archived.push(p);
      } else {
        active.push(p);
      }
    });
    return { activeProperties: active, archivedProperties: archived };
  }, [properties]);

  // 2. Determine which list to use based on the toggle
  const sourceProperties = showArchived ? archivedProperties : activeProperties;

  // 3. Apply search and status filters to the source list
  const filteredProperties: Property[] = sourceProperties.filter((property) => {
    const matchesSearch =
      property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.propertyType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (property.listedBy?.fullName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "rented" && property.isRented) ||
      (filterStatus === "available" && !property.isRented);

    return matchesSearch && matchesFilter;
  });

  // Reset page to 1 if filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, showArchived]);

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProperties = filteredProperties.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  if (loading) {
    // ... (Loading spinner remains the same)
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
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
            {/* --- UPDATED Title --- */}
            <h1 className="text-2xl font-bold text-gray-900">
              {showArchived ? "Archived Properties" : "Property Management"}
            </h1>
            <div className="flex items-center gap-4">
              {/* --- NEW Archive Toggle Switch --- */}
              <label
                htmlFor="archiveToggle"
                className="flex items-center cursor-pointer"
              >
                <span className="mr-3 text-sm font-medium text-gray-700">
                  Show Archived
                </span>
                <div className="relative">
                  <input
                    type="checkbox"
                    id="archiveToggle"
                    className="sr-only"
                    checked={showArchived}
                    onChange={() => setShowArchived(!showArchived)}
                  />
                  <div className={` block w-12 h-6 rounded-full ${showArchived ? "transform bg-blue-600" : " bg-gray-200"}`}></div>
                  <div
                    className={`dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      showArchived ? "transform translate-x-6 bg-blue-600" : ""
                    }`}
                  ></div>
                </div>
              </label>

              <button
                onClick={fetchProperties}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
            </div>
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
                onChange={(e) =>
                  setFilterStatus(e.target.value as FilterStatus)
                }
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Properties</option>
                <option value="available">Available</option>
                <option value="rented">Rented</option>
              </select>
            </div>
          </div>

          {/* --- UPDATED Count Text --- */}
          <div className="mt-4 text-sm text-gray-600">
            Total {showArchived ? "archived" : "active"} properties:{" "}
            {sourceProperties.length}
            <br />
            Showing {paginatedProperties.length} of {filteredProperties.length}{" "}
            matching properties
          </div>
        </div>

        {/* Properties Table */}
        {/* The overflow-x-auto div was already here and correct */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Images
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Landlord
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedProperties.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      <Home className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      No properties found
                    </td>
                  </tr>
                ) : (
                  paginatedProperties.map((property) => (
                    <tr key={property._id} className="hover:bg-gray-50">
                      {/* Images */}
                      <td className="px-6 py-4">
                        <ImageCarousel
                          images={property.images}
                          propertyId={property._id}
                        />
                      </td>

                      {/* Location */}
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-sm text-gray-900 flex items-center font-medium">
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
                            {property.listedBy?.fullName || "N/A"}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {property.listedBy?.email || "N/A"}
                          </p>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm">
                          <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                          <span className="font-medium">
                            {property.monthlyPrice}
                          </span>
                          <span className="text-gray-500 ml-1 text-xs">
                            /month
                          </span>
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
                            <span className="text-xs">
                              {property.numberOfBedrooms} bed,{" "}
                              {property.numberOfBathrooms} bath
                            </span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 text-gray-400 mr-1" />
                            <span className="text-xs">
                              {property.leaseDuration}
                            </span>
                          </div>
                          <div className="text-gray-500 text-xs">
                            Start: {formatDate(property.startDate)}
                          </div>
                          {property.amenities.length > 0 && (
                            <div className="text-xs text-blue-600">
                              {property.amenities.slice(0, 2).join(", ")}
                              {property.amenities.length > 2 &&
                                ` +${property.amenities.length - 2} more`}
                            </div>
                          )}
                          {property.description.length > 0 && (
                            <div className="text-xs text-gray-500 italic">
                              {property.description[0]}
                              {property.description.length > 1 && "..."}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              property.isRented
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {property.isRented ? "Rented" : "Available"}
                          </span>
                          {property.coupleFriendly && (
                            <div className="flex items-center">
                              <Users className="h-3 w-3 text-blue-500 mr-1" />
                              <span className="text-xs text-blue-600">
                                Couple Friendly
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* --- UPDATED Actions --- */}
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
                          {/* --- NEW Archive/Unarchive Button --- */}
                          <button
                            onClick={() => handleToggleArchive(property)}
                            className={`p-2 rounded-lg transition-colors ${
                              property.hidden
                                ? "text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                            }`}
                            title={property.hidden ? "Unarchive" : "Archive"}
                          >
                            {property.hidden ? (
                              <Archive className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Archive className="h-4 w-4" />
                            )}
                          </button>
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
                  Showing {startIndex + 1} to{" "}
                  {Math.min(
                    startIndex + itemsPerPage,
                    filteredProperties.length
                  )}{" "}
                  of {filteredProperties.length} results
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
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

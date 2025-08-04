"use client"
import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Edit2, 
  Save, 
  X, 
  MapPin, 
  Home, 
  Bath, 
  Bed, 
  DollarSign,
  User,
  Heart,
  Building
} from 'lucide-react';

interface Property {
  id: number;
  rentPrice: number;
  owner: string;
  type: 'Apartment' | 'House' | 'Studio' | 'Condo';
  status: 'available' | 'rented';
  renter: string | null;
  location: string;
  bedrooms: number;
  bathrooms: number;
  nearestIntersection: string;
  coupleFriendly: boolean;
}

type FilterStatus = 'all' | 'available' | 'rented';

export default function PropertiesAdminPage() {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [editingProperty, setEditingProperty] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Property>>({});

  // Sample properties data
  const [properties, setProperties] = useState<Property[]>([
    {
      id: 1,
      rentPrice: 2500,
      owner: 'John Smith',
      type: 'Apartment',
      status: 'rented',
      renter: 'Alice Johnson',
      location: '123 Main St, Downtown',
      bedrooms: 2,
      bathrooms: 1,
      nearestIntersection: 'Main St & Oak Ave',
      coupleFriendly: true
    },
    {
      id: 2,
      rentPrice: 3200,
      owner: 'Sarah Wilson',
      type: 'House',
      status: 'available',
      renter: null,
      location: '456 Elm Street, Westside',
      bedrooms: 3,
      bathrooms: 2,
      nearestIntersection: 'Elm St & Pine Rd',
      coupleFriendly: true
    },
    {
      id: 3,
      rentPrice: 1800,
      owner: 'Mike Davis',
      type: 'Studio',
      status: 'rented',
      renter: 'Bob Chen',
      location: '789 Broadway, Midtown',
      bedrooms: 1,
      bathrooms: 1,
      nearestIntersection: 'Broadway & 5th Ave',
      coupleFriendly: false
    },
    {
      id: 4,
      rentPrice: 4500,
      owner: 'Lisa Brown',
      type: 'Condo',
      status: 'available',
      renter: null,
      location: '321 Park Ave, Uptown',
      bedrooms: 4,
      bathrooms: 3,
      nearestIntersection: 'Park Ave & Central St',
      coupleFriendly: true
    },
    {
      id: 5,
      rentPrice: 2800,
      owner: 'David Jones',
      type: 'Apartment',
      status: 'rented',
      renter: 'Emma Wilson',
      location: '555 Oak Street, Eastside',
      bedrooms: 2,
      bathrooms: 2,
      nearestIntersection: 'Oak St & Maple Ave',
      coupleFriendly: true
    }
  ]);

  // Filter properties based on search and status
  const filteredProperties: Property[] = properties.filter((property: Property) => {
    const matchesSearch: boolean = property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus: boolean = filterStatus === 'all' || property.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleEdit = (property: Property): void => {
    setEditingProperty(property.id);
    setEditForm({ ...property });
  };

  const handleSave = (): void => {
    if (editingProperty && editForm) {
      setProperties(properties.map((p: Property) => 
        p.id === editingProperty ? { ...p, ...editForm } as Property : p
      ));
      setEditingProperty(null);
      setEditForm({});
    }
  };

  const handleCancel = (): void => {
    setEditingProperty(null);
    setEditForm({});
  };

  const handleInputChange = (field: keyof Property, value: string | number | boolean | null): void => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setFilterStatus(e.target.value as FilterStatus);
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    handleInputChange('type', e.target.value as Property['type']);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const newStatus = e.target.value as Property['status'];
    handleInputChange('status', newStatus);
    // Clear renter if status is changed to available
    if (newStatus === 'available') {
      handleInputChange('renter', null);
    }
  };

  const handleNumberChange = (field: 'rentPrice' | 'bedrooms' | 'bathrooms', e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = parseInt(e.target.value) || 0;
    handleInputChange(field, value);
  };

  const handleTextChange = (field: 'owner' | 'location' | 'nearestIntersection' | 'renter', e: React.ChangeEvent<HTMLInputElement>): void => {
    handleInputChange(field, e.target.value);
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    handleInputChange('coupleFriendly', e.target.checked);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Properties Management</h1>
        <p className="text-gray-600">Manage all rental properties in your system</p>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by location, owner, or property type..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="text-gray-400 w-5 h-5" />
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filterStatus}
              onChange={handleFilterChange}
            >
              <option value="all">All Properties</option>
              <option value="available">Available</option>
              <option value="rented">Rented</option>
            </select>
          </div>
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Property Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Owner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rent Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Renter
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rooms
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Features
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProperties.map((property: Property) => (
                <tr key={property.id} className="hover:bg-gray-50">
                  {editingProperty === property.id ? (
                    /* Edit Row */
                    <>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <select
                            value={editForm.type || ''}
                            onChange={handleTypeChange}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="Apartment">Apartment</option>
                            <option value="House">House</option>
                            <option value="Studio">Studio</option>
                            <option value="Condo">Condo</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.owner || ''}
                          onChange={(e) => handleTextChange('owner', e)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input
                            type="number"
                            value={editForm.rentPrice || 0}
                            onChange={(e) => handleNumberChange('rentPrice', e)}
                            className="w-full pl-8 pr-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editForm.status || ''}
                          onChange={handleStatusChange}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="available">Available</option>
                          <option value="rented">Rented</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.renter || ''}
                          onChange={(e) => handleTextChange('renter', e)}
                          placeholder={editForm.status === 'available' ? 'N/A' : 'Renter name'}
                          disabled={editForm.status === 'available'}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editForm.location || ''}
                            onChange={(e) => handleTextChange('location', e)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            placeholder="Full address"
                          />
                          <input
                            type="text"
                            value={editForm.nearestIntersection || ''}
                            onChange={(e) => handleTextChange('nearestIntersection', e)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            placeholder="Nearest intersection"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Bed className="w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              value={editForm.bedrooms || 0}
                              onChange={(e) => handleNumberChange('bedrooms', e)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Bath className="w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              value={editForm.bathrooms || 0}
                              onChange={(e) => handleNumberChange('bathrooms', e)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editForm.coupleFriendly || false}
                            onChange={handleCheckboxChange}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">Couple OK</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={handleSave}
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors flex items-center gap-1 text-sm"
                          >
                            <Save className="w-3 h-3" />
                            Save
                          </button>
                          <button
                            onClick={handleCancel}
                            className="bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300 transition-colors flex items-center gap-1 text-sm"
                          >
                            <X className="w-3 h-3" />
                            Cancel
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    /* Display Row */
                    <>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Building className="w-5 h-5 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{property.type}</div>
                            <div className="text-sm text-gray-500">ID: {property.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{property.owner}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="text-lg font-bold text-gray-900">${property.rentPrice}</span>
                          <span className="text-sm text-gray-500">/mo</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          property.status === 'available' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${
                            property.status === 'available' ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          {property.status === 'available' ? 'Available' : 'Rented'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {property.renter ? (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-blue-400" />
                            <span className="text-sm font-medium text-gray-900">{property.renter}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{property.location}</div>
                            <div className="text-xs text-gray-500">{property.nearestIntersection}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Bed className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{property.bedrooms} bed</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Bath className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{property.bathrooms} bath</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {property.coupleFriendly && (
                          <div className="flex items-center gap-1">
                            <Heart className="w-4 h-4 text-red-400" />
                            <span className="text-sm text-gray-600">Couple OK</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleEdit(property)}
                          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* No Results */}
        {filteredProperties.length === 0 && (
          <div className="text-center py-12">
            <Building className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
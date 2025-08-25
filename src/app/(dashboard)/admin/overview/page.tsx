"use client"
import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import {
  Users,
  Home,
  UserCheck,
  Calendar,
  Plus,
  Edit,
  Trash2,
  Shield,
  User,
  LogOut,
  Bell,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react';

interface Admin {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: string;
  status: AdminStatus;
  lastLogin?: string;
  permissions?: string[];
}

type AdminRole = 'Admin';
type AdminStatus = 'Active' | 'Inactive';

interface StatsCard {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  change?: number;
  changeType?: 'increase' | 'decrease';
}

interface CurrentAdmin {
  id: number;
  fullName: string;
  email: string;
  role: AdminRole;
  avatar?: string;
}

const AdminDashboard: React.FC = () => {

  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);


  // State management
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [newAdmin, setNewAdmin] = useState<{
    name: string;
    email: string;
    role: AdminRole;
    password?: string;
  }>({
    name: '',
    email: '',
    role: 'Admin',
    password: ''
  });

  // Stats cards configuration

  const [statsCards, setStatsCards] = useState<StatsCard[]>()


  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        setCurrentAdmin(JSON.parse(stored));
      } catch (err) {
        console.error("Error parsing currentAdmin from localStorage:", err);
      }
    }
    console.log(stored)
  }, []);



  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/api/admin/admin-stats"); // ✅ your API call
        const { summary } = data;

        setStatsCards([
          {
            title: "Total Listings",
            value: summary.totalListings,
            icon: Home,
            bgColor: "bg-blue-50",
            color: "bg-blue-500",
          },
          {
            title: "Landlords",
            value: summary.totalLandlords,
            icon: UserCheck,
            bgColor: "bg-green-50",
            color: "bg-green-500",
          },
          {
            title: "Renters",
            value: summary.totalRenters,
            icon: Users,
            bgColor: "bg-yellow-50",
            color: "bg-yellow-500",
          },
          {
            title: "Bookings",
            value: summary.totalBookings,
            icon: Calendar,
            bgColor: "bg-purple-50",
            color: "bg-purple-500",
          },
        ]);
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await api.get<Admin[]>("/api/admin/admin-collectiveInfo");
        setAdmins(response.data);
      } catch (err) {
        console.error("Error fetching admins:", err);
      }

    };

    fetchAdmins();
  }, []);


  // Auto-generate sample current date for new admins

  const handleAddAdmin = async (): Promise<void> => {
    if (newAdmin.name && newAdmin.email && newAdmin.password) {
      try {
        const { data } = await api.post("/api/admin/create-admin", {
          fullName: newAdmin.name,
          email: newAdmin.email,
          password: newAdmin.password,
        });

        setAdmins([...admins, {
          id: data.admin.id,
          name: data.admin.fullName,
          email: data.admin.email,
          role: "Admin",
          createdAt: data.admin.createdAt,
          status: data.admin.status,
          lastLogin: "Never"
        }]);

        resetForm();
      } 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      catch (err: any) {
        console.error("Error adding admin:", err.response?.data || err.message);
        alert(err.response?.data?.message || "Failed to create admin");
      }
    }
  };


  const handleEditAdmin = (admin: Admin): void => {
    setEditingAdmin(admin);
    setNewAdmin({
      name: admin.name,
      email: admin.email,
      role: admin.role
    });
    setShowAddModal(true);
  };

  const handleUpdateAdmin = async (): Promise<void> => {
    if (editingAdmin && newAdmin.name && newAdmin.email) {
      try {
        const res = await api.put(`/api/admin/update-admin/${editingAdmin.id}`, {
          fullName: newAdmin.name,
          email: newAdmin.email,
          role: newAdmin.role,
          // permissions: getDefaultPermissions(newAdmin.role),
        });

        // Update local state after backend confirms success
        setAdmins(admins.map(admin =>
          admin.id === editingAdmin.id ? res.data.admin : admin
        ));

        resetForm();
      }// eslint-disable-next-line @typescript-eslint/no-explicit-any
       catch (err: any) {
        console.error("Error updating admin:", err.response?.data || err.message);
        alert(err.response?.data?.message || "Failed to update admin");
      }
    }
  };


  const handleDeleteAdmin = async (id: number): Promise<void> => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;

    try {
      await api.delete(`/api/admin/delete-admin/${id}`);

      setAdmins((prev) => prev.filter((admin) => admin.id !== id));
      alert("Admin deleted successfully");
    } 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    catch (error: any) {
      console.error("Delete error:", error);
      alert(error.response?.data?.message || "Something went wrong while deleting admin");
    }
  };

  const resetForm = (): void => {
    setShowAddModal(false);
    setEditingAdmin(null);
    setNewAdmin({ name: '', email: '', role: 'Admin', password: '' });
    setShowPassword(false);
  };

  // const getDefaultPermissions = (role: AdminRole): string[] => {
  //   return ['User Management', 'Content Management', 'Reports', 'Settings'];
  // };

  // Filter admins based on search and role
  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 text-sm">Welcome back, manage your platform efficiently</p>
            </div>

            {/* Current Admin Info */}
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-2 border">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900">{currentAdmin?.fullName}</div>
                  {/* <div className="text-gray-500 text-xs">{currentAdmin?.role}</div> */}
                </div>
                <button className="p-1 text-gray-500 hover:text-gray-700">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {statsCards?.map((card, index) => {
            const Icon = card.icon;
            return (
              <div key={index} className={`${card.bgColor} rounded-xl p-6 border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-xl shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Admin Management Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Admin Management
                </h2>
                <p className="text-gray-600 mt-1">Manage admin users and their permissions</p>
              </div>

              {/* Search and Filter Controls */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search admins..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64 shadow-sm"
                  />
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-all duration-300 whitespace-nowrap shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Plus className="h-4 w-4" />
                  Add Admin
                </button>
              </div>
            </div>

            {/* Admin Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-900">{admins.length}</div>
                    <div className="text-blue-700 text-sm font-medium">Total Admins</div>
                  </div>
                  <div className="bg-blue-500 p-3 rounded-xl shadow-lg">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Admin Details</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Created Date</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Last Login</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.length === 0 && admins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                          <Shield className="h-8 w-8 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-gray-500 font-medium">No admin users yet</p>
                          <p className="text-gray-400 text-sm">Click &ldquo;Add Admin&ldquo; to get started</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      No admins match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin) => (
                    <tr key={admin.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{admin.name}</div>
                            <div className="text-sm text-gray-500">{admin.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        {new Date(admin.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">{admin.lastLogin}</td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditAdmin(admin)}
                            className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit admin"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(admin.id)}
                            className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete admin"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Results Summary */}
          {admins.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-600">
                Showing {filteredAdmins.length} of {admins.length} admin{admins.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Admin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl transform transition-all duration-300 scale-100">
            <h3 className="text-xl font-semibold mb-6 text-gray-900">
              {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter admin's full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter admin's email"
                  required
                />
              </div>
              {!editingAdmin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newAdmin.password || ''}
                      onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter a secure password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as AdminRole })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button
                onClick={editingAdmin ? handleUpdateAdmin : handleAddAdmin}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                {editingAdmin ? 'Update Admin' : 'Add Admin'}
              </button>
              <button
                onClick={resetForm}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
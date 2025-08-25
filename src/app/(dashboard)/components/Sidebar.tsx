"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, UserCheck, Building2 } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();

  // In a real app, this would come from an authentication context/store
  const currentAdmin = {
      name: 'Aditya Singh',
      email: 'aditya.s@admin.com',
      profilePicture: 'A' // Or a URL to an image
  };

  const menuItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Home,
      href: '/admin/overview' // Updated to match the folder structure
    },
    {
      id: 'landlords',
      label: 'Landlords',
      icon: UserCheck,
      href: '/admin/landlord'
    },
    {
      id: 'renters',
      label: 'Renters',
      icon: Users,
      href: '/admin/renter'
    },
    {
      id: 'properties',
      label: 'Properties',
      icon: Building2,
      href: '/admin/properties'
    }
  ];

  return (
    <div className="bg-gray-900 text-white flex flex-col h-screen w-64">
      
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <Link href="/admin/overview" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Find My Rentals</h1>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Check if the current pathname matches the item's href
            const isActive = pathname === item.href;
            
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 mr-3 transition-colors ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                  }`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            {/* You can use an img tag if the profilePicture is a URL */}
            <span className="text-sm font-medium text-white">{currentAdmin.name.charAt(0)}</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white truncate">{currentAdmin.name}</p>
            <p className="text-xs text-gray-400 truncate">{currentAdmin.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
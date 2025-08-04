"use client"
import { useState } from 'react';
import { Home, Users, UserCheck, Building2 } from 'lucide-react';

export default function AdminSidebar() {
  const [activeItem, setActiveItem] = useState('overview');

  const menuItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Home,
      href: '/admin'
    },
    {
      id: 'landlords',
      label: 'Landlords',
      icon: UserCheck,
      href: '/admin/landlords'
    },
    {
      id: 'renters',
      label: 'Renters',
      icon: Users,
      href: '/admin/renters'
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
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Find My Rentals</h1>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveItem(item.id)}
                  className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3 text-gray-400 group-hover:text-white" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-white">A</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-gray-400">admin@findmyrentals.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
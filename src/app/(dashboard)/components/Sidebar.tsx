"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Home, Users, UserCheck, Building2 } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();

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
          <div>
            <Image
              src={"/icons/logo.svg"}
              alt="private room house"
              height={100}
              width={150}
            />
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
                  className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${isActive
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                >
                  <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    }`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
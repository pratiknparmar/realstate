'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AdminSidebar from './components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      // No user → redirect to login
      router.replace('/login');
    } else if (user.role !== 'admin') {
      // User exists but is not admin → redirect to homepage
      router.replace('/');
    }
  }, [user, router]);

  if (!user || user.role !== 'admin') {
    // While checking auth → show loader or nothing
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-600">Checking access...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-auto">
      <AdminSidebar />
      <div className="flex flex-col flex-1">
        <main className="p-4 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

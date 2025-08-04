// app/(dashboard)/layout.tsx
import AdminSidebar from "./components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <AdminSidebar />
      <div className="flex flex-col flex-1">
        <main className="p-4 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

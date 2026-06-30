import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { NotificationProvider } from '@/context/NotificationContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const DashboardLayout = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-slate-50">
        <Sidebar role={user?.role} open={sidebarOpen} />

        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <div className="lg:pl-64">
          <Topbar onMenuClick={() => setSidebarOpen((s) => !s)} />
          <main className="p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
};

export default DashboardLayout;

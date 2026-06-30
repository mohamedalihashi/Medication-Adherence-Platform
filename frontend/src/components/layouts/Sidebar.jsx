import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Store,
  Pill,
  FileText,
  RefreshCw,
  CreditCard,
  CalendarDays,
  Boxes,
  UserCog,
  Bell,
  Settings,
  BarChart3,
  Activity,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import { cn } from '@/lib/utils';

const NAV_BY_ROLE = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/patients', label: 'Patients', icon: Users },
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/admin/pharmacists', label: 'Pharmacists', icon: Store },
    { to: '/admin/pharmacy-revenue', label: 'Pharmacy Revenue', icon: CreditCard },
    { to: '/admin/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  doctor: [
    { to: '/doctor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/doctor/patients', label: 'Patients', icon: Users },
    { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/doctor/medications', label: 'Medications', icon: Pill },
    { to: '/doctor/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/doctor/adherence', label: 'Adherence', icon: Activity },
    { to: '/doctor/refills', label: 'Refills', icon: RefreshCw },
    { to: '/doctor/reports', label: 'Reports', icon: BarChart3 },
    { to: '/doctor/notifications', label: 'Notifications', icon: Bell },
    { to: '/doctor/settings', label: 'Settings', icon: Settings },
  ],
  pharmacist: [
    { to: '/pharmacist', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/pharmacist/inventory', label: 'Inventory', icon: Boxes },
    { to: '/pharmacist/refills', label: 'Refill Requests', icon: RefreshCw },
    { to: '/pharmacist/verify', label: 'Verify Rx', icon: Pill },
    { to: '/pharmacist/payments', label: 'Payments', icon: CreditCard },
    { to: '/pharmacist/reports', label: 'Reports', icon: BarChart3 },
    { to: '/pharmacist/notifications', label: 'Notifications', icon: Bell },
    { to: '/pharmacist/settings', label: 'Settings', icon: Settings },
  ],
  patient: [
    { to: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/medications', label: 'Medications', icon: Pill },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/patient/refills', label: 'Refills', icon: RefreshCw },
    { to: '/patient/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/patient/notifications', label: 'Notifications', icon: Bell },
    { to: '/patient/settings', label: 'Settings', icon: Settings },
  ],
};

const Sidebar = ({ role, open }) => {
  const items = NAV_BY_ROLE[role] || [];

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 w-64 transform border-r border-gray-200 bg-white transition-transform duration-200 ease-in-out lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="flex h-16 items-center border-b border-gray-100 px-6">
        <Logo />
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-in-out',
                isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-gray-600 hover:bg-accent hover:text-accent-foreground'
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <NavLink
          to={`/${role}/profile`}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-in-out',
              isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-gray-600 hover:bg-accent hover:text-accent-foreground'
            )
          }
        >
          <UserCog className="h-5 w-5" />
          Profile
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;

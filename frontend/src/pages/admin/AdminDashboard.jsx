import { Link } from 'react-router-dom';
import {
  Users, Stethoscope, Store, Activity, FileText, CalendarDays, DollarSign, AlertCircle,
  UserPlus, BarChart3, ShieldCheck, CreditCard,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';import DashboardCard from '@/components/dashboard/DashboardCard';
import ChartCard from '@/components/dashboard/ChartCard';
import ActivityCard from '@/components/dashboard/ActivityCard';
import QuickActionCard from '@/components/dashboard/QuickActionCard';
import DashboardTable from '@/components/dashboard/DashboardTable';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import adminService from '@/services/adminService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';

const AdminDashboard = () => {
  const { data, loading } = useFetch(() => adminService.dashboard(), []);
  const payload = data?.data || {};
  const stats = payload.stats || {};
  const charts = payload.charts || {};

  if (loading) return <DashboardSkeleton />;

  const userColumns = [
    {
      key: 'avatar',
      header: 'Avatar',
      render: (row) => (
        <Avatar className="h-8 w-8">
          <AvatarImage src={row.profileImage} />
          <AvatarFallback>{getInitials(row.firstName, row.lastName)}</AvatarFallback>
        </Avatar>
      ),
    },
    { key: 'name', header: 'Name', render: (r) => `${r.firstName} ${r.lastName}` },
    { key: 'role', header: 'Role', render: (r) => <span className="capitalize">{r.role}</span> },
    { key: 'email', header: 'Email' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.isActive ? 'active' : 'inactive'} /> },
    { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
    {
      key: 'action',
      header: 'Action',
      render: (r) => {
        const path = r.role === 'patient' ? '/admin/patients'
          : r.role === 'doctor' ? '/admin/doctors'
            : r.role === 'pharmacist' ? '/admin/pharmacists'
              : '/admin';
        return (
          <Button asChild size="sm" variant="outline">
            <Link to={path}>View</Link>
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Platform overview, statistics, and quick actions." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <DashboardCard label="Total Users" value={stats.totalUsers ?? 0} icon={Activity} tone="emerald" />
        <DashboardCard label="Doctors" value={stats.totalDoctors ?? 0} icon={Stethoscope} tone="blue" />
        <DashboardCard label="Patients" value={stats.totalPatients ?? 0} icon={Users} tone="amber" />
        <DashboardCard label="Pharmacists" value={stats.totalPharmacists ?? 0} icon={Store} tone="slate" />
        <DashboardCard label="Prescriptions" value={stats.totalPrescriptions ?? 0} icon={FileText} tone="emerald" />
        <DashboardCard label="Appointments" value={stats.totalAppointments ?? 0} icon={CalendarDays} tone="blue" />
        <DashboardCard label="Revenue" value={formatCurrency(stats.totalRevenue ?? 0)} icon={DollarSign} tone="emerald" />        <DashboardCard label="Pending Approvals" value={stats.pendingApprovals ?? 0} icon={AlertCircle} tone="red" hint="Verifications & refills" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Users by Role" data={charts.usersByRole || []} />
        <ChartCard title="Monthly Registrations" data={charts.monthlyRegistrations || []} type="line" />
        <ChartCard title="Prescription Trend" data={charts.prescriptionTrend || []} type="line" />
        <ChartCard title="Revenue Trend" data={charts.revenueTrend || []} type="line" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DashboardTable
            title="Recent Users"
            columns={userColumns}
            data={payload.recentUsers || []}
            emptyTitle="No users found."
          />
        </div>
        <ActivityCard items={payload.recentActivity || []} />
      </div>

      <QuickActionCard
        actions={[
          { label: 'Register Patient', icon: UserPlus, to: '/admin/patients' },
          { label: 'Manage Doctors', icon: Stethoscope, to: '/admin/doctors' },
          { label: 'Verify Professionals', icon: ShieldCheck, to: '/admin/doctors' },
          { label: 'Pharmacy Revenue', icon: CreditCard, to: '/admin/pharmacy-revenue' },
          { label: 'Prescriptions', icon: FileText, to: '/admin/prescriptions' },
          { label: 'Reports', icon: BarChart3, to: '/admin/reports' },
        ]}
      />
    </div>
  );
};

export default AdminDashboard;

import { Link } from 'react-router-dom';
import {
  Boxes, AlertTriangle, PackageX, RefreshCw, DollarSign, TrendingUp, Plus, ScanLine, Check, FileText,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardCard from '@/components/dashboard/DashboardCard';
import ChartCard from '@/components/dashboard/ChartCard';
import QuickActionCard from '@/components/dashboard/QuickActionCard';
import DashboardTable from '@/components/dashboard/DashboardTable';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import dashboardService from '@/services/dashboardService';
import StatusBadge from '@/components/common/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const PharmacistDashboard = () => {
  const { data, loading } = useFetch(() => dashboardService.pharmacist(), []);
  const payload = data?.data || {};
  const stats = payload.stats || {};
  const charts = payload.charts || {};

  if (loading) return <DashboardSkeleton />;

  const lowStockColumns = [
    { key: 'name', header: 'Medicine' },
    { key: 'category', header: 'Category' },
    { key: 'stockQuantity', header: 'Available' },
    { key: 'reorderLevel', header: 'Minimum' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.stockQuantity <= r.reorderLevel ? 'low' : 'active'} />,
    },
  ];

  const expiryColumns = [
    { key: 'name', header: 'Medicine' },
    { key: 'expiryDate', header: 'Expiry Date', render: (r) => formatDate(r.expiryDate) },
    {
      key: 'days',
      header: 'Remaining Days',
      render: (r) => {
        const days = Math.ceil((new Date(r.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        return days > 0 ? `${days} days` : 'Expired';
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        const days = Math.ceil((new Date(r.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        return <StatusBadge status={days <= 0 ? 'expired' : days <= 30 ? 'warning' : 'active'} />;
      },
    },
  ];

  const refillColumns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => (r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : '-'),
    },
    { key: 'medicine', header: 'Medicine', render: (r) => r.medication?.name || '-' },
    { key: 'createdAt', header: 'Date', render: (r) => formatDate(r.createdAt) },
    {
      key: 'action',
      header: 'Action',
      render: () => (
        <Button asChild size="sm" variant="outline">
          <Link to="/pharmacist/refills">Review</Link>
        </Button>
      ),
    },
  ];

  const salesColumns = [
    { key: 'medicine', header: 'Medicine', render: (r) => r.refillRequest?.medication?.name || '-' },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => (r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : '-'),
    },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'createdAt', header: 'Date', render: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Pharmacist Dashboard" description="Inventory, refills, and pharmacy sales." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardCard label="Total Medicines" value={stats.totalMedications ?? 0} icon={Boxes} tone="emerald" />
        <DashboardCard label="Low Stock" value={stats.lowStock ?? 0} icon={AlertTriangle} tone="amber" />
        <DashboardCard label="Expired Medicines" value={stats.expiredMedicines ?? 0} icon={PackageX} tone="red" />
        <DashboardCard label="Pending Refills" value={stats.pendingRefills ?? 0} icon={RefreshCw} tone="blue" />
        <DashboardCard label="Today's Sales" value={formatCurrency(stats.todaySales ?? 0)} icon={TrendingUp} tone="emerald" />
        <DashboardCard label="Revenue" value={formatCurrency(stats.revenue ?? 0)} icon={DollarSign} tone="blue" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Inventory Status" data={charts.inventoryStatus || []} />
        <ChartCard title="Medicine Categories" data={charts.medicineCategories || []} />
        <ChartCard title="Monthly Sales" data={charts.monthlySales || []} type="line" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardTable title="Low Stock" columns={lowStockColumns} data={payload.lowStockItems || []} emptyTitle="No medicines in inventory." />
        <DashboardTable title="Expiry Alerts" columns={expiryColumns} data={payload.expiringItems || []} emptyTitle="No expiring medicines." />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardTable title="Pending Refills" columns={refillColumns} data={payload.pendingRefillList || []} emptyTitle="No pending refill requests." />
        <DashboardTable title="Recent Sales" columns={salesColumns} data={payload.recentSales || []} emptyTitle="No recent sales." />
      </div>

      <QuickActionCard
        actions={[
          { label: 'Add Medicine', icon: Plus, to: '/pharmacist/inventory' },
          { label: 'Verify Prescription', icon: ScanLine, to: '/pharmacist/verify' },
          { label: 'Approve Refill', icon: Check, to: '/pharmacist/refills' },
          { label: 'Generate Invoice', icon: FileText, to: '/pharmacist/payments' },
        ]}
      />
    </div>
  );
};

export default PharmacistDashboard;

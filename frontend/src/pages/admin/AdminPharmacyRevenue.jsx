import { useState } from 'react';
import { Store, DollarSign, CreditCard, Eye, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import StatusBadge from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import adminService from '@/services/adminService';
import paymentService from '@/services/paymentService';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const METHOD_LABEL = { evc_plus: 'EVC Plus', sahal: 'Sahal' };

const AdminPharmacyRevenue = () => {
  const toast = useToast();
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState('');

  const { data, loading } = useFetch(() => adminService.pharmacyRevenue(), []);
  const payload = data?.data || {};
  const summary = payload.summary || {};
  const pharmacies = payload.pharmacies || [];

  const { data: paymentsData, loading: paymentsLoading, refetch: refetchPayments } = useFetch(
    () => (selectedPharmacy
      ? paymentService.list({
          page: paymentPage,
          limit: 10,
          pharmacistId: selectedPharmacy.pharmacistId,
          status: paymentStatus || undefined,
        })
      : Promise.resolve(null)),
    [selectedPharmacy, paymentPage, paymentStatus]
  );

  const confirmPayment = async (id) => {
    try {
      await paymentService.confirm(id);
      toast.success('Payment confirmed');
      refetchPayments();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const openPayments = (row) => {
    setSelectedPharmacy(row);
    setPaymentPage(1);
    setPaymentStatus('');
  };

  const pharmacyColumns = [
    {
      key: 'pharmacy',
      header: 'Pharmacy',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.pharmacyName}</p>
          <p className="text-xs text-gray-500">
            {row.pharmacist?.user?.firstName} {row.pharmacist?.user?.lastName}
          </p>
        </div>
      ),
    },
    {
      key: 'verified',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isVerified ? 'success' : 'warning'}>
          {row.isVerified ? 'Verified' : 'Pending'}
        </Badge>
      ),
    },
    { key: 'medications', header: 'Medicines', render: (row) => row.medications },
    { key: 'pendingRefills', header: 'Pending Refills', render: (row) => row.pendingRefills },
    {
      key: 'today',
      header: 'Today',
      render: (row) => formatCurrency(row.todayRevenue),
    },
    {
      key: 'total',
      header: 'Total Revenue',
      render: (row) => <span className="font-semibold text-emerald-700">{formatCurrency(row.totalRevenue)}</span>,
    },
    {
      key: 'payments',
      header: 'Payments',
      render: (row) => `${row.completedPayments}/${row.totalPayments} completed`,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => openPayments(row)}>
          <Eye className="mr-1 h-4 w-4" />
          View payments
        </Button>
      ),
    },
  ];

  const paymentColumns = [
    { key: 'ref', header: 'Reference', render: (r) => r.reference },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}`.trim(),
    },
    {
      key: 'medication',
      header: 'Medication',
      render: (r) => r.refillRequest?.medication?.name || '-',
    },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount, r.currency) },
    {
      key: 'method',
      header: 'Method',
      render: (r) => <Badge variant="info">{METHOD_LABEL[r.method] || r.method}</Badge>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date', render: (r) => formatDateTime(r.createdAt) },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        r.status !== 'completed' ? (
          <Button size="sm" variant="outline" onClick={() => confirmPayment(r._id)}>
            <CheckCircle2 className="h-4 w-4" />
            Confirm
          </Button>
        ) : null
      ),
    },
  ];

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy Revenue"
        description="View each pharmacy's share, payments, and sales performance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Total Platform Revenue" value={formatCurrency(summary.totalRevenue ?? 0)} icon={DollarSign} tone="emerald" />
        <DashboardCard label="Today's Sales" value={formatCurrency(summary.todayRevenue ?? 0)} icon={CreditCard} tone="blue" />
        <DashboardCard label="Pharmacies" value={summary.pharmacies ?? 0} icon={Store} tone="amber" />
        <DashboardCard label="Total Payments" value={summary.totalPayments ?? 0} icon={CreditCard} tone="slate" />
      </div>

      <DataTable
        columns={pharmacyColumns}
        data={pharmacies}
        loading={loading}
        emptyMessage="No pharmacies found"
      />

      <Dialog open={!!selectedPharmacy} onOpenChange={(open) => !open && setSelectedPharmacy(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedPharmacy?.pharmacyName} — Payments</DialogTitle>
            <DialogDescription>
              Revenue share: {formatCurrency(selectedPharmacy?.totalRevenue || 0)} total
              {' · '}
              {formatCurrency(selectedPharmacy?.todayRevenue || 0)} today
            </DialogDescription>
          </DialogHeader>

          <div className="mb-4 flex justify-end">
            <Select value={paymentStatus || 'all'} onValueChange={(v) => { setPaymentStatus(v === 'all' ? '' : v); setPaymentPage(1); }}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DataTable
            columns={paymentColumns}
            data={paymentsData?.data}
            loading={paymentsLoading}
            emptyMessage="No payments for this pharmacy"
          />
          <Pagination pagination={paymentsData?.pagination} onPageChange={setPaymentPage} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPharmacyRevenue;

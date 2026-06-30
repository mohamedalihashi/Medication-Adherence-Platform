import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { useFetch } from '@/hooks/useFetch';
import refillService from '@/services/refillService';
import { formatDate, formatCurrency } from '@/lib/utils';

const PatientRefills = () => {
  const { data, loading } = useFetch(() => refillService.list({ limit: 50 }), []);

  const columns = [
    { key: 'medication', header: 'Medicine', render: (r) => r.medication?.name || '-' },
    { key: 'quantity', header: 'Qty' },
    { key: 'totalAmount', header: 'Amount', render: (r) => formatCurrency(r.totalAmount) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', header: 'Date', render: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div>
      <PageHeader title="Refill Requests" description="Track your medication refill requests." />
      <DataTable columns={columns} data={data?.data || []} loading={loading} emptyMessage="No refill requests yet." />
    </div>
  );
};

export default PatientRefills;

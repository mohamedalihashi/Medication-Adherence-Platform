import { useState } from 'react';
import { Check, X, PackageCheck } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import refillService from '@/services/refillService';
import { formatDate, formatCurrency } from '@/lib/utils';

const PharmacistRefills = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, loading, refetch } = useFetch(() => refillService.list({ page, limit: 10 }), [page]);

  const updateStatus = async (id, status) => {
    try {
      await refillService.updateStatus(id, { status });
      toast.success(`Refill ${status}`);
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const columns = [
    { key: 'patient', header: 'Patient', render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}` },
    { key: 'medication', header: 'Medication', render: (r) => r.medication?.name || '-' },
    { key: 'qty', header: 'Qty', render: (r) => r.quantity },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.totalAmount) },
    { key: 'delivery', header: 'Delivery', render: (r) => r.deliveryMethod },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Requested', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <div className="flex gap-1">
          {r.status === 'pending' && (
            <>
              <Button size="sm" variant="outline" onClick={() => updateStatus(r._id, 'approved')}><Check className="h-4 w-4" /></Button>
              <Button size="sm" variant="ghost" className="text-red-600" onClick={() => updateStatus(r._id, 'rejected')}><X className="h-4 w-4" /></Button>
            </>
          )}
          {r.status === 'approved' && (
            <Button size="sm" variant="outline" onClick={() => updateStatus(r._id, 'ready')}>Mark Ready</Button>
          )}
          {r.status === 'ready' && (
            <Button size="sm" variant="outline" onClick={() => updateStatus(r._id, 'dispensed')}><PackageCheck className="h-4 w-4" /> Dispense</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Refill Requests" description="Approve, prepare and dispense medication refills." />
      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No refill requests" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default PharmacistRefills;

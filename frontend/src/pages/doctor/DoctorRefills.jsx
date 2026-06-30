import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import refillService from '@/services/refillService';
import doctorService from '@/services/doctorService';
import { formatDateTime, formatCurrency } from '@/lib/utils';

const DoctorRefills = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('pending');

  const { data, loading, refetch } = useFetch(
    () => refillService.list({ page, limit: 10, doctorApprovalStatus: filter || undefined }),
    [page, filter]
  );

  const review = async (id, action) => {
    try {
      await doctorService.reviewRefill(id, {
        action,
        rejectionReason: action === 'reject' ? 'Not clinically appropriate' : undefined,
      });
      toast.success(action === 'approve' ? 'Refill approved' : 'Refill rejected');
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}`.trim(),
    },
    { key: 'medication', header: 'Medication', render: (r) => r.medication?.name || r.prescription?.items?.[0]?.medicationName || '-' },
    { key: 'qty', header: 'Qty', render: (r) => r.quantity },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.totalAmount || 0) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'doctor',
      header: 'Your Review',
      render: (r) => (
        <Badge variant={r.doctorApprovalStatus === 'approved' ? 'success' : r.doctorApprovalStatus === 'rejected' ? 'destructive' : 'warning'}>
          {r.doctorApprovalStatus || 'pending'}
        </Badge>
      ),
    },
    { key: 'date', header: 'Requested', render: (r) => formatDateTime(r.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        r.doctorApprovalStatus === 'pending' && r.status === 'pending' ? (
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={() => review(r._id, 'approve')}>
              <CheckCircle2 className="h-4 w-4" /> Approve
            </Button>
            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => review(r._id, 'reject')}>
              <XCircle className="h-4 w-4" /> Reject
            </Button>
          </div>
        ) : null
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Refill Requests" description="Review and approve patient refill requests." />
      <div className="mb-4 flex gap-2">
        {['pending', 'approved', 'rejected'].map((f) => (
          <Button key={f} size="sm" variant={filter === f ? 'default' : 'outline'} onClick={() => { setFilter(f); setPage(1); }} className="capitalize">
            {f}
          </Button>
        ))}
      </div>
      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No refill requests" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default DoctorRefills;

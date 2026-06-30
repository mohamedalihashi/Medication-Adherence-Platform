import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import paymentService from '@/services/paymentService';
import { formatDateTime, formatCurrency } from '@/lib/utils';

const METHOD_LABEL = { evc_plus: 'EVC Plus', sahal: 'Sahal' };

const PharmacistPayments = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, loading, refetch } = useFetch(() => paymentService.list({ page, limit: 10 }), [page]);

  const confirm = async (id) => {
    try {
      await paymentService.confirm(id);
      toast.success('Payment confirmed');
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const columns = [
    { key: 'ref', header: 'Reference', render: (r) => r.reference },
    { key: 'patient', header: 'Patient', render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}` },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount, r.currency) },
    { key: 'method', header: 'Method', render: (r) => <Badge variant="info">{METHOD_LABEL[r.method] || r.method}</Badge> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date', render: (r) => formatDateTime(r.createdAt) },
    {
      key: 'actions',
      header: '',
      render: (r) =>
        r.status !== 'completed' ? (
          <Button size="sm" variant="outline" onClick={() => confirm(r._id)}>
            <CheckCircle2 className="h-4 w-4" /> Confirm
          </Button>
        ) : null,
    },
  ];

  return (
    <div>
      <PageHeader title="Payments" description="Track and confirm mobile money payments." />
      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No payments yet" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default PharmacistPayments;

import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { useFetch } from '@/hooks/useFetch';
import prescriptionService from '@/services/prescriptionService';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/useToast';

const PatientPrescriptions = () => {
  const toast = useToast();
  const { data, loading } = useFetch(() => prescriptionService.list({ limit: 50 }), []);

  const columns = [
    { key: 'diagnosis', header: 'Diagnosis' },
    { key: 'medicine', header: 'Medicine', render: (r) => r.items?.[0]?.medicationName || '-' },
    { key: 'issuedDate', header: 'Date', render: (r) => formatDate(r.issuedDate) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'pdf',
      header: 'Download',
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            try {
              await prescriptionService.downloadPdf(r._id);
            } catch {
              toast.error('Download failed');
            }
          }}
        >
          PDF
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="My Prescriptions" description="View and download your prescriptions." />
      <DataTable columns={columns} data={data?.data || []} loading={loading} emptyMessage="No prescriptions available." />
    </div>
  );
};

export default PatientPrescriptions;

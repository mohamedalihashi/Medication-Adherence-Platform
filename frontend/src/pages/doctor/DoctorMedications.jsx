import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import { Badge } from '@/components/ui/badge';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import doctorService from '@/services/doctorService';

const DoctorMedications = () => {
  const { data, loading } = useFetch(() => doctorService.getMedications(), []);
  const medications = data?.data || [];

  const columns = [
    { key: 'name', header: 'Medication', render: (r) => <span className="font-medium">{r.medicationName}</span> },
    { key: 'dosage', header: 'Dosage', render: (r) => r.dosage || '-' },
    { key: 'frequency', header: 'Frequency', render: (r) => r.frequency || '-' },
    {
      key: 'patients',
      header: 'Patients',
      render: (r) => <Badge variant="info">{r.patientsCount} patient{r.patientsCount !== 1 ? 's' : ''}</Badge>,
    },
    {
      key: 'list',
      header: 'Prescribed To',
      render: (r) => (
        <span className="text-sm text-gray-600">{r.patients?.slice(0, 3).join(', ')}{r.patients?.length > 3 ? '...' : ''}</span>
      ),
    },
  ];

  if (loading) return <DashboardSkeleton />;

  return (
    <div>
      <PageHeader
        title="Medications"
        description="Medicines you have prescribed to your patients."
      />
      <DataTable columns={columns} data={medications} loading={loading} emptyMessage="No medications prescribed yet" />
    </div>
  );
};

export default DoctorMedications;

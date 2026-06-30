import PageHeader from '@/components/common/PageHeader';
import DashboardTable from '@/components/dashboard/DashboardTable';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import dashboardService from '@/services/dashboardService';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDateTime } from '@/lib/utils';

const PatientMedications = () => {
  const { data, loading } = useFetch(() => dashboardService.patient(), []);
  const doses = data?.data?.todayMedication || [];

  if (loading) return <DashboardSkeleton />;

  const columns = [
    { key: 'medicationName', header: 'Medicine' },
    { key: 'dosage', header: 'Dosage' },
    { key: 'scheduledAt', header: 'Time', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title="Medications" description="Your current medications and dose schedule." />
      <DashboardTable title="Medication Schedule" columns={columns} data={doses} emptyTitle="No medicines in inventory." />
    </div>
  );
};

export default PatientMedications;

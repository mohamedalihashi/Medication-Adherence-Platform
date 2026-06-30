import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { useFetch } from '@/hooks/useFetch';
import appointmentService from '@/services/appointmentService';
import { formatDateTime } from '@/lib/utils';

const PatientAppointments = () => {
  const { data, loading } = useFetch(() => appointmentService.list({ limit: 50 }), []);

  const columns = [
    {
      key: 'doctor',
      header: 'Doctor',
      render: (r) => (r.doctor?.user ? `Dr. ${r.doctor.user.firstName} ${r.doctor.user.lastName}` : '-'),
    },
    { key: 'scheduledAt', header: 'Date', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'reason', header: 'Reason' },
    { key: 'mode', header: 'Location', render: (r) => r.mode?.replace('_', ' ') },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title="Appointments" description="Your upcoming and past appointments." />
      <DataTable columns={columns} data={data?.data || []} loading={loading} emptyMessage="No appointments scheduled." />
    </div>
  );
};

export default PatientAppointments;

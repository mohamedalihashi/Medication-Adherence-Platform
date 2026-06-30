import { Link } from 'react-router-dom';
import {
  Pill, Clock, AlertCircle, CheckCircle, CalendarDays, TrendingUp, RefreshCw, FileText, Bell,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardCard from '@/components/dashboard/DashboardCard';
import ChartCard from '@/components/dashboard/ChartCard';
import QuickActionCard from '@/components/dashboard/QuickActionCard';
import DashboardTable from '@/components/dashboard/DashboardTable';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import dashboardService from '@/services/dashboardService';
import prescriptionService from '@/services/prescriptionService';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDate, formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/useToast';

const PatientDashboard = () => {
  const toast = useToast();
  const { data, loading } = useFetch(() => dashboardService.patient(), []);
  const payload = data?.data || {};
  const stats = payload.stats || {};
  const charts = payload.charts || {};

  if (loading) return <DashboardSkeleton />;

  const doseColumns = [
    { key: 'medicationName', header: 'Medicine' },
    { key: 'dosage', header: 'Dosage' },
    { key: 'scheduledAt', header: 'Time', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const rxColumns = [
    { key: 'medicine', header: 'Medicine', render: (r) => r.items?.[0]?.medicationName || '-' },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (r) => (r.doctor?.user ? `Dr. ${r.doctor.user.lastName}` : '-'),
    },
    { key: 'issuedDate', header: 'Date', render: (r) => formatDate(r.issuedDate) },
    {
      key: 'download',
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

  const appt = payload.upcomingAppointment;

  return (
    <div className="space-y-6">
      <PageHeader title="Patient Dashboard" description="Track medications, adherence, and appointments." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardCard label="Current Medicines" value={stats.currentMedicines ?? 0} icon={Pill} tone="emerald" />
        <DashboardCard
          label="Upcoming Dose"
          value={stats.upcomingDose ? formatDateTime(stats.upcomingDose) : '—'}
          icon={Clock}
          tone="blue"
        />
        <DashboardCard label="Missed Doses" value={stats.missedDoses ?? 0} icon={AlertCircle} tone="red" />
        <DashboardCard label="Completed Doses" value={stats.completedDoses ?? 0} icon={CheckCircle} tone="emerald" />
        <DashboardCard label="Appointments" value={stats.appointments ?? 0} icon={CalendarDays} tone="amber" />
        <DashboardCard label="Adherence Rate" value={`${stats.adherenceRate ?? 0}%`} icon={TrendingUp} tone="blue" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Weekly Adherence" data={charts.weeklyAdherence || []} type="line" />
        <ChartCard title="Monthly Adherence" data={charts.monthlyAdherence || []} type="line" />
        <ChartCard title="Medication Progress" data={charts.medicationProgress || []} />
      </div>

      <DashboardTable
        title="Today's Medication"
        columns={doseColumns}
        data={payload.todayMedication || []}
        emptyTitle="No doses scheduled for today."
      />

      {appt && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-2 text-lg font-semibold text-gray-900">Upcoming Appointment</h3>
          <p className="text-sm text-gray-600">
            Doctor: {appt.doctor?.user ? `Dr. ${appt.doctor.user.firstName} ${appt.doctor.user.lastName}` : '—'}
          </p>
          <p className="text-sm text-gray-600">Date: {formatDateTime(appt.scheduledAt)}</p>
          <p className="text-sm text-gray-600">Mode: {appt.mode?.replace('_', ' ')}</p>
        </div>
      )}

      <DashboardTable
        title="Prescription History"
        columns={rxColumns}
        data={payload.prescriptionHistory || []}
        emptyTitle="No prescriptions available."
      />

      <QuickActionCard
        actions={[
          { label: 'Request Refill', icon: RefreshCw, to: '/patient/refills' },
          { label: 'Book Appointment', icon: CalendarDays, to: '/patient/appointments' },
          { label: 'View Prescription', icon: FileText, to: '/patient/prescriptions' },
          { label: 'Medication Reminder', icon: Bell, to: '/patient/settings' },
        ]}
      />
    </div>
  );
};

export default PatientDashboard;

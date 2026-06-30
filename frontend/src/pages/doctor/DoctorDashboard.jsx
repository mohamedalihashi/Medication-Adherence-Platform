import { Link } from 'react-router-dom';
import {
  Users, FileText, CalendarDays, CheckCircle, Clock, AlertTriangle, Plus, UserPlus,
  Activity, XCircle, RefreshCw, Pill,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardCard from '@/components/dashboard/DashboardCard';
import ChartCard from '@/components/dashboard/ChartCard';
import ActivityCard from '@/components/dashboard/ActivityCard';
import QuickActionCard from '@/components/dashboard/QuickActionCard';
import DashboardTable from '@/components/dashboard/DashboardTable';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import dashboardService from '@/services/dashboardService';
import StatusBadge from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime } from '@/lib/utils';

const DoctorDashboard = () => {
  const { data, loading } = useFetch(() => dashboardService.doctor(), []);
  const payload = data?.data || {};
  const stats = payload.stats || {};
  const charts = payload.charts || {};

  if (loading) return <DashboardSkeleton />;

  const scheduleColumns = [
    { key: 'time', header: 'Time', render: (r) => formatDateTime(r.scheduledAt) },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => (r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : '-'),
    },
    { key: 'reason', header: 'Reason' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const patientColumns = [
    {
      key: 'name',
      header: 'Patient',
      render: (r) => (r.user ? `${r.user.firstName} ${r.user.lastName}` : '-'),
    },
    {
      key: 'adherence',
      header: 'Adherence',
      render: (r) => (
        <Badge variant={(r.adherenceScore ?? 100) < 60 ? 'destructive' : 'success'}>
          {r.adherenceScore ?? 100}%
        </Badge>
      ),
    },
    {
      key: 'disease',
      header: 'Conditions',
      render: (r) => (r.chronicConditions?.length ? r.chronicConditions.join(', ') : '-'),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <Button asChild size="sm" variant="outline">
          <Link to={`/doctor/patients/${r._id}`}>View</Link>
        </Button>
      ),
    },
  ];

  const rxColumns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => (r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : '-'),
    },
    {
      key: 'medicine',
      header: 'Medicine',
      render: (r) => r.items?.[0]?.medicationName || '-',
    },
    { key: 'issuedDate', header: 'Date', render: (r) => formatDate(r.issuedDate) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const alertItems = (payload.alerts || []).map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    at: a.at,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Dashboard" description="Medication adherence, patients, and clinical overview." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        <DashboardCard label="My Patients" value={stats.totalPatients ?? 0} icon={Users} tone="blue" />
        <DashboardCard label="Adherence Rate" value={`${stats.adherenceRate ?? 100}%`} icon={Activity} tone="emerald" hint="All assigned patients" />
        <DashboardCard label="Missed Doses" value={stats.missedDoses ?? 0} icon={XCircle} tone="red" />
        <DashboardCard label="Today's Appointments" value={stats.todaysAppointments ?? 0} icon={CalendarDays} tone="amber" />
        <DashboardCard label="Pending Refills" value={stats.pendingRefills ?? 0} icon={RefreshCw} tone="amber" />
        <DashboardCard label="High Risk Patients" value={stats.highRiskCount ?? 0} icon={AlertTriangle} tone="red" hint="Below 60% adherence" />
        <DashboardCard label="Prescriptions" value={stats.totalPrescriptions ?? 0} icon={FileText} tone="emerald" />
        <DashboardCard label="Missed Alerts (7d)" value={stats.missedMedicationAlerts ?? 0} icon={AlertTriangle} tone="red" />
        <DashboardCard label="Completed Consultations" value={stats.completedConsultations ?? 0} icon={CheckCircle} tone="emerald" />
        <DashboardCard label="Upcoming Appointments" value={stats.upcomingAppointments ?? 0} icon={Clock} tone="blue" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Adherence Trend" data={charts.adherenceTrend || []} type="line" />
        <ChartCard title="Dose Breakdown" data={charts.doseBreakdown || []} />
        <ChartCard title="Prescriptions per Month" data={charts.prescriptionsPerMonth || []} type="line" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DashboardTable
            title="Today's Schedule"
            columns={scheduleColumns}
            data={payload.todaySchedule || []}
            emptyTitle="No appointments scheduled for today."
          />
        </div>
        <ActivityCard title="Clinical Alerts" items={alertItems} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardTable title="Recent Patients" columns={patientColumns} data={payload.recentPatients || []} emptyTitle="No patients found." />
        <DashboardTable title="Recent Prescriptions" columns={rxColumns} data={payload.recentPrescriptions || []} emptyTitle="No prescriptions available." />
      </div>

      <QuickActionCard
        actions={[
          { label: 'Adherence Monitor', icon: Activity, to: '/doctor/adherence' },
          { label: 'Create Prescription', icon: Plus, to: '/doctor/prescriptions' },
          { label: 'View Medications', icon: Pill, to: '/doctor/medications' },
          { label: 'Refill Requests', icon: RefreshCw, to: '/doctor/refills' },
          { label: 'My Patients', icon: UserPlus, to: '/doctor/patients' },
          { label: 'Appointments', icon: CalendarDays, to: '/doctor/appointments' },
        ]}
      />
    </div>
  );
};

export default DoctorDashboard;

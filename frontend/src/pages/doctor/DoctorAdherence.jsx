import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, CheckCircle, XCircle, Clock, Users, TrendingDown,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardCard from '@/components/dashboard/DashboardCard';
import ChartCard from '@/components/dashboard/ChartCard';
import DataTable from '@/components/tables/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import { useFetch } from '@/hooks/useFetch';
import doctorService from '@/services/doctorService';
import { formatDateTime } from '@/lib/utils';

const DoctorAdherence = () => {
  const { data, loading } = useFetch(() => doctorService.getAdherence(), []);
  const payload = data?.data || {};
  const summary = payload.summary || {};

  if (loading) return <DashboardSkeleton />;

  const patientColumns = [
    {
      key: 'name',
      header: 'Patient',
      render: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`.trim(),
    },
    {
      key: 'adherence',
      header: 'Adherence %',
      render: (r) => (
        <Badge variant={r.adherenceScore < 60 ? 'destructive' : r.adherenceScore < 80 ? 'warning' : 'success'}>
          {r.adherenceScore ?? 100}%
        </Badge>
      ),
    },
    {
      key: 'conditions',
      header: 'Conditions',
      render: (r) => r.chronicConditions?.join(', ') || '-',
    },
    {
      key: 'action',
      header: '',
      render: (r) => (
        <Button asChild size="sm" variant="outline">
          <Link to={`/doctor/patients/${r._id}`}>View</Link>
        </Button>
      ),
    },
  ];

  const missedColumns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}`.trim(),
    },
    { key: 'medication', header: 'Medication', render: (r) => r.medicationName },
    { key: 'dosage', header: 'Dosage', render: (r) => r.dosage || '-' },
    { key: 'scheduled', header: 'Scheduled', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'status', header: 'Status', render: () => <Badge variant="destructive">Missed</Badge> },
  ];

  const doseChart = [
    { name: 'Taken', value: summary.completedDoses ?? 0 },
    { name: 'Missed', value: summary.missedDoses ?? 0 },
    { name: 'Pending', value: summary.pendingDoses ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Adherence Monitoring"
        description="Track medication adherence, missed doses, and high-risk patients."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardCard label="Adherence Rate" value={`${summary.adherenceRate ?? 100}%`} icon={Activity} tone="emerald" />
        <DashboardCard label="Completed Doses" value={summary.completedDoses ?? 0} icon={CheckCircle} tone="emerald" />
        <DashboardCard label="Missed Doses" value={summary.missedDoses ?? 0} icon={XCircle} tone="red" />
        <DashboardCard label="Late Doses" value={summary.lateDoses ?? 0} icon={Clock} tone="amber" />
        <DashboardCard label="Pending Doses" value={summary.pendingDoses ?? 0} icon={Clock} tone="blue" />
        <DashboardCard label="High Risk Patients" value={payload.highRiskPatients?.length ?? 0} icon={TrendingDown} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Dose Breakdown" data={doseChart} />
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            High Risk Patients (&lt; 60%)
          </h3>
          {(payload.highRiskPatients || []).length === 0 ? (
            <p className="text-sm text-gray-500">No high-risk patients right now.</p>
          ) : (
            <ul className="space-y-3">
              {payload.highRiskPatients.map((p) => (
                <li key={p._id} className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-900">{p.user?.firstName} {p.user?.lastName}</p>
                    <p className="text-xs text-red-600">{p.adherenceScore}% adherence</p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/doctor/patients/${p._id}`}>Intervene</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Users className="h-5 w-5 text-primary" />
          All Patients by Adherence
        </h3>
        <DataTable columns={patientColumns} data={payload.patients} emptyMessage="No assigned patients" />
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-gray-900">Recent Missed Doses</h3>
        <DataTable columns={missedColumns} data={payload.recentMissed} emptyMessage="No missed doses recorded" />
      </div>
    </div>
  );
};

export default DoctorAdherence;

import { useState, useMemo } from 'react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import appointmentService from '@/services/appointmentService';
import { formatDateTime, formatDate } from '@/lib/utils';

const DoctorAppointments = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [view, setView] = useState('list');
  const { data, loading, refetch } = useFetch(() => appointmentService.list({ page: view === 'list' ? page : 1, limit: view === 'calendar' ? 100 : 10 }), [page, view]);

  const setStatus = async (id, status) => {
    try {
      await appointmentService.update(id, { status });
      toast.success('Appointment updated');
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const weekDays = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);

  const appointmentsByDay = useMemo(() => {
    const map = {};
    weekDays.forEach((d) => {
      map[d.toDateString()] = [];
    });
    (data?.data || []).forEach((appt) => {
      const key = new Date(appt.scheduledAt).toDateString();
      if (map[key]) map[key].push(appt);
    });
    return map;
  }, [data, weekDays]);

  const columns = [
    { key: 'patient', header: 'Patient', render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}` },
    { key: 'when', header: 'Scheduled', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'reason', header: 'Reason', render: (r) => r.reason || '-' },
    { key: 'mode', header: 'Mode', render: (r) => r.mode?.replace('_', ' ') },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setStatus(r._id, 'confirmed')}>Confirm</Button>
          <Button size="sm" variant="outline" onClick={() => setStatus(r._id, 'completed')}>Complete</Button>
          <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setStatus(r._id, 'cancelled')}>Cancel</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Appointments" description="Manage appointments and calendar view." />
      <Tabs value={view} onValueChange={setView} className="mb-4">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>
      </Tabs>

      {view === 'calendar' ? (
        <div className="grid gap-3 lg:grid-cols-7">
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm min-h-[140px]">
              <p className="mb-2 text-sm font-semibold text-gray-900">{formatDate(day)}</p>
              <div className="space-y-2">
                {(appointmentsByDay[day.toDateString()] || []).map((appt) => (
                  <div key={appt._id} className="rounded-lg bg-emerald-50 px-2 py-1.5 text-xs">
                    <p className="font-medium text-gray-900">
                      {appt.patient?.user?.firstName} {appt.patient?.user?.lastName}
                    </p>
                    <p className="text-gray-600">{new Date(appt.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <StatusBadge status={appt.status} />
                  </div>
                ))}
                {!appointmentsByDay[day.toDateString()]?.length && (
                  <p className="text-xs text-gray-400">No appointments</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No appointments" />
          <Pagination pagination={data?.pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default DoctorAppointments;

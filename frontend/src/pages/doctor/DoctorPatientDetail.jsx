import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import ChartCard from '@/components/dashboard/ChartCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeleton';
import StatusBadge from '@/components/common/StatusBadge';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import doctorService from '@/services/doctorService';
import { formatDate, formatDateTime } from '@/lib/utils';

const DoctorPatientDetail = () => {
  const { id } = useParams();
  const toast = useToast();
  const [noteForm, setNoteForm] = useState({ diagnosis: '', notes: '', recommendations: '', followUpDate: '' });
  const [saving, setSaving] = useState(false);

  const { data, loading, refetch } = useFetch(() => doctorService.getPatientDetail(id), [id]);
  const payload = data?.data || {};
  const patient = payload.patient;
  const adherence = payload.adherence || {};

  const saveNote = async () => {
    setSaving(true);
    try {
      await doctorService.createConsultation({
        patientId: id,
        ...noteForm,
      });
      toast.success('Consultation note saved');
      setNoteForm({ diagnosis: '', notes: '', recommendations: '', followUpDate: '' });
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton />;
  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Patient not found.</p>
        <Button asChild className="mt-4" variant="outline"><Link to="/doctor/patients">Back</Link></Button>
      </div>
    );
  }

  const doseColumns = [
    { key: 'med', header: 'Medication', render: (r) => r.medicationName },
    { key: 'dosage', header: 'Dosage', render: (r) => r.dosage || '-' },
    { key: 'scheduled', header: 'Scheduled', render: (r) => formatDateTime(r.scheduledAt) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link to="/doctor/patients"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <PageHeader
          title={`${patient.user?.firstName} ${patient.user?.lastName}`}
          description={patient.user?.email}
        />
        <Badge variant={patient.adherenceScore < 60 ? 'destructive' : 'success'} className="ml-auto">
          {patient.adherenceScore ?? 100}% Adherence
        </Badge>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="schedule">Medication Schedule</TabsTrigger>
          <TabsTrigger value="adherence">Adherence Report</TabsTrigger>
          <TabsTrigger value="missed">Missed Doses</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="notes">Consultation Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div><p className="text-sm text-gray-500">Phone</p><p className="font-medium">{patient.user?.phoneNumber}</p></div>
            <div><p className="text-sm text-gray-500">Gender</p><p className="font-medium capitalize">{patient.gender || '-'}</p></div>
            <div><p className="text-sm text-gray-500">Blood Group</p><p className="font-medium">{patient.bloodGroup || '-'}</p></div>
            <div><p className="text-sm text-gray-500">Date of Birth</p><p className="font-medium">{patient.dateOfBirth ? formatDate(patient.dateOfBirth) : '-'}</p></div>
            <div className="sm:col-span-2"><p className="text-sm text-gray-500">Chronic Conditions</p><p className="font-medium">{patient.chronicConditions?.join(', ') || 'None'}</p></div>
            <div className="sm:col-span-2"><p className="text-sm text-gray-500">Allergies</p><p className="font-medium">{patient.allergies?.join(', ') || 'None'}</p></div>
          </div>
        </TabsContent>

        <TabsContent value="prescriptions" className="mt-4">
          <DataTable
            columns={[
              { key: 'code', header: 'Code', render: (r) => r.verificationCode },
              { key: 'diagnosis', header: 'Diagnosis', render: (r) => r.diagnosis || '-' },
              { key: 'items', header: 'Items', render: (r) => r.items?.length },
              { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              { key: 'date', header: 'Issued', render: (r) => formatDate(r.issuedDate) },
            ]}
            data={payload.prescriptions}
            emptyMessage="No prescriptions"
          />
        </TabsContent>

        <TabsContent value="schedule" className="mt-4">
          <DataTable columns={doseColumns} data={adherence.medicationSchedule || []} emptyMessage="No upcoming doses" />
        </TabsContent>

        <TabsContent value="adherence" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border p-4"><p className="text-sm text-gray-500">Adherence Score</p><p className="text-2xl font-bold text-emerald-600">{adherence.adherenceScore ?? 100}%</p></div>
            <div className="rounded-xl border p-4"><p className="text-sm text-gray-500">Completed</p><p className="text-2xl font-bold">{adherence.completedDoses ?? 0}</p></div>
            <div className="rounded-xl border p-4"><p className="text-sm text-gray-500">Missed</p><p className="text-2xl font-bold text-red-600">{adherence.missedDoses ?? 0}</p></div>
          </div>
          <ChartCard title="Weekly Adherence %" data={adherence.weeklyAdherence || []} type="line" />
        </TabsContent>

        <TabsContent value="missed" className="mt-4">
          <DataTable
            columns={doseColumns}
            data={(adherence.recentDoses || []).filter((d) => d.status === 'missed')}
            emptyMessage="No missed doses"
          />
        </TabsContent>

        <TabsContent value="appointments" className="mt-4">
          <DataTable
            columns={[
              { key: 'when', header: 'Scheduled', render: (r) => formatDateTime(r.scheduledAt) },
              { key: 'reason', header: 'Reason', render: (r) => r.reason || '-' },
              { key: 'mode', header: 'Mode', render: (r) => r.mode?.replace('_', ' ') },
              { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            ]}
            data={payload.appointments}
            emptyMessage="No appointments"
          />
        </TabsContent>

        <TabsContent value="notes" className="mt-4 space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="font-semibold text-gray-900">Add Consultation Note</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2"><Label>Diagnosis</Label><Input value={noteForm.diagnosis} onChange={(e) => setNoteForm((p) => ({ ...p, diagnosis: e.target.value }))} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>Notes</Label><Input value={noteForm.notes} onChange={(e) => setNoteForm((p) => ({ ...p, notes: e.target.value }))} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>Recommendations</Label><Input value={noteForm.recommendations} onChange={(e) => setNoteForm((p) => ({ ...p, recommendations: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Follow-up Date</Label><Input type="date" value={noteForm.followUpDate} onChange={(e) => setNoteForm((p) => ({ ...p, followUpDate: e.target.value }))} /></div>
            </div>
            <Button onClick={saveNote} disabled={saving}>{saving ? 'Saving...' : 'Save Note'}</Button>
          </div>
          <DataTable
            columns={[
              { key: 'diagnosis', header: 'Diagnosis', render: (r) => r.diagnosis || '-' },
              { key: 'notes', header: 'Notes', render: (r) => r.notes || '-' },
              { key: 'rec', header: 'Recommendations', render: (r) => r.recommendations || '-' },
              { key: 'follow', header: 'Follow-up', render: (r) => r.followUpDate ? formatDate(r.followUpDate) : '-' },
              { key: 'date', header: 'Created', render: (r) => formatDate(r.createdAt) },
            ]}
            data={payload.consultationNotes}
            emptyMessage="No consultation notes yet"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorPatientDetail;

import { useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import prescriptionService from '@/services/prescriptionService';
import patientService from '@/services/patientService';
import { formatDate } from '@/lib/utils';

const emptyItem = { medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' };

const DoctorPrescriptions = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [items, setItems] = useState([{ ...emptyItem }]);

  const { data, loading, refetch } = useFetch(() => prescriptionService.list({ page, limit: 10 }), [page]);
  const { data: patientsData } = useFetch(() => patientService.list({ limit: 100 }), []);

  const updateItem = (index, field, value) =>
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)));

  const addItem = () => setItems((prev) => [...prev, { ...emptyItem }]);
  const removeItem = (index) => setItems((prev) => prev.filter((_, i) => i !== index));

  const resetForm = () => {
    setPatientId('');
    setDiagnosis('');
    setItems([{ ...emptyItem }]);
  };

  const handleCreate = async () => {
    if (!patientId || items.some((it) => !it.medicationName || !it.dosage || !it.frequency)) {
      toast.error('Incomplete form', 'Select a patient and fill medication name, dosage and frequency.');
      return;
    }
    setSubmitting(true);
    try {
      await prescriptionService.create({ patient: patientId, diagnosis, items });
      toast.success('Prescription created');
      setOpen(false);
      resetForm();
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'code', header: 'Code', render: (r) => r.verificationCode },
    { key: 'patient', header: 'Patient', render: (r) => `${r.patient?.user?.firstName || ''} ${r.patient?.user?.lastName || ''}` },
    { key: 'diagnosis', header: 'Diagnosis', render: (r) => r.diagnosis || '-' },
    { key: 'items', header: 'Items', render: (r) => r.items?.length },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Issued', render: (r) => formatDate(r.issuedDate) },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => prescriptionService.downloadPdf(r._id, `prescription-${r.verificationCode}.pdf`)}
        >
          <Download className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="Create and manage digital prescriptions."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4" /> New Prescription</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>New Prescription</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Patient</Label>
                  <Select value={patientId} onValueChange={setPatientId}>
                    <SelectTrigger><SelectValue placeholder="Select a patient" /></SelectTrigger>
                    <SelectContent>
                      {(patientsData?.data || []).map((p) => (
                        <SelectItem key={p._id} value={p._id}>
                          {p.user?.firstName} {p.user?.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Diagnosis</Label>
                  <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Hypertension" />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Medications</Label>
                    <Button variant="outline" size="sm" onClick={addItem}><Plus className="h-4 w-4" /> Add</Button>
                  </div>
                  {items.map((item, index) => (
                    <div key={index} className="rounded-xl border border-gray-200 p-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input placeholder="Medication name" value={item.medicationName} onChange={(e) => updateItem(index, 'medicationName', e.target.value)} />
                        <Input placeholder="Dosage (e.g. 500mg)" value={item.dosage} onChange={(e) => updateItem(index, 'dosage', e.target.value)} />
                        <Input placeholder="Frequency (e.g. 2x daily)" value={item.frequency} onChange={(e) => updateItem(index, 'frequency', e.target.value)} />
                        <Input placeholder="Duration (e.g. 7 days)" value={item.duration} onChange={(e) => updateItem(index, 'duration', e.target.value)} />
                      </div>
                      <Input className="mt-2" placeholder="Instructions" value={item.instructions} onChange={(e) => updateItem(index, 'instructions', e.target.value)} />
                      {items.length > 1 && (
                        <Button variant="ghost" size="sm" className="mt-2 text-red-600" onClick={() => removeItem(index)}>
                          <Trash2 className="h-4 w-4" /> Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={submitting}>{submitting ? 'Saving...' : 'Create'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No prescriptions yet" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default DoctorPrescriptions;

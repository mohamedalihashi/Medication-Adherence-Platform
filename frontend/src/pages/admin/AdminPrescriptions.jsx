import { useState } from 'react';
import { Search, Download, XCircle, Eye } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import prescriptionService from '@/services/prescriptionService';
import doctorService from '@/services/doctorService';
import { formatDate } from '@/lib/utils';

const AdminPrescriptions = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [viewRx, setViewRx] = useState(null);

  const { data, loading, refetch } = useFetch(
    () => prescriptionService.list({
      page,
      limit: 10,
      status: status || undefined,
      doctorId: doctorId || undefined,
    }),
    [page, status, doctorId]
  );

  const { data: doctorsData } = useFetch(() => doctorService.list({ limit: 100 }), []);

  const handleCancel = async (id) => {
    try {
      await prescriptionService.cancel(id);
      toast.success('Prescription cancelled');
      refetch();
      if (viewRx?._id === id) setViewRx(null);
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const columns = [
    { key: 'code', header: 'Code', render: (r) => <span className="font-mono text-sm">{r.verificationCode}</span> },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (r) => {
        const d = r.doctor?.user;
        return d ? `Dr. ${d.firstName} ${d.lastName}` : '-';
      },
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => {
        const p = r.patient?.user;
        return p ? `${p.firstName} ${p.lastName}` : '-';
      },
    },
    { key: 'diagnosis', header: 'Diagnosis', render: (r) => r.diagnosis || '-' },
    { key: 'items', header: 'Items', render: (r) => r.items?.length ?? 0 },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Issued', render: (r) => formatDate(r.issuedDate || r.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setViewRx(r)} title="View details">
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => prescriptionService.downloadPdf(r._id, `prescription-${r.verificationCode}.pdf`)}
            title="Download PDF"
          >
            <Download className="h-4 w-4" />
          </Button>
          {r.status === 'active' && (
            <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleCancel(r._id)} title="Cancel">
              <XCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Prescription Management"
        description="View all doctor prescriptions across the platform."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Select value={status || 'all'} onValueChange={(v) => { setStatus(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
          <Select value={doctorId || 'all'} onValueChange={(v) => { setDoctorId(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Doctor" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All doctors</SelectItem>
              {(doctorsData?.data || []).map((doc) => (
                <SelectItem key={doc._id} value={doc._id}>
                  Dr. {doc.user?.firstName} {doc.user?.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Filter by doctor above..." className="pl-9" disabled />
        </div>
      </div>

      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No prescriptions found" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Dialog open={!!viewRx} onOpenChange={(open) => !open && setViewRx(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Prescription Details</DialogTitle>
            <DialogDescription>Code: {viewRx?.verificationCode}</DialogDescription>
          </DialogHeader>
          {viewRx && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-gray-500">Doctor</Label>
                  <p className="font-medium">
                    Dr. {viewRx.doctor?.user?.firstName} {viewRx.doctor?.user?.lastName}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-500">Patient</Label>
                  <p className="font-medium">
                    {viewRx.patient?.user?.firstName} {viewRx.patient?.user?.lastName}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-500">Status</Label>
                  <div className="mt-1"><StatusBadge status={viewRx.status} /></div>
                </div>
                <div>
                  <Label className="text-gray-500">Issued</Label>
                  <p className="font-medium">{formatDate(viewRx.issuedDate || viewRx.createdAt)}</p>
                </div>
              </div>
              {viewRx.diagnosis && (
                <div>
                  <Label className="text-gray-500">Diagnosis</Label>
                  <p>{viewRx.diagnosis}</p>
                </div>
              )}
              <div>
                <Label className="text-gray-500">Medications</Label>
                <ul className="mt-2 space-y-2">
                  {(viewRx.items || []).map((item, i) => (
                    <li key={i} className="rounded-lg border border-gray-200 p-3">
                      <p className="font-medium">{item.medicationName}</p>
                      <p className="text-gray-600">{item.dosage} — {item.frequency} — {item.duration}</p>
                      {item.instructions && <p className="text-gray-500">{item.instructions}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPrescriptions;

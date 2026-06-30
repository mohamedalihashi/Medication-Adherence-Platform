import { useState } from 'react';
import { FileText, Pill, RefreshCw, CreditCard, Users, Download } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import refillService from '@/services/refillService';
import paymentService from '@/services/paymentService';
import prescriptionService from '@/services/prescriptionService';
import reportService from '@/services/reportService';

const REPORT_TYPES = [
  { key: 'users', label: 'Users Report', icon: Users },
  { key: 'medications', label: 'Medication Report', icon: Pill },
  { key: 'prescriptions', label: 'Prescription Report', icon: FileText },
  { key: 'refills', label: 'Refill Report', icon: RefreshCw },
  { key: 'payments', label: 'Payment Report', icon: CreditCard },
  { key: 'adherence', label: 'Adherence Report', icon: Pill },
];

const ReportsPage = ({ title = 'Reports', description = 'Generate and export platform reports.' }) => {
  const toast = useToast();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [exporting, setExporting] = useState(null);

  const { data } = useFetch(async () => {
    const [refills, payments, prescriptions] = await Promise.all([
      refillService.list({ limit: 1 }),
      paymentService.list({ limit: 1 }),
      prescriptionService.list({ limit: 1 }),
    ]);
    return {
      refills: refills.pagination?.total ?? 0,
      payments: payments.pagination?.total ?? 0,
      prescriptions: prescriptions.pagination?.total ?? 0,
    };
  }, []);

  const handleExport = async (type, format) => {
    setExporting(`${type}-${format}`);
    try {
      await reportService.export(type, format, { from: from || undefined, to: to || undefined });
      toast.success('Report downloaded');
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <Card>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="from">From date</Label>
            <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="to">To date</Label>
            <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1" />
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Prescriptions</p><p className="text-2xl font-bold">{data?.prescriptions ?? '—'}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Refill Requests</p><p className="text-2xl font-bold">{data?.refills ?? '—'}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Payments</p><p className="text-2xl font-bold">{data?.payments ?? '—'}</p></CardContent></Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORT_TYPES.map(({ key, label, icon: Icon }) => (
          <Card key={key} className="hover:shadow-md">
            <CardContent className="p-6">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-medium text-gray-900">{label}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" disabled={exporting === `${key}-pdf`} onClick={() => handleExport(key, 'pdf')}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
                <Button variant="outline" size="sm" disabled={exporting === `${key}-csv`} onClick={() => handleExport(key, 'csv')}>
                  <Download className="h-4 w-4" /> CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;

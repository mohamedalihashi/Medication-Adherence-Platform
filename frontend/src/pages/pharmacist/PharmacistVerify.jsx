import { useState } from 'react';
import { ScanLine, CheckCircle2, XCircle } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import StatusBadge from '@/components/common/StatusBadge';
import { useToast } from '@/hooks/useToast';
import prescriptionService from '@/services/prescriptionService';
import { formatDate } from '@/lib/utils';

const PharmacistVerify = () => {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await prescriptionService.verify(code.trim());
      setResult(res.data);
    } catch (error) {
      toast.error('Not found', error.response?.data?.message || 'Invalid verification code');
      setResult({ isValid: false, prescription: null });
    } finally {
      setLoading(false);
    }
  };

  const rx = result?.prescription;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Verify Prescription" description="Validate a prescription using its QR verification code." />

      <Card className="mb-6">
        <CardContent className="p-6">
          <Label>Verification code</Label>
          <div className="mt-1.5 flex gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="RX-XXXXXXXX" onKeyDown={(e) => e.key === 'Enter' && handleVerify()} />
            <Button onClick={handleVerify} disabled={loading}>
              <ScanLine className="h-4 w-4" /> {loading ? 'Verifying...' : 'Verify'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card className={result.isValid ? 'border-emerald-200' : 'border-red-200'}>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-3">
              {result.isValid ? (
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              ) : (
                <XCircle className="h-8 w-8 text-red-500" />
              )}
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {result.isValid ? 'Valid prescription' : 'Invalid or expired'}
                </p>
                {rx && <p className="text-sm text-gray-500">Code: {rx.verificationCode}</p>}
              </div>
            </div>

            {rx && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><p className="text-sm text-gray-500">Patient</p><p className="font-medium">{rx.patient?.user?.firstName} {rx.patient?.user?.lastName}</p></div>
                  <div><p className="text-sm text-gray-500">Doctor</p><p className="font-medium">Dr. {rx.doctor?.user?.firstName} {rx.doctor?.user?.lastName}</p></div>
                  <div><p className="text-sm text-gray-500">Issued</p><p className="font-medium">{formatDate(rx.issuedDate)}</p></div>
                  <div><p className="text-sm text-gray-500">Status</p><StatusBadge status={rx.status} /></div>
                </div>
                <div>
                  <p className="mb-2 text-sm text-gray-500">Medications</p>
                  <ul className="space-y-2">
                    {rx.items?.map((it, i) => (
                      <li key={i} className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-sm">
                        <span className="font-medium text-gray-900">{it.medicationName}</span> — {it.dosage}, {it.frequency}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PharmacistVerify;

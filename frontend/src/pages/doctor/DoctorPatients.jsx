import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useFetch } from '@/hooks/useFetch';
import patientService from '@/services/patientService';
import { formatDate } from '@/lib/utils';

const DoctorPatients = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, loading } = useFetch(() => patientService.list({ page, search, limit: 10 }), [page, search]);

  const columns = [
    {
      key: 'name',
      header: 'Patient',
      render: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
    },
    { key: 'email', header: 'Email', render: (r) => r.user?.email },
    { key: 'phone', header: 'Phone', render: (r) => r.user?.phoneNumber },
    {
      key: 'adherence',
      header: 'Adherence',
      render: (r) => (
        <Badge variant={(r.adherenceScore ?? 100) < 60 ? 'destructive' : (r.adherenceScore ?? 100) < 80 ? 'warning' : 'success'}>
          {r.adherenceScore ?? 100}%
        </Badge>
      ),
    },
    { key: 'conditions', header: 'Conditions', render: (r) => r.chronicConditions?.join(', ') || '-' },
    { key: 'joined', header: 'Joined', render: (r) => formatDate(r.createdAt) },
    {
      key: 'action',
      header: '',
      render: (r) => (
        <Button asChild size="sm" variant="outline">
          <Link to={`/doctor/patients/${r._id}`}>View Details</Link>
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Patients" description="Only patients assigned to you are shown here." />
      <div className="mb-4 flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search patients..." className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>
      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No patients found" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default DoctorPatients;

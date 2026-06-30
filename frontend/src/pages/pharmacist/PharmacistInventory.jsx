import { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import medicationService from '@/services/medicationService';
import { formatCurrency } from '@/lib/utils';

const emptyForm = { name: '', genericName: '', category: '', strength: '', price: '', stockQuantity: '', reorderLevel: '' };

const PharmacistInventory = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, refetch } = useFetch(() => medicationService.list({ page, search, limit: 10 }), [page, search]);

  const onChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleCreate = async () => {
    if (!form.name || !form.price) {
      toast.error('Incomplete', 'Name and price are required.');
      return;
    }
    setSubmitting(true);
    try {
      await medicationService.create({
        ...form,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity) || 0,
        reorderLevel: Number(form.reorderLevel) || 10,
      });
      toast.success('Medication added');
      setOpen(false);
      setForm(emptyForm);
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await medicationService.remove(id);
      toast.success('Medication removed');
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    }
  };

  const columns = [
    { key: 'name', header: 'Name', render: (r) => <div><p className="font-medium text-gray-900">{r.name}</p><p className="text-xs text-gray-500">{r.genericName}</p></div> },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'strength', header: 'Strength', render: (r) => r.strength || '-' },
    { key: 'price', header: 'Price', render: (r) => formatCurrency(r.price, r.currency) },
    {
      key: 'stock',
      header: 'Stock',
      render: (r) => (
        <Badge variant={r.stockQuantity <= r.reorderLevel ? 'warning' : 'success'}>{r.stockQuantity} units</Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDelete(r._id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Manage your pharmacy medicine stock."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4" /> Add Medication</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Medication</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2"><Label>Name</Label><Input value={form.name} onChange={onChange('name')} /></div>
                <div className="space-y-1.5"><Label>Generic name</Label><Input value={form.genericName} onChange={onChange('genericName')} /></div>
                <div className="space-y-1.5"><Label>Category</Label><Input value={form.category} onChange={onChange('category')} /></div>
                <div className="space-y-1.5"><Label>Strength</Label><Input value={form.strength} onChange={onChange('strength')} placeholder="e.g. 500mg" /></div>
                <div className="space-y-1.5"><Label>Price (USD)</Label><Input type="number" value={form.price} onChange={onChange('price')} /></div>
                <div className="space-y-1.5"><Label>Stock quantity</Label><Input type="number" value={form.stockQuantity} onChange={onChange('stockQuantity')} /></div>
                <div className="space-y-1.5"><Label>Reorder level</Label><Input type="number" value={form.reorderLevel} onChange={onChange('reorderLevel')} /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={submitting}>{submitting ? 'Saving...' : 'Add'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="mb-4 flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search medications..." className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No medications yet" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
};

export default PharmacistInventory;

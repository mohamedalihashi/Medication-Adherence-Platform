import { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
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
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useFetch } from '@/hooks/useFetch';
import { useToast } from '@/hooks/useToast';
import medicationService from '@/services/medicationService';
import pharmacistService from '@/services/pharmacistService';
import { formatCurrency } from '@/lib/utils';

const emptyForm = {
  name: '',
  genericName: '',
  category: '',
  strength: '',
  price: '',
  stockQuantity: '',
  reorderLevel: '',
  pharmacistId: '',
};

const AdminMedications = () => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStock, setLowStock] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, loading, refetch } = useFetch(
    () => medicationService.list({
      page,
      search,
      category: category || undefined,
      lowStock: lowStock || undefined,
      limit: 10,
    }),
    [page, search, category, lowStock]
  );

  const { data: pharmacistsData } = useFetch(() => pharmacistService.list({ limit: 100 }), []);

  const onChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || '',
      genericName: row.genericName || '',
      category: row.category || '',
      strength: row.strength || '',
      price: String(row.price ?? ''),
      stockQuantity: String(row.stockQuantity ?? ''),
      reorderLevel: String(row.reorderLevel ?? ''),
      pharmacistId: row.pharmacist?._id || '',
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price || (!editing && !form.pharmacistId)) {
      toast.error('Incomplete', 'Name, price, and pharmacist are required.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity) || 0,
        reorderLevel: Number(form.reorderLevel) || 10,
      };
      if (editing) {
        await medicationService.update(editing._id, payload);
        toast.success('Medication updated');
      } else {
        await medicationService.create(payload);
        toast.success('Medication added');
      }
      setOpen(false);
      setForm(emptyForm);
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await medicationService.remove(deleteTarget._id);
      toast.success('Medication removed');
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Medication',
      render: (r) => (
        <div>
          <p className="font-medium text-gray-900">{r.name}</p>
          <p className="text-xs text-gray-500">{r.genericName || r.strength}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (r) => r.category || '-' },
    {
      key: 'pharmacist',
      header: 'Pharmacy',
      render: (r) => r.pharmacist?.user
        ? `${r.pharmacist.user.firstName} ${r.pharmacist.user.lastName}`
        : '-',
    },
    { key: 'price', header: 'Price', render: (r) => formatCurrency(r.price, r.currency) },
    {
      key: 'stock',
      header: 'Stock',
      render: (r) => (
        <Badge variant={r.stockQuantity <= r.reorderLevel ? 'warning' : 'success'}>
          {r.stockQuantity} units
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="text-red-600" onClick={() => setDeleteTarget(r)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Medication Management"
        description="View and manage the platform medication catalog across pharmacies."
        actions={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Medication</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <div className="flex flex-wrap gap-2">
          <Select value={category || 'all'} onValueChange={(v) => { setCategory(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              <SelectItem value="General">General</SelectItem>
              <SelectItem value="Antibiotic">Antibiotic</SelectItem>
              <SelectItem value="Pain Relief">Pain Relief</SelectItem>
              <SelectItem value="Chronic">Chronic</SelectItem>
            </SelectContent>
          </Select>
          <Select value={lowStock || 'all'} onValueChange={(v) => { setLowStock(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Stock" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All stock</SelectItem>
              <SelectItem value="true">Low stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search medications..." className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage="No medications found" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Medication' : 'Add Medication'}</DialogTitle>
            <DialogDescription>Manage medication details and pharmacy inventory.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2"><Label>Name</Label><Input value={form.name} onChange={onChange('name')} /></div>
            <div className="space-y-1.5"><Label>Generic name</Label><Input value={form.genericName} onChange={onChange('genericName')} /></div>
            <div className="space-y-1.5"><Label>Category</Label><Input value={form.category} onChange={onChange('category')} /></div>
            <div className="space-y-1.5"><Label>Strength</Label><Input value={form.strength} onChange={onChange('strength')} placeholder="e.g. 500mg" /></div>
            <div className="space-y-1.5"><Label>Price (USD)</Label><Input type="number" value={form.price} onChange={onChange('price')} /></div>
            <div className="space-y-1.5"><Label>Stock quantity</Label><Input type="number" value={form.stockQuantity} onChange={onChange('stockQuantity')} /></div>
            <div className="space-y-1.5"><Label>Reorder level</Label><Input type="number" value={form.reorderLevel} onChange={onChange('reorderLevel')} /></div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Pharmacist / Pharmacy</Label>
              <Select value={form.pharmacistId} onValueChange={(v) => setForm((p) => ({ ...p, pharmacistId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select pharmacist" /></SelectTrigger>
                <SelectContent>
                  {(pharmacistsData?.data || []).map((ph) => (
                    <SelectItem key={ph._id} value={ph._id}>
                      {ph.pharmacyName} — {ph.user?.firstName} {ph.user?.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={submitting}>{submitting ? 'Saving...' : editing ? 'Save changes' : 'Add'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove medication</DialogTitle>
            <DialogDescription>Deactivate <strong>{deleteTarget?.name}</strong> from the catalog?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={submitting}>{submitting ? 'Removing...' : 'Remove'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminMedications;

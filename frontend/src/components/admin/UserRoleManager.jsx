import { useState } from 'react';
import {
  Search, UserPlus, Pencil, Trash2, Copy, Check, Stethoscope, ShieldCheck, ShieldOff,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import FormField from '@/components/forms/FormField';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import doctorService from '@/services/doctorService';
import adminService from '@/services/adminService';
import { formatDate } from '@/lib/utils';

const formatDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const getPharmacistAddress = (row) => {
  if (!row?.address) return '';
  if (typeof row.address === 'string') return row.address;
  return row.address.details || '';
};

const ROLE_LABELS = {
  patient: 'Patient',
  doctor: 'Doctor',
  pharmacist: 'Pharmacist',
};

/**
 * Reusable admin user management panel for a single role.
 */
const UserRoleManager = ({
  role,
  title,
  description,
  listService,
  detailHeader = 'Detail',
  getDetail = (row) => row.specialization || row.pharmacyName || row.bloodGroup || '-',
  showAssignDoctor = false,
  showVerification = false,
}) => {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogMode, setDialogMode] = useState(null);
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createdPassword, setCreatedPassword] = useState(null);
  const [copied, setCopied] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState('none');
  const [formDoctorId, setFormDoctorId] = useState('none');

  const { data, loading, refetch } = useFetch(
    () => listService.list({ page, search, limit: 10 }),
    [page, search]
  );

  const { data: doctorsData } = useFetch(
    () => (showAssignDoctor ? doctorService.list({ limit: 100 }) : Promise.resolve(null)),
    [showAssignDoctor]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const openAddDialog = () => {
    setAutoGeneratePassword(true);
    setEditingRow(null);
    setFormDoctorId('none');
    reset();
    setDialogMode('create');
  };

  const openEditDialog = (row) => {
    setEditingRow(row);
    setFormDoctorId(row.assignedDoctor?._id || 'none');
    reset({
      firstName: row.user?.firstName || '',
      lastName: row.user?.lastName || '',
      email: row.user?.email || '',
      phoneNumber: row.user?.phoneNumber || '',
      dateOfBirth: formatDateInput(row.dateOfBirth),
      gender: row.gender || '',
      licenseNumber: row.licenseNumber || '',
      specialization: row.specialization || '',
      hospital: row.hospital || '',
      pharmacyName: row.pharmacyName || '',
      address: getPharmacistAddress(row),
      isActive: row.user?.isActive ? 'active' : 'inactive',
    });
    setDialogMode('edit');
  };

  const closeFormDialog = () => {
    setDialogMode(null);
    setEditingRow(null);
    setFormDoctorId('none');
    reset();
  };

  const withAssignedDoctor = (payload) => {
    if (role === 'patient' && showAssignDoctor) {
      payload.assignedDoctor = formDoctorId === 'none' ? null : formDoctorId;
    }
    return payload;
  };

  const onCreateUser = async (values) => {
    setSubmitting(true);
    try {
      const payload = withAssignedDoctor({ ...values, role, autoGeneratePassword });
      if (autoGeneratePassword) delete payload.password;
      const result = await adminService.createUser(payload);
      if (result.data?.temporaryPassword) {
        setCreatedPassword({ email: values.email, password: result.data.temporaryPassword });
      } else {
        toast.success('User created', `${ROLE_LABELS[role]} account is ready`);
      }
      closeFormDialog();
      refetch();
    } catch (error) {
      toast.error('Could not create user', error.response?.data?.message || 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdateUser = async (values) => {
    if (!editingRow?.user?._id) return;
    setSubmitting(true);
    try {
      const payload = withAssignedDoctor({ ...values });
      if (!payload.password) delete payload.password;
      if (payload.isActive !== undefined) payload.isActive = payload.isActive === 'active';
      await adminService.updateUser(editingRow.user._id, payload);
      toast.success('User updated', 'Changes saved successfully');
      closeFormDialog();
      refetch();
    } catch (error) {
      toast.error('Could not update user', error.response?.data?.message || 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const onDeleteUser = async () => {
    if (!deleteTarget?.user?._id) return;
    setSubmitting(true);
    try {
      await adminService.deleteUser(deleteTarget.user._id);
      toast.success('User deleted', 'Account removed successfully');
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error('Could not delete user', error.response?.data?.message || 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const onAssignDoctor = async () => {
    if (!assignTarget?._id) return;
    setSubmitting(true);
    try {
      await adminService.assignDoctor(
        assignTarget._id,
        selectedDoctorId === 'none' ? null : selectedDoctorId
      );
      toast.success('Doctor assigned', selectedDoctorId !== 'none' ? 'Patient linked to doctor' : 'Assignment removed');
      setAssignTarget(null);
      setSelectedDoctorId('none');
      refetch();
    } catch (error) {
      toast.error('Assignment failed', error.response?.data?.message || 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVerification = async (row, isVerified) => {
    try {
      await adminService.setVerification(role, row._id, isVerified);
      toast.success(isVerified ? 'Verified' : 'Verification removed');
      refetch();
    } catch (error) {
      toast.error('Failed', error.response?.data?.message || 'Please try again');
    }
  };

  const copyPassword = async () => {
    if (!createdPassword?.password) return;
    try {
      await navigator.clipboard.writeText(createdPassword.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Copy failed', 'Could not copy password to clipboard');
    }
  };

  const openAssignDialog = (row) => {
    setAssignTarget(row);
    setSelectedDoctorId(row.assignedDoctor?._id || 'none');
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row) => `${row.user?.firstName || ''} ${row.user?.lastName || ''}`.trim() || '-',
    },
    { key: 'email', header: 'Email', render: (row) => row.user?.email },
    { key: 'phone', header: 'Phone', render: (row) => row.user?.phoneNumber },
    { key: 'detail', header: detailHeader, render: getDetail },
    ...(showAssignDoctor
      ? [{
          key: 'doctor',
          header: 'Assigned Doctor',
          render: (row) => {
            const doc = row.assignedDoctor?.user;
            return doc ? `Dr. ${doc.firstName} ${doc.lastName}` : <span className="text-gray-400">Unassigned</span>;
          },
        }]
      : []),
    ...(showVerification
      ? [{
          key: 'verified',
          header: 'Verified',
          render: (row) => (
            <Badge variant={row.isVerified ? 'success' : 'warning'}>
              {row.isVerified ? 'Verified' : 'Pending'}
            </Badge>
          ),
        }]
      : []),
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.user?.isActive ? 'success' : 'destructive'}>
          {row.user?.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    { key: 'joined', header: 'Joined', render: (row) => formatDate(row.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          {showAssignDoctor && (
            <Button variant="ghost" size="icon" onClick={() => openAssignDialog(row)} title="Assign doctor">
              <Stethoscope className="h-4 w-4" />
            </Button>
          )}
          {showVerification && (
            row.isVerified ? (
              <Button variant="ghost" size="icon" onClick={() => toggleVerification(row, false)} title="Remove verification">
                <ShieldOff className="h-4 w-4 text-amber-600" />
              </Button>
            ) : (
              <Button variant="ghost" size="icon" onClick={() => toggleVerification(row, true)} title="Verify">
                <ShieldCheck className="h-4 w-4 text-green-600" />
              </Button>
            )
          )}
          <Button variant="ghost" size="icon" onClick={() => openEditDialog(row)} title="Edit">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-600 hover:text-red-700"
            onClick={() => setDeleteTarget(row)}
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const roleFields = (
    <>
      {role === 'patient' && (
        <>
          <FormField label="Date of birth" name="dateOfBirth" type="date" error={errors.dateOfBirth?.message} {...register('dateOfBirth')} />
          <div className="space-y-1.5">
            <Label>Gender</Label>
            <Select defaultValue={editingRow?.gender} onValueChange={(v) => setValue('gender', v)}>
              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {showAssignDoctor && (
            <div className="space-y-1.5">
              <Label>Assigned doctor</Label>
              <Select value={formDoctorId} onValueChange={setFormDoctorId}>
                <SelectTrigger><SelectValue placeholder="Select a doctor" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No doctor assigned</SelectItem>
                  {(doctorsData?.data || []).map((doc) => (
                    <SelectItem key={doc._id} value={doc._id}>
                      Dr. {doc.user?.firstName} {doc.user?.lastName} — {doc.specialization || 'General'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}
      {role === 'doctor' && (
        <>
          <FormField label="Medical license number" name="licenseNumber" error={errors.licenseNumber?.message}
            {...register('licenseNumber', { required: dialogMode === 'create' ? 'License is required' : false })} />
          <FormField label="Specialization" name="specialization" error={errors.specialization?.message} {...register('specialization')} />
          <FormField label="Hospital / clinic" name="hospital" error={errors.hospital?.message} {...register('hospital')} />
        </>
      )}
      {role === 'pharmacist' && (
        <>
          <FormField label="Pharmacy name" name="pharmacyName" error={errors.pharmacyName?.message}
            {...register('pharmacyName', { required: dialogMode === 'create' ? 'Pharmacy name is required' : false })} />
          <FormField label="Pharmacy license number" name="licenseNumber" error={errors.licenseNumber?.message}
            {...register('licenseNumber', { required: dialogMode === 'create' ? 'License is required' : false })} />
          <FormField label="Address" name="address" error={errors.address?.message} {...register('address')} />
        </>
      )}
    </>
  );

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={(
          <Button onClick={openAddDialog}>
            <UserPlus className="mr-2 h-4 w-4" />
            Register {ROLE_LABELS[role]}
          </Button>
        )}
      />

      <div className="mb-4 flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder={`Search ${role}s...`}
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <DataTable columns={columns} data={data?.data} loading={loading} emptyMessage={`No ${role}s found`} />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Dialog open={dialogMode !== null} onOpenChange={(open) => !open && closeFormDialog()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{dialogMode === 'edit' ? `Edit ${ROLE_LABELS[role]}` : `Register ${ROLE_LABELS[role]}`}</DialogTitle>
            <DialogDescription>
              {dialogMode === 'edit'
                ? 'Update account details and profile information.'
                : 'Create an account with an auto-generated secure password.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(dialogMode === 'edit' ? onUpdateUser : onCreateUser)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="First name" name="firstName" error={errors.firstName?.message} {...register('firstName', { required: 'Required' })} />
              <FormField label="Last name" name="lastName" error={errors.lastName?.message} {...register('lastName', { required: 'Required' })} />
            </div>
            <FormField label="Email" name="email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
            <FormField label="Phone number" name="phoneNumber" placeholder="+25261XXXXXXX" error={errors.phoneNumber?.message} {...register('phoneNumber', { required: 'Phone number is required' })} />
            {roleFields}
            {dialogMode === 'edit' && (
              <div className="space-y-1.5">
                <Label>Account status</Label>
                <Select defaultValue={editingRow?.user?.isActive ? 'active' : 'inactive'} onValueChange={(v) => setValue('isActive', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {dialogMode === 'create' && (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" className="h-4 w-4 rounded border-gray-300" checked={autoGeneratePassword} onChange={(e) => setAutoGeneratePassword(e.target.checked)} />
                Auto-generate secure password
              </label>
            )}
            {(!autoGeneratePassword || dialogMode === 'edit') && (
              <FormField
                label={dialogMode === 'edit' ? 'New password (optional)' : 'Password'}
                name="password"
                type="password"
                placeholder={dialogMode === 'edit' ? 'Leave blank to keep current password' : ''}
                error={errors.password?.message}
                {...register('password', {
                  required: dialogMode === 'create' && !autoGeneratePassword ? 'Password is required' : false,
                  minLength: { value: 6, message: 'Minimum 6 characters' },
                })}
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeFormDialog}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : dialogMode === 'edit' ? 'Save changes' : 'Create account'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {ROLE_LABELS[role]}</DialogTitle>
            <DialogDescription>
              Permanently remove <strong>{deleteTarget?.user?.firstName} {deleteTarget?.user?.lastName}</strong>?
              Users with medical records cannot be deleted — deactivate them instead.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={onDeleteUser} disabled={submitting}>{submitting ? 'Deleting...' : 'Delete'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!assignTarget} onOpenChange={(open) => !open && setAssignTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Doctor</DialogTitle>
            <DialogDescription>
              Link <strong>{assignTarget?.user?.firstName} {assignTarget?.user?.lastName}</strong> to a doctor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label>Doctor</Label>
            <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
              <SelectTrigger><SelectValue placeholder="Select a doctor" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (unassign)</SelectItem>
                {(doctorsData?.data || []).map((doc) => (
                  <SelectItem key={doc._id} value={doc._id}>
                    Dr. {doc.user?.firstName} {doc.user?.lastName} — {doc.specialization || 'General'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAssignTarget(null)}>Cancel</Button>
            <Button onClick={onAssignDoctor} disabled={submitting}>{submitting ? 'Saving...' : 'Save assignment'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!createdPassword} onOpenChange={(open) => !open && setCreatedPassword(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Account created</DialogTitle>
            <DialogDescription>Share these login details with the user. The password is shown only once.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm">
            <div>
              <p className="text-gray-500">Email</p>
              <p className="font-medium text-gray-900">{createdPassword?.email}</p>
            </div>
            <div>
              <p className="text-gray-500">Temporary password</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 rounded-lg bg-white px-3 py-2 font-mono text-base">{createdPassword?.password}</code>
                <Button type="button" variant="outline" size="icon" onClick={copyPassword}>
                  {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
          <Button className="w-full" onClick={() => setCreatedPassword(null)}>Done</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserRoleManager;

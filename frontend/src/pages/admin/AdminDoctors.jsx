import UserRoleManager from '@/components/admin/UserRoleManager';
import doctorService from '@/services/doctorService';

const AdminDoctors = () => (
  <UserRoleManager
    role="doctor"
    title="Doctor Management"
    description="Register, verify, and manage doctor accounts."
    listService={doctorService}
    detailHeader="Specialization"
    getDetail={(row) => row.specialization || row.hospital || '-'}
    showVerification
  />
);

export default AdminDoctors;

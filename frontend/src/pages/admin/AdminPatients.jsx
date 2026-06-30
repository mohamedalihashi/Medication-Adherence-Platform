import UserRoleManager from '@/components/admin/UserRoleManager';
import patientService from '@/services/patientService';

const AdminPatients = () => (
  <UserRoleManager
    role="patient"
    title="Patient Management"
    description="Register patients, assign a doctor, and manage their accounts."
    listService={patientService}
    detailHeader="Blood Group"
    getDetail={(row) => row.bloodGroup || row.gender || '-'}
    showAssignDoctor
  />
);

export default AdminPatients;

import UserRoleManager from '@/components/admin/UserRoleManager';
import pharmacistService from '@/services/pharmacistService';

const AdminPharmacists = () => (
  <UserRoleManager
    role="pharmacist"
    title="Pharmacist Management"
    description="Register, verify, and manage pharmacist accounts."
    listService={pharmacistService}
    detailHeader="Pharmacy"
    getDetail={(row) => row.pharmacyName || '-'}
    showVerification
  />
);

export default AdminPharmacists;

import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { FullPageSpinner } from '@/components/common/Spinner';
import { useAuth } from '@/hooks/useAuth';

const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'));

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminPatients = lazy(() => import('@/pages/admin/AdminPatients'));
const AdminDoctors = lazy(() => import('@/pages/admin/AdminDoctors'));
const AdminPharmacists = lazy(() => import('@/pages/admin/AdminPharmacists'));
const AdminPharmacyRevenue = lazy(() => import('@/pages/admin/AdminPharmacyRevenue'));
const AdminPrescriptions = lazy(() => import('@/pages/admin/AdminPrescriptions'));
const AdminUsers = lazy(() => import('@/pages/admin/AdminUsers'));
const AdminReports = lazy(() => import('@/pages/admin/AdminReports'));

const DoctorDashboard = lazy(() => import('@/pages/doctor/DoctorDashboard'));
const DoctorPatients = lazy(() => import('@/pages/doctor/DoctorPatients'));
const DoctorPrescriptions = lazy(() => import('@/pages/doctor/DoctorPrescriptions'));
const DoctorAppointments = lazy(() => import('@/pages/doctor/DoctorAppointments'));
const DoctorAdherence = lazy(() => import('@/pages/doctor/DoctorAdherence'));
const DoctorMedications = lazy(() => import('@/pages/doctor/DoctorMedications'));
const DoctorRefills = lazy(() => import('@/pages/doctor/DoctorRefills'));
const DoctorPatientDetail = lazy(() => import('@/pages/doctor/DoctorPatientDetail'));

const PharmacistDashboard = lazy(() => import('@/pages/pharmacist/PharmacistDashboard'));
const PharmacistInventory = lazy(() => import('@/pages/pharmacist/PharmacistInventory'));
const PharmacistRefills = lazy(() => import('@/pages/pharmacist/PharmacistRefills'));
const PharmacistVerify = lazy(() => import('@/pages/pharmacist/PharmacistVerify'));
const PharmacistPayments = lazy(() => import('@/pages/pharmacist/PharmacistPayments'));

const PatientMobileApp = lazy(() => import('@/pages/patient/PatientMobileApp'));

const Profile = lazy(() => import('@/pages/shared/Profile'));
const Settings = lazy(() => import('@/pages/shared/Settings'));
const Notifications = lazy(() => import('@/pages/shared/Notifications'));
const ReportsPage = lazy(() => import('@/pages/shared/ReportsPage'));
const Unauthorized = lazy(() => import('@/pages/shared/Unauthorized'));
const NotFound = lazy(() => import('@/pages/shared/NotFound'));

const HomeRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
};

const sharedRoutes = (role) => (
  <>
    <Route path={`/${role}/profile`} element={<Profile />} />
    <Route path={`/${role}/settings`} element={<Settings />} />
    <Route path={`/${role}/notifications`} element={<Notifications />} />
  </>
);

const App = () => (
  <Suspense fallback={<FullPageSpinner />}>
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/patients" element={<AdminPatients />} />
        <Route path="/admin/doctors" element={<AdminDoctors />} />
        <Route path="/admin/pharmacists" element={<AdminPharmacists />} />
        <Route path="/admin/pharmacy-revenue" element={<AdminPharmacyRevenue />} />
        <Route path="/admin/prescriptions" element={<AdminPrescriptions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        {sharedRoutes('admin')}
      </Route>

      <Route element={<ProtectedRoute roles={['doctor']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/patients" element={<DoctorPatients />} />
        <Route path="/doctor/patients/:id" element={<DoctorPatientDetail />} />
        <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
        <Route path="/doctor/medications" element={<DoctorMedications />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/adherence" element={<DoctorAdherence />} />
        <Route path="/doctor/refills" element={<DoctorRefills />} />
        <Route path="/doctor/reports" element={<ReportsPage title="Doctor Reports" description="Export prescriptions and patient adherence reports." />} />
        {sharedRoutes('doctor')}
      </Route>

      <Route element={<ProtectedRoute roles={['pharmacist']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/pharmacist" element={<PharmacistDashboard />} />
        <Route path="/pharmacist/inventory" element={<PharmacistInventory />} />
        <Route path="/pharmacist/refills" element={<PharmacistRefills />} />
        <Route path="/pharmacist/verify" element={<PharmacistVerify />} />
        <Route path="/pharmacist/payments" element={<PharmacistPayments />} />
        <Route path="/pharmacist/reports" element={<ReportsPage title="Pharmacy Reports" description="Export inventory, refill, and payment reports." />} />
        {sharedRoutes('pharmacist')}
      </Route>

      <Route element={<ProtectedRoute roles={['patient']} />}>
        <Route path="/patient" element={<PatientMobileApp />} />
        <Route path="/patient/*" element={<PatientMobileApp />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default App;

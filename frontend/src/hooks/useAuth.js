import { useAuthContext } from '@/context/AuthContext';

/**
 * Convenience hook exposing auth state and helpers, plus role checks.
 */
export const useAuth = () => {
  const ctx = useAuthContext();
  const { user } = ctx;
  return {
    ...ctx,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isDoctor: user?.role === 'doctor',
    isPharmacist: user?.role === 'pharmacist',
    isPatient: user?.role === 'patient',
  };
};

export default useAuth;

import { Link } from 'react-router-dom';
import AuthLayout from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui/button';

const Register = () => (
  <AuthLayout
    title="Registration by admin only"
    subtitle="New accounts are created by your platform administrator."
  >
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      Self-registration is disabled. If you need access as a patient, doctor, or pharmacist,
      please contact your administrator to have an account created for you.
    </div>
    <Button asChild className="mt-6 w-full">
      <Link to="/login">Back to sign in</Link>
    </Button>
  </AuthLayout>
);

export default Register;

import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Unauthorized = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
      <ShieldAlert className="h-8 w-8 text-red-500" />
    </div>
    <h1 className="text-2xl font-bold text-gray-900">Access denied</h1>
    <p className="mt-2 max-w-sm text-sm text-gray-500">
      You don&apos;t have permission to view this page. Please contact your administrator if you believe this is a
      mistake.
    </p>
    <Button asChild className="mt-6">
      <Link to="/">Go home</Link>
    </Button>
  </div>
);

export default Unauthorized;

import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
    <p className="text-6xl font-bold text-primary">404</p>
    <h1 className="mt-2 text-2xl font-bold text-gray-900">Page not found</h1>
    <p className="mt-2 max-w-sm text-sm text-gray-500">
      The page you&apos;re looking for doesn&apos;t exist or has been moved.
    </p>
    <Button asChild className="mt-6">
      <Link to="/">Go home</Link>
    </Button>
  </div>
);

export default NotFound;

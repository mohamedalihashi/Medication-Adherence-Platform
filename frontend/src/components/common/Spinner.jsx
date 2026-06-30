import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const Spinner = ({ className, size = 24 }) => (
  <Loader2 className={cn('animate-spin text-primary', className)} size={size} />
);

export const FullPageSpinner = () => (
  <div className="flex h-screen w-full items-center justify-center bg-background">
    <Spinner size={40} />
  </div>
);

export default Spinner;

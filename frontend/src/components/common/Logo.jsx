import { HeartPulse } from 'lucide-react';
import { cn } from '@/lib/utils';

const Logo = ({ className, showText = true }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
      <HeartPulse className="h-5 w-5" />
    </div>
    {showText && (
      <div className="leading-tight">
        <p className="text-sm font-bold text-gray-900">MedAdhere</p>
        <p className="text-[10px] text-gray-500">Adherence Platform</p>
      </div>
    )}
  </div>
);

export default Logo;

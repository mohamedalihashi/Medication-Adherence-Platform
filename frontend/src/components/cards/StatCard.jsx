import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const TONES = {
  emerald: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  slate: 'bg-slate-100 text-slate-600',
};

const StatCard = ({ label, value, icon: Icon, tone = 'emerald', hint }) => (
  <Card className="hover:shadow-md">
    <CardContent className="flex items-center gap-4 p-6">
      {Icon && (
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', TONES[tone])}>
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {hint && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
    </CardContent>
  </Card>
);

export default StatCard;

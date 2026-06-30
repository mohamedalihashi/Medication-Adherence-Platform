import { UserPlus, FileText, RefreshCw, Package } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { formatDateTime } from '@/lib/utils';

const ICONS = {
  user_registered: UserPlus,
  prescription_created: FileText,
  refill_requested: RefreshCw,
  medicine_dispensed: Package,
};

const ActivityCard = ({ title = 'Recent Activity', items = [] }) => (
  <Card className="hover:shadow-md">
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">No recent activity</p>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => {
            const Icon = ICONS[item.type] || FileText;
            return (
              <li key={item.id} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-900">{item.message}</p>
                  <p className="text-xs text-gray-400">{formatDateTime(item.at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </CardContent>
  </Card>
);

export default ActivityCard;

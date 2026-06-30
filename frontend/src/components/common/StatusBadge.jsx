import { Badge } from '@/components/ui/badge';

const VARIANT_MAP = {
  active: 'success',
  completed: 'success',
  approved: 'success',
  ready: 'info',
  dispensed: 'success',
  confirmed: 'info',
  scheduled: 'info',
  pending: 'warning',
  rejected: 'destructive',
  cancelled: 'destructive',
  failed: 'destructive',
  expired: 'secondary',
  inactive: 'secondary',
  low: 'warning',
  warning: 'warning',
  no_show: 'destructive',
};

const StatusBadge = ({ status }) => {
  const label = String(status || '').replace(/_/g, ' ');
  return <Badge variant={VARIANT_MAP[status] || 'secondary'} className="capitalize">{label}</Badge>;
};

export default StatusBadge;

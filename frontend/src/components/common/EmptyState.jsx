import { Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description,
  actionLabel,
  actionTo,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 px-6 py-12 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
      <Icon className="h-6 w-6 text-gray-400" />
    </div>
    <p className="text-sm font-medium text-gray-900">{title}</p>
    {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    {actionLabel && actionTo && (
      <Button asChild className="mt-4" size="sm">
        <Link to={actionTo}>{actionLabel}</Link>
      </Button>
    )}
    {actionLabel && onAction && (
      <Button className="mt-4" size="sm" onClick={onAction}>{actionLabel}</Button>
    )}
  </div>
);

export default EmptyState;

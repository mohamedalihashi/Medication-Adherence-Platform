import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const DashboardEmptyState = ({ title, description, actionLabel, actionTo, onAction, icon }) => (
  <div className="space-y-4">
    <EmptyState icon={icon} title={title} description={description} />
    {(actionLabel && actionTo) && (
      <div className="flex justify-center">
        <Button asChild>
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      </div>
    )}
    {actionLabel && onAction && (
      <div className="flex justify-center">
        <Button onClick={onAction}>{actionLabel}</Button>
      </div>
    )}
  </div>
);

export default DashboardEmptyState;

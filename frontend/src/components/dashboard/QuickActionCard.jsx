import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const QuickActionCard = ({ title = 'Quick Actions', actions = [] }) => (
  <Card className="hover:shadow-md">
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent className="grid gap-2 sm:grid-cols-2">
      {actions.map(({ label, icon: Icon, to, onClick, variant = 'outline' }) =>
        to ? (
          <Button key={label} asChild variant={variant} className="justify-start gap-2">
            <Link to={to}>
              {Icon && <Icon className="h-4 w-4" />}
              {label}
            </Link>
          </Button>
        ) : (
          <Button key={label} variant={variant} className="justify-start gap-2" onClick={onClick}>
            {Icon && <Icon className="h-4 w-4" />}
            {label}
          </Button>
        )
      )}
    </CardContent>
  </Card>
);

export default QuickActionCard;

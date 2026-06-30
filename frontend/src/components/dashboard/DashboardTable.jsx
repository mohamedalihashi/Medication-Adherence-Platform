import DataTable from '@/components/tables/DataTable';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const DashboardTable = ({ title, columns, data, loading, emptyTitle = 'No records found', actions }) => (
  <Card className="hover:shadow-md">
    {(title || actions) && (
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        {title && <CardTitle>{title}</CardTitle>}
        {actions}
      </CardHeader>
    )}
    <CardContent className={title ? '' : 'pt-6'}>
      <DataTable columns={columns} data={data} loading={loading} emptyMessage={emptyTitle} />
    </CardContent>
  </Card>
);

export default DashboardTable;

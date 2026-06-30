import { cn } from '@/lib/utils';

export const Skeleton = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-gray-200/80', className)} />
);

export const StatCardSkeleton = () => (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-16" />
      </div>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <Skeleton className="mb-4 h-5 w-40" />
    <Skeleton className="h-72 w-full" />
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <Skeleton className="mb-4 h-5 w-48" />
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartSkeleton />
      <ChartSkeleton />
    </div>
    <TableSkeleton />
  </div>
);

export default DashboardSkeleton;

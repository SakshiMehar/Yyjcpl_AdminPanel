import { BarChart3 } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States';
import type { ApiError } from '@/types';
import { cn } from '@/utils/cn';

interface ChartCardProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  loading?: boolean;
  error?: ApiError;
  onRetry?: () => void;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Plot height in px. */
  height?: number;
  /** Let the content set its own height (for charts with a fixed-size plot, e.g. donut + legend). */
  autoHeight?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Card wrapper for every chart – consistent header and loading / empty / error states. */
export function ChartCard({ title, description, action, loading, error, onRetry, empty, emptyTitle = 'No data for this period', emptyDescription, height = 280, autoHeight, className, children }: ChartCardProps) {
  let content: React.ReactNode = children;
  if (error) content = <ErrorState message={error.message} onRetry={onRetry} className="py-8" />;
  else if (loading) content = <Skeleton className="h-full w-full rounded-lg" />;
  else if (empty) content = <EmptyState icon={BarChart3} title={emptyTitle} description={emptyDescription} className="py-8" />;

  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <CardHeader title={title} description={description} action={action} />
      <div className="min-w-0 flex-1 p-4 sm:p-5" style={{ minHeight: height }}>
        <div className="h-full w-full" style={autoHeight && !loading && !error && !empty ? undefined : { height }}>
          {content}
        </div>
      </div>
    </Card>
  );
}

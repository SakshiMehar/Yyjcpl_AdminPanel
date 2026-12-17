import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/common/States';
import { ROUTES } from '@/routes/paths';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for doesn't exist or has been moved."
      className="card py-20"
      action={
        <Link to={ROUTES.dashboard} className="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
          Go to dashboard
        </Link>
      }
    />
  );
}

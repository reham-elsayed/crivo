import { ArrowLeft, Construction, LogIn } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '../../components/ui/Card';
import type { UserRole } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../context/authUtils';
import { useAuth } from '../../context/useAuth';

export interface RoutePlaceholderPageProps {
  title: string;
  description: string;
  role: UserRole;
}

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Organization Admin',
  mentor: 'Mentor',
  student: 'Student',
  guest: 'Guest',
};

export function RoutePlaceholderPage({
  title,
  description,
  role,
}: RoutePlaceholderPageProps) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const homePath = isAuthenticated && user ? getDashboardPathForRole(user.role) : '/login';
  const officePath =
    role === 'admin' || role === 'mentor' || role === 'student' || role === 'super_admin'
      ? `/${role === 'super_admin' ? 'super-admin' : role}/office`
      : '/office';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-4">
      <Card variant="default">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-surface-primary text-text-primary">
                <Construction className="size-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-text-black">
                  {title}
                </h1>
                <p className="text-xs text-text-disabled">
                  Route: <code className="font-mono text-text-secondary">{location.pathname}</code>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="surface-primary">{ROLE_LABELS[role]}</Badge>
              <Badge variant="status-info">In Development</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-text-black">
            {description}
          </p>

          {isAuthenticated && user && (
            <div className="rounded-lg border border-border-subtle bg-surface-elevated px-4 py-3 text-xs text-text-disabled">
              Signed in as{' '}
              <span className="font-semibold text-text-black">{user.name}</span>{' '}
              ({user.email}) · Organization:{' '}
              <span className="font-medium text-text-black">{user.organization}</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(homePath)}
          >
            <ArrowLeft className="mr-1.5 size-4" />
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Sign In'}
          </Button>

          {isAuthenticated && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(officePath)}
            >
              <LogIn className="mr-1.5 size-4" />
              Enter Virtual Office
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

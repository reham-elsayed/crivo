import type { ReactNode } from 'react';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import type { PermissionKey, UserRole } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../context/authUtils';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requiredPermission?: PermissionKey;
  redirectTo?: string;
  children?: ReactNode;
}

function BootstrappingLoader() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-bg-default px-4">
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border-subtle bg-surface-default px-8 py-6 shadow-md">
        <div className="size-8 animate-spin rounded-full border-3 border-surface-primary border-t-brand-primary" />
        <p className="font-sans text-sm font-medium text-text-black">
          Restoring your workspace session...
        </p>
      </div>
    </div>
  );
}

function AccessDeniedView({
  role,
  requiredPermission,
  attemptedPath,
}: {
  role: UserRole;
  requiredPermission?: PermissionKey;
  attemptedPath: string;
}) {
  const navigate = useNavigate();
  const fallbackPath = role === 'guest' ? '/office' : getDashboardPathForRole(role);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-bg-default px-4 py-10">
      <Card variant="default" className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-10 items-center justify-center rounded-lg bg-status-error-subtle text-status-error">
                <ShieldAlert className="size-5" />
              </div>
              <h1 className="font-display text-lg font-bold text-text-black">
                Access Denied
              </h1>
            </div>
            <Badge variant="status-error">{role}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-sm leading-relaxed text-text-disabled">
            Your current account role does not have permission to view{' '}
            <code className="font-mono text-text-black">{attemptedPath}</code>.
          </p>
          {requiredPermission && (
            <div className="rounded-lg border border-border-subtle bg-surface-elevated px-3 py-2 text-xs text-text-disabled">
              Missing permission:{' '}
              <code className="font-mono font-medium text-text-black">
                {requiredPermission}
              </code>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(fallbackPath, { replace: true })}
          >
            <ArrowLeft className="mr-1.5 size-4" />
            {role === 'guest' ? 'Return to Virtual Office' : 'Go to My Dashboard'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/login')}
          >
            <LogIn className="mr-1.5 size-4" />
            Switch Account
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

/**
 * Guards routes by session bootstrapping, authentication status,
 * allowed roles, and optional fine-grained permission keys.
 */
export function ProtectedRoute({
  allowedRoles,
  requiredPermission,
  redirectTo = '/login',
  children,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isBootstrapping, hasPermission } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <BootstrappingLoader />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  const roleAllowed = !allowedRoles || allowedRoles.includes(user.role);
  const permissionAllowed = !requiredPermission || hasPermission(requiredPermission);

  if (!roleAllowed || !permissionAllowed) {
    return (
      <AccessDeniedView
        role={user.role}
        requiredPermission={!permissionAllowed ? requiredPermission : undefined}
        attemptedPath={location.pathname}
      />
    );
  }

  return children ? <>{children}</> : <Outlet />;
}

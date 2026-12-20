import {
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { getDashboardPathForRole } from '../../context/authUtils';
import { useAuth } from '../../context/useAuth';
import type { UserRole } from '../../context/AuthContext';

interface FormErrors {
  identifier?: string;
  password?: string;
}

const DEMO_ROLE_OPTIONS: Array<{
  role: Exclude<UserRole, 'guest'>;
  label: string;
  sublabel: string;
  icon: typeof ShieldCheck;
}> = [
  {
    role: 'admin',
    label: 'Admin',
    sublabel: 'Sara Al-Amri',
    icon: ShieldCheck,
  },
  {
    role: 'mentor',
    label: 'Mentor',
    sublabel: 'Yusuf Adel',
    icon: UserCheck,
  },
  {
    role: 'student',
    label: 'Student',
    sublabel: 'Laila Mansour',
    icon: GraduationCap,
  },
];

function validateIdentifier(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Email or phone number is required.';
  const looksLikeEmail = trimmed.includes('@');
  if (looksLikeEmail) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      return 'Enter a valid email address.';
    }
    return undefined;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8) {
    return 'Enter a valid email or at least 8 phone digits.';
  }
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return undefined;
}

export function LoginPage() {
  const { login, loginAsRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { unauthorized?: boolean } | null;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ identifier?: boolean; password?: boolean }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {
      identifier: validateIdentifier(identifier),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    setTouched({ identifier: true, password: true });

    if (nextErrors.identifier || nextErrors.password) {
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticated = await login({ identifier, password });
      const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(fromPath || getDashboardPathForRole(authenticated.role), { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: Exclude<UserRole, 'guest'>) => {
    const authenticated = await loginAsRole(role);
    navigate(getDashboardPathForRole(authenticated.role), { replace: true });
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in with your email or phone number to access your Cirvo workspace."
      footer={
        <p className="text-center text-xs leading-5 text-text-disabled">
          Don&apos;t have a workspace yet?{' '}
          <Link
            to="/register"
            className="font-semibold text-text-link hover:text-text-link-hover"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {routeState?.unauthorized && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-status-error/30 bg-status-error-subtle px-3.5 py-3 text-sm text-text-on-error"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            You do not have permission for that route. Sign in with an
            authorized role below.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Input
          label="Email or phone number"
          type="text"
          autoComplete="username"
          placeholder="sara@cirvo.app or +966 50 123 4567"
          value={identifier}
          onChange={(e) => {
            const val = e.target.value;
            setIdentifier(val);
            if (touched.identifier) {
              setErrors((prev) => ({ ...prev, identifier: validateIdentifier(val) }));
            }
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, identifier: true }));
            setErrors((prev) => ({
              ...prev,
              identifier: validateIdentifier(identifier),
            }));
          }}
          error={errors.identifier}
          leftIcon={<Mail className="size-4" />}
        />

        <div className="flex flex-col gap-2">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              const val = e.target.value;
              setPassword(val);
              if (touched.password) {
                setErrors((prev) => ({ ...prev, password: validatePassword(val) }));
              }
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, password: true }));
              setErrors((prev) => ({
                ...prev,
                password: validatePassword(password),
              }));
            }}
            error={errors.password}
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="cursor-pointer text-icon-disabled transition-colors hover:text-text-black"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-text-link transition-colors hover:text-text-link-hover"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full"
        >
          Sign in
        </Button>
      </form>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
        <span className="text-xs font-medium text-text-disabled">
          Or quick demo access
        </span>
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
      </div>

      {/* Quick Demo-Role Buttons */}
      <Card variant="elevated" className="border-border-subtle p-4 shadow-none">
        <p className="mb-3 text-xs font-semibold text-text-black">
          Instant demo role sign-in
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {DEMO_ROLE_OPTIONS.map(({ role, label, sublabel, icon: Icon }) => (
            <Button
              key={role}
              type="button"
              variant="outline"
              size="md"
              onClick={() => handleDemoLogin(role)}
              leftIcon={<Icon className="size-4 text-brand-primary" />}
              className="h-auto flex-col items-start gap-0.5 px-3 py-2.5 text-left"
            >
              <span className="text-xs font-bold text-text-black">{label}</span>
              <span className="text-caption-1 font-normal text-text-disabled">
                {sublabel}
              </span>
            </Button>
          ))}
        </div>
      </Card>
    </AuthShell>
  );
}

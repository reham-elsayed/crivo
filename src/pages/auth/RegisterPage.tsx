import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { getDashboardPathForRole } from '../../context/authUtils';
import { useAuth } from '../../context/useAuth';

interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

function validateRegister(values: RegisterValues): RegisterErrors {
  const errs: RegisterErrors = {};

  if (!values.fullName.trim()) {
    errs.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length < 2) {
    errs.fullName = 'Full name must be at least 2 characters.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim()) {
    errs.email = 'Work email is required.';
  } else if (!emailPattern.test(values.email.trim())) {
    errs.email = 'Enter a valid email address.';
  }

  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errs.phone = 'Phone number is required.';
  } else if (phoneDigits.length < 8) {
    errs.phone = 'Enter a valid phone number (at least 8 digits).';
  }

  if (!values.organization.trim()) {
    errs.organization = 'Organization or workspace name is required.';
  }

  if (!values.password) {
    errs.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errs.password = 'Password must be at least 8 characters.';
  }

  if (!values.confirmPassword) {
    errs.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errs.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errs.acceptedTerms = 'You must agree to the Terms and Privacy policy.';
  }

  return errs;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<RegisterValues>({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const updateField = <K extends keyof RegisterValues>(
    key: K,
    nextValue: RegisterValues[K],
  ) => {
    const nextValues = { ...values, [key]: nextValue };
    setValues(nextValues);
    if (submitted) {
      setErrors(validateRegister(nextValues));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const nextErrors = validateRegister(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const created = await register({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      organization: values.organization,
      password: values.password,
      role: 'admin',
    });

    navigate(getDashboardPathForRole(created.role), { replace: true });
  };

  return (
    <AuthShell
      title="Create your workspace"
      description="Set up your organization account to manage mentors, cohorts, and live rooms."
      topSlot={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-link hover:text-text-link-hover"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      }
      footer={
        <p className="text-center text-xs leading-5 text-text-disabled">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-text-link hover:text-text-link-hover"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Sara Al-Amri"
          value={values.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
          error={errors.fullName}
          leftIcon={<User className="size-4" />}
        />

        <Input
          label="Work email"
          type="email"
          autoComplete="email"
          placeholder="sara@organization.com"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="size-4" />}
        />

        <Input
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+966 50 123 4567"
          value={values.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          error={errors.phone}
          leftIcon={<Phone className="size-4" />}
        />

        <Input
          label="Organization name"
          type="text"
          placeholder="Mentorship HQ"
          value={values.organization}
          onChange={(e) => updateField('organization', e.target.value)}
          error={errors.organization}
          leftIcon={<Building2 className="size-4" />}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={values.password}
          onChange={(e) => updateField('password', e.target.value)}
          error={errors.password}
          helperText={!errors.password ? 'Use at least 8 characters.' : undefined}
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

        <Input
          label="Confirm password"
          type={showConfirm ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          onChange={(e) => updateField('confirmPassword', e.target.value)}
          error={errors.confirmPassword}
          leftIcon={<Lock className="size-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="cursor-pointer text-icon-disabled transition-colors hover:text-text-black"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />

        <div className="flex flex-col gap-1 pt-1">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-text-black">
            <input
              type="checkbox"
              checked={values.acceptedTerms}
              onChange={(e) => updateField('acceptedTerms', e.target.checked)}
              className="size-4 rounded-sm border-border-default accent-brand-primary"
            />
            <span>I agree to the Terms and Privacy policy</span>
          </label>
          {errors.acceptedTerms && (
            <p role="alert" className="text-xs font-medium text-status-error">
              {errors.acceptedTerms}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" className="mt-2 w-full">
          Create workspace
        </Button>
      </form>
    </AuthShell>
  );
}

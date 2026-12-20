import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

type RecoveryStep = 'request' | 'verify' | 'success';

function validateContact(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Email or phone number is required.';
  if (trimmed.includes('@')) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(trimmed) ? undefined : 'Enter a valid email address.';
  }
  return trimmed.replace(/\D/g, '').length >= 8
    ? undefined
    : 'Enter a valid email or at least 8 phone digits.';
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<RecoveryStep>('request');
  const [contact, setContact] = useState('');
  const [contactError, setContactError] = useState<string | undefined>();

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState<string | undefined>();
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [showPassword, setShowPassword] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleRequestSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const err = validateContact(contact);
    setContactError(err);
    if (err) return;
    setStep('verify');
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (otpError) setOtpError(undefined);

    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    const next = [0, 1, 2, 3].map((idx) => pasted[idx] ?? '');
    setOtpDigits(next);
    setOtpError(undefined);
    const focusIndex = Math.min(pasted.length, 3);
    otpRefs.current[focusIndex]?.focus();
  };

  const handleVerifySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = otpDigits.join('');
    const nextOtpError =
      code.length < 4 ? 'Enter the 4-digit verification code.' : undefined;
    const nextPassError =
      !newPassword
        ? 'New password is required.'
        : newPassword.length < 8
          ? 'Password must be at least 8 characters.'
          : undefined;

    setOtpError(nextOtpError);
    setPasswordError(nextPassError);

    if (nextOtpError || nextPassError) return;
    setStep('success');
  };

  if (step === 'success') {
    return (
      <AuthShell
        title="Password updated"
        description="Your password has been reset cleanly. You can now sign in to your Cirvo workspace."
        topSlot={
          <div className="flex size-10 items-center justify-center rounded-lg bg-status-success-subtle text-status-success">
            <CheckCircle2 className="size-5" />
          </div>
        }
      >
        <Button
          type="button"
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => navigate('/login', { replace: true })}
        >
          Back to sign in
        </Button>
      </AuthShell>
    );
  }

  if (step === 'verify') {
    return (
      <AuthShell
        title="Verify & reset password"
        description={`Enter the 4-digit code sent to ${contact} and choose a new password.`}
        topSlot={
          <button
            type="button"
            onClick={() => setStep('request')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-text-link hover:text-text-link-hover"
          >
            <ArrowLeft className="size-4" />
            Change email or phone
          </button>
        }
      >
        <form onSubmit={handleVerifySubmit} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-text-black">
              Verification code
            </span>
            <div className="flex items-center gap-3">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Verification digit ${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className={[
                    'size-16 rounded-md border bg-surface-default text-center font-display text-2xl font-bold text-text-black transition-colors',
                    'focus:outline-none focus:ring-2',
                    otpError
                      ? 'border-status-error focus:border-status-error focus:ring-status-error/15'
                      : 'border-border-default focus:border-border-focused focus:ring-border-focused/15',
                  ].join(' ')}
                />
              ))}
            </div>
            {otpError ? (
              <p role="alert" className="text-xs font-medium text-status-error">
                {otpError}
              </p>
            ) : (
              <p className="text-xs text-text-disabled">
                Demo mode: enter any 4 digits (e.g. 1234).
              </p>
            )}
          </div>

          <Input
            label="New password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (passwordError) {
                setPasswordError(
                  e.target.value.length >= 8
                    ? undefined
                    : 'Password must be at least 8 characters.',
                );
              }
            }}
            error={passwordError}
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

          <Button type="submit" variant="primary" size="lg" className="w-full">
            Reset password
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      description="Enter the email or phone number linked to your account and we will send a 4-digit verification code."
      topSlot={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-link hover:text-text-link-hover"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleRequestSubmit} noValidate className="flex flex-col gap-5">
        <Input
          label="Email or phone number"
          type="text"
          autoComplete="username"
          placeholder="sara@cirvo.app or +966 50 123 4567"
          value={contact}
          onChange={(e) => {
            setContact(e.target.value);
            if (contactError) {
              setContactError(validateContact(e.target.value));
            }
          }}
          error={contactError}
          leftIcon={<Mail className="size-4" />}
        />

        <Button type="submit" variant="primary" size="lg" className="w-full">
          Send verification code
        </Button>
      </form>
    </AuthShell>
  );
}

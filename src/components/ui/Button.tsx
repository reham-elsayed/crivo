import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-primary text-text-inverse hover:bg-brand-primary-hover active:bg-brand-primary-pressed disabled:bg-brand-primary-disabled',
  secondary:
    'bg-brand-secondary text-text-inverse hover:bg-brand-secondary-hover active:bg-brand-secondary-pressed disabled:bg-brand-secondary-disabled',
  outline:
    'border border-border-default bg-surface-default text-text-black hover:bg-action-ghost-hover hover:border-border-strong active:bg-action-ghost-pressed disabled:border-border-disabled disabled:text-text-disabled disabled:bg-surface-default',
  ghost:
    'bg-transparent text-text-primary hover:bg-action-ghost-hover active:bg-action-ghost-pressed disabled:text-text-disabled',
  destructive:
    'bg-status-error text-text-inverse hover:bg-status-error-hover active:bg-status-error-pressed disabled:bg-brand-primary-disabled',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-base',
};

function LoadingSpinner() {
  return (
    <svg
      className="size-4 shrink-0 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
      />
    </svg>
  );
}

/**
 * Reusable button primitive styled strictly with Cirvo `@theme` tokens.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={[
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-sans font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0 items-center">{rightIcon}</span>
      )}
    </button>
  );
}

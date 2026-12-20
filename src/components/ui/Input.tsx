import { useId } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface InputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

/**
 * Form input primitive with label, helper/error messaging, and icon slots.
 */
export function Input({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  id,
  disabled = false,
  className = '',
  containerClassName = '',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  const describedBy = hasError
    ? errorId
    : helperText
      ? helperId
      : undefined;

  return (
    <div className={['flex flex-col gap-1.5', containerClassName].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-semibold text-text-black"
        >
          {label}
        </label>
      )}

      <div
        className={[
          'flex h-12 items-center gap-2 rounded-md border bg-surface-default px-3.5 transition-colors',
          hasError
            ? 'border-status-error focus-within:border-status-error focus-within:ring-2 focus-within:ring-status-error/15'
            : 'border-border-default focus-within:border-border-focused focus-within:ring-2 focus-within:ring-border-focused/15',
          disabled
            ? 'cursor-not-allowed border-border-disabled bg-bg-subtle'
            : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {leftIcon && (
          <span
            className={[
              'inline-flex shrink-0 items-center',
              hasError ? 'text-status-error' : 'text-icon-disabled',
            ].join(' ')}
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          className={[
            'min-w-0 flex-1 bg-transparent font-sans text-sm text-text-black placeholder:text-text-disabled',
            'focus:outline-none disabled:cursor-not-allowed disabled:text-text-disabled',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {rightIcon && (
          <span
            className={[
              'inline-flex shrink-0 items-center',
              hasError ? 'text-status-error' : 'text-icon-disabled',
            ].join(' ')}
          >
            {rightIcon}
          </span>
        )}
      </div>

      {hasError ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-status-error">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="text-xs text-text-disabled">
            {helperText}
          </p>
        )
      )}
    </div>
  );
}

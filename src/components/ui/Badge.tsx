import type { ComponentPropsWithoutRef } from 'react';

export type BadgeVariant =
  | 'status-success'
  | 'status-warning'
  | 'status-error'
  | 'status-info'
  | 'surface-primary'
  | 'surface-secondary';

export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const VARIANT_CLASSES: Record<BadgeVariant, { container: string; dot: string }> = {
  'status-success': {
    container: 'bg-status-success-subtle text-text-on-success',
    dot: 'bg-status-success',
  },
  'status-warning': {
    container: 'bg-status-warning-subtle text-text-on-warning',
    dot: 'bg-status-warning',
  },
  'status-error': {
    container: 'bg-status-error-subtle text-text-on-error',
    dot: 'bg-status-error',
  },
  'status-info': {
    container: 'bg-status-info-subtle text-text-on-info',
    dot: 'bg-status-info',
  },
  'surface-primary': {
    container: 'bg-surface-primary text-text-primary',
    dot: 'bg-brand-primary',
  },
  'surface-secondary': {
    container: 'bg-surface-secondary text-text-secondary',
    dot: 'bg-brand-secondary',
  },
};

/**
 * Status pill badge matching the Cirvo Figma `Status pill` primitive.
 */
export function Badge({
  variant = 'status-info',
  dot = true,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 font-sans text-xs font-medium whitespace-nowrap',
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {dot && <span className={['size-1.5 shrink-0 rounded-pill', styles.dot].join(' ')} aria-hidden="true" />}
      {children}
    </span>
  );
}

import type { ComponentPropsWithoutRef } from 'react';

export type CardVariant = 'default' | 'elevated' | 'dark';

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  variant?: CardVariant;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'bg-surface-default text-text-black border border-border-subtle shadow-xs',
  elevated: 'bg-surface-elevated text-text-black border border-border-subtle shadow-md',
  dark: 'bg-surface-card bg-linear-to-br from-surface-card to-surface-card-linear text-text-inverse border border-border-strong/30 shadow-lg',
};

/**
 * Container card primitive supporting default, elevated, and dark gradient surfaces.
 */
export function Card({
  variant = 'default',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={['rounded-lg overflow-hidden', VARIANT_CLASSES[variant], className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export type CardHeaderProps = ComponentPropsWithoutRef<'div'>;

export function CardHeader({ className = '', children, ...props }: CardHeaderProps) {
  return (
    <div
      className={['flex flex-col gap-1.5 px-6 pt-6 pb-4', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export type CardContentProps = ComponentPropsWithoutRef<'div'>;

export function CardContent({ className = '', children, ...props }: CardContentProps) {
  return (
    <div className={['px-6 py-2', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </div>
  );
}

export type CardFooterProps = ComponentPropsWithoutRef<'div'>;

export function CardFooter({ className = '', children, ...props }: CardFooterProps) {
  return (
    <div
      className={['flex items-center gap-3 px-6 pt-4 pb-6', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

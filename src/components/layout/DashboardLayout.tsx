import { useState } from 'react';
import type { ReactNode } from 'react';
import { Badge } from '../ui/Badge';
import type { BadgeVariant } from '../ui/Badge';
import { Button } from '../ui/Button';
import type { ButtonVariant } from '../ui/Button';
import { Input } from '../ui/Input';

export interface NavItem {
  label: string;
  path: string;
  icon?: ReactNode;
  badge?: string | number;
  badgeVariant?: BadgeVariant;
  group?: string;
}

export interface DashboardUser {
  name: string;
  role?: string;
  initials?: string;
  avatarUrl?: string;
  avatarTone?: 'primary' | 'secondary';
}

export interface DashboardOrganization {
  name: string;
  subtitle?: string;
  initials?: string;
}

export interface DashboardStatusChip {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
}

export interface DashboardSidebarStatus {
  title: string;
  description?: string;
  tone?: 'success' | 'warning' | 'error' | 'info' | 'primary';
}

export interface DashboardLayoutProps {
  navItems: NavItem[];
  user: DashboardUser;
  children: ReactNode;
  activePath?: string;
  onNavigate?: (path: string) => void;
  title?: string;
  subtitle?: string;
  organization?: DashboardOrganization;
  onOrganizationClick?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;
  statusChip?: DashboardStatusChip;
  primaryActionLabel?: string;
  primaryActionIcon?: ReactNode;
  primaryActionVariant?: 'gradient' | ButtonVariant;
  onPrimaryAction?: () => void;
  headerLeft?: ReactNode;
  headerActions?: ReactNode;
  sidebarStatus?: DashboardSidebarStatus;
  sidebarFooter?: ReactNode;
  showSidebarUser?: boolean;
  showHeaderUser?: boolean;
  onSignOut?: () => void;
  onNotificationsClick?: () => void;
  notificationCount?: number;
  onThemeToggle?: () => void;
  className?: string;
}

const SIDEBAR_STATUS_DOT_CLASSES: Record<
  NonNullable<DashboardSidebarStatus['tone']>,
  string
> = {
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  error: 'bg-status-error',
  info: 'bg-status-info',
  primary: 'bg-brand-primary',
};

const AVATAR_TONE_CLASSES: Record<
  NonNullable<DashboardUser['avatarTone']>,
  string
> = {
  primary: 'bg-surface-primary text-text-primary',
  secondary: 'bg-surface-secondary text-text-secondary',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function CirvoLogo() {
  return (
    <div className="flex items-center gap-2.5 px-1">
      <svg
        className="size-8 shrink-0"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="cirvo-logo-grad"
            x1="2"
            y1="2"
            x2="30"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="var(--color-brand-purple)" />
            <stop offset="50%" stopColor="var(--color-brand-cyan)" />
            <stop offset="100%" stopColor="var(--color-brand-blue)" />
          </linearGradient>
        </defs>
        <path
          d="M16 3C8.82 3 3 8.82 3 16s5.82 13 13 13c4.47 0 8.42-2.26 10.76-5.7l-4.24-2.83A7.98 7.98 0 0 1 16 24a8 8 0 1 1 6.52-12.63l4.24-2.83A12.97 12.97 0 0 0 16 3Z"
          fill="url(#cirvo-logo-grad)"
        />
        <circle cx="24" cy="16" r="3" fill="var(--color-brand-blue)" />
      </svg>
      <span className="font-display text-2xl font-bold tracking-tight text-text-black">
        cirvo
      </span>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path
        d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path
        d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path
        d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function ChevronsUpDownIcon() {
  return (
    <svg
      className="size-4 shrink-0 text-text-disabled"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path
        d="m7 15 5 5 5-5M7 9l5-5 5 5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface UserAvatarProps {
  user: DashboardUser;
}

function UserAvatar({ user }: UserAvatarProps) {
  const initials = user.initials ?? getInitials(user.name);
  const toneClass = AVATAR_TONE_CLASSES[user.avatarTone ?? 'primary'];

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className="size-9 shrink-0 rounded-pill object-cover"
      />
    );
  }
  return (
    <div
      className={[
        'flex size-9 shrink-0 items-center justify-center rounded-pill font-display text-xs font-bold',
        toneClass,
      ].join(' ')}
    >
      {initials}
    </div>
  );
}

/**
 * Reusable dashboard shell supporting Admin, Mentor, and Student header/sidebar variants
 * via props, built strictly with Cirvo `@theme` tokens and `src/components/ui/` primitives.
 */
export function DashboardLayout({
  navItems,
  user,
  children,
  activePath,
  onNavigate,
  title = 'Dashboard',
  subtitle,
  organization,
  onOrganizationClick,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search members, sessions…',
  showSearch = true,
  statusChip,
  primaryActionLabel,
  primaryActionIcon,
  primaryActionVariant = 'gradient',
  onPrimaryAction,
  headerLeft,
  headerActions,
  sidebarStatus,
  sidebarFooter,
  showSidebarUser = true,
  showHeaderUser = true,
  onSignOut,
  onNotificationsClick,
  notificationCount,
  onThemeToggle,
  className = '',
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (path: string) => {
    onNavigate?.(path);
    setMobileOpen(false);
  };

  // Group items preserving original order when `group` headings change
  const groupedSections: Array<{ group?: string; items: NavItem[] }> = [];
  for (const item of navItems) {
    const lastSection = groupedSections[groupedSections.length - 1];
    if (lastSection && lastSection.group === item.group) {
      lastSection.items.push(item);
    } else {
      groupedSections.push({ group: item.group, items: [item] });
    }
  }

  const orgCardContent = (
    <>
      <div className="flex size-8.5 shrink-0 items-center justify-center rounded-pill bg-surface-primary font-display text-xs font-bold text-text-primary">
        {organization?.initials ?? (organization ? getInitials(organization.name) : '')}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-text-black">
          {organization?.name}
        </p>
        {organization?.subtitle && (
          <p className="truncate text-xs text-text-disabled">
            {organization.subtitle}
          </p>
        )}
      </div>
      <ChevronsUpDownIcon />
    </>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-4 px-4 py-6">
      <div className="flex flex-col gap-3 overflow-y-auto">
        <CirvoLogo />

        {organization &&
          (onOrganizationClick ? (
            <button
              type="button"
              onClick={onOrganizationClick}
              className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-border-subtle bg-surface-default p-2.5 text-left transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused"
            >
              {orgCardContent}
            </button>
          ) : (
            <div className="mt-1 flex w-full items-center gap-2.5 rounded-lg border border-border-subtle bg-surface-default p-2.5 text-left">
              {orgCardContent}
            </div>
          ))}

        <nav aria-label="Primary navigation" className="mt-1 flex flex-col gap-1">
          {groupedSections.map((section, sectionIdx) => (
            <div
              key={section.group ?? `section-${sectionIdx}`}
              className="flex flex-col gap-1"
            >
              {section.group && (
                <p className="px-3 pt-3 pb-1 text-xs font-semibold text-text-black">
                  {section.group}
                </p>
              )}
              {section.items.map((item) => {
                const isActive = activePath === item.path;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        handleNavClick(item.path);
                      }
                    }}
                    className={[
                      'relative flex min-h-[42px] w-full items-center gap-3 rounded-md px-3 py-2 text-base leading-[22px] font-medium transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused',
                      isActive
                        ? 'bg-surface-primary text-text-primary'
                        : 'text-text-disabled hover:bg-bg-subtle hover:text-text-black',
                    ].join(' ')}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-2xs bg-brand-primary"
                      />
                    )}
                    {item.icon && (
                      <span className="inline-flex size-5 shrink-0 items-center justify-center">
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">{item.label}</span>
                    {item.badge !== undefined && (
                      <Badge
                        variant={item.badgeVariant ?? 'status-warning'}
                        dot={false}
                        className="px-2 py-0.5 font-display font-bold"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {(sidebarStatus || sidebarFooter || showSidebarUser) && (
        <div className="flex flex-col gap-4 pt-2">
          {sidebarStatus && (
            <div className="flex flex-col gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated p-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={[
                    'size-2 shrink-0 rounded-pill',
                    SIDEBAR_STATUS_DOT_CLASSES[sidebarStatus.tone ?? 'success'],
                  ].join(' ')}
                />
                <p className="text-sm font-bold leading-5 text-text-black">
                  {sidebarStatus.title}
                </p>
              </div>
              {sidebarStatus.description && (
                <p className="text-xs leading-4 text-text-disabled">
                  {sidebarStatus.description}
                </p>
              )}
            </div>
          )}

          {sidebarFooter}

          {showSidebarUser && (
            <div className="flex items-center gap-2.5 px-2">
              <UserAvatar user={user} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-text-black">
                  {user.name}
                </p>
                {user.role && (
                  <p className="truncate text-xs text-text-disabled">{user.role}</p>
                )}
              </div>
              {onSignOut && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSignOut}
                  aria-label="Sign out"
                  className="size-9 px-0 text-text-disabled hover:text-text-black"
                >
                  <LogoutIcon />
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const isGradientAction = primaryActionVariant === 'gradient';

  return (
    <div
      className={[
        'flex min-h-screen w-full bg-bg-default font-sans text-text-black',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 border-r border-border-subtle bg-surface-default lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-surface-card/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-border-subtle bg-surface-default shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] w-full items-center justify-between gap-3 border-b border-border-subtle bg-surface-default/95 px-4 backdrop-blur-sm lg:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="size-9 px-0 lg:hidden"
            >
              <MenuIcon />
            </Button>

            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold leading-6 text-text-black">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-xs leading-4 text-text-disabled">
                  {subtitle}
                </p>
              )}
            </div>

            {headerLeft}
          </div>

          <div className="flex items-center gap-3">
            {showSearch && (
              <div className="hidden md:block">
                <Input
                  type="search"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search"
                  leftIcon={<SearchIcon />}
                  rightIcon={
                    <kbd className="rounded-sm border border-border-subtle bg-bg-subtle px-1.5 py-0.5 font-sans text-caption-1 font-medium text-text-disabled">
                      ⌘K
                    </kbd>
                  }
                  containerClassName="w-64 lg:w-[300px]"
                  className="text-sm"
                />
              </div>
            )}

            {statusChip && (
              <Badge
                variant={statusChip.variant ?? 'surface-primary'}
                dot={statusChip.dot ?? true}
                className="hidden h-8 px-3 font-display text-xs font-bold sm:inline-flex"
              >
                {statusChip.label}
              </Badge>
            )}

            {headerActions}

            {primaryActionLabel && (
              <Button
                variant={isGradientAction ? 'primary' : primaryActionVariant}
                size="md"
                leftIcon={primaryActionIcon}
                onClick={onPrimaryAction}
                className={
                  isGradientAction
                    ? 'bg-linear-to-r from-brand-purple via-brand-cyan to-brand-blue hover:opacity-95'
                    : ''
                }
              >
                {primaryActionLabel}
              </Button>
            )}

            {onThemeToggle && (
              <Button
                variant="outline"
                size="md"
                onClick={onThemeToggle}
                aria-label="Toggle theme"
                className="size-10 px-0"
              >
                <MoonIcon />
              </Button>
            )}

            {onNotificationsClick && (
              <Button
                variant="outline"
                size="md"
                onClick={onNotificationsClick}
                aria-label="Notifications"
                className="relative size-10 px-0"
              >
                <BellIcon />
                {notificationCount !== undefined && notificationCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 size-2 rounded-pill bg-status-error"
                  />
                )}
              </Button>
            )}

            {showHeaderUser && (
              <>
                <div
                  className="hidden h-7 w-px bg-border-subtle sm:block"
                  aria-hidden="true"
                />
                <div className="hidden items-center gap-2.5 sm:flex">
                  <UserAvatar user={user} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-5 text-text-black">
                      {user.name}
                    </p>
                    {user.role && (
                      <p className="truncate text-xs leading-4 text-text-disabled">
                        {user.role}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
}

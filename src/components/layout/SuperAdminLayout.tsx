import {
  Activity,
  BarChart3,
  Building2,
  CreditCard,
  FileText,
  Home,
  LogIn,
  MapPin,
  Settings,
} from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { DEMO_USERS } from '../../services/authService';
import { DashboardLayout } from './DashboardLayout';
import type { NavItem } from './DashboardLayout';

const SUPER_ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', path: '/super-admin', icon: <Home className="size-5" /> },
  { label: 'Virtual office', path: '/super-admin/office', icon: <MapPin className="size-5" /> },
  {
    group: 'Platform',
    label: 'Organizations',
    path: '/super-admin/organizations',
    icon: <Building2 className="size-5" />,
  },
  {
    group: 'Platform',
    label: 'Usage & Analytics',
    path: '/super-admin/usage',
    icon: <BarChart3 className="size-5" />,
  },
  {
    group: 'Platform',
    label: 'System Health',
    path: '/super-admin/health',
    icon: <Activity className="size-5" />,
  },
  {
    group: 'Governance',
    label: 'Plans & Subscriptions',
    path: '/super-admin/plans',
    icon: <CreditCard className="size-5" />,
  },
  {
    group: 'Governance',
    label: 'Audit Logs',
    path: '/super-admin/audit-logs',
    icon: <FileText className="size-5" />,
  },
  {
    group: 'Governance',
    label: 'Global Settings',
    path: '/super-admin/settings',
    icon: <Settings className="size-5" />,
  },
];

/**
 * Thin layout wrapper for Platform Super Admin routes.
 */
export function SuperAdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const activeUser = user ?? DEMO_USERS.super_admin;

  return (
    <DashboardLayout
      title="Platform Control"
      subtitle="Cirvo Global Administration"
      navItems={SUPER_ADMIN_NAV_ITEMS}
      activePath={location.pathname}
      onNavigate={(path) => navigate(path)}
      organization={{
        name: activeUser.organization,
        subtitle: 'Super Admin · Global',
      }}
      user={{
        name: activeUser.name,
        role: 'Super Admin',
        initials: activeUser.initials,
        avatarTone: 'primary',
      }}
      showSearch
      searchValue={searchValue}
      onSearchChange={setSearchValue}
      primaryActionLabel="Enter office"
      primaryActionIcon={<LogIn className="size-4" />}
      onPrimaryAction={() => navigate('/super-admin/office')}
      notificationCount={0}
      onNotificationsClick={() => navigate('/super-admin/health')}
      onThemeToggle={() => {}}
      sidebarStatus={{
        title: 'All regions healthy',
        description: '99.98% uptime across real-time spatial nodes.',
        tone: 'success',
      }}
      onSignOut={() => {
        logout();
        navigate('/login');
      }}
    >
      <Outlet />
    </DashboardLayout>
  );
}

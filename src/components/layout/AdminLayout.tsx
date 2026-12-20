import {
  BarChart3,
  Calendar,
  CreditCard,
  DoorOpen,
  FileText,
  GraduationCap,
  Home,
  Link2,
  ListChecks,
  LogIn,
  MapPin,
  MessageSquare,
  Settings,
  Users,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { DEMO_USERS } from '../../services/authService';
import { useAuth } from '../../context/useAuth';
import { DashboardLayout } from './DashboardLayout';
import type { NavItem } from './DashboardLayout';

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', path: '/admin', icon: <Home className="size-5" /> },
  { label: 'Virtual office', path: '/admin/office', icon: <MapPin className="size-5" /> },
  {
    label: 'Message',
    path: '/admin/messages',
    icon: <MessageSquare className="size-5" />,
    badge: 3,
    badgeVariant: 'status-warning',
  },
  {
    group: 'Attendance',
    label: "Today's attendance",
    path: '/admin/attendance',
    icon: <ListChecks className="size-5" />,
    badge: 4,
    badgeVariant: 'status-warning',
  },
  {
    group: 'Attendance',
    label: 'Schedules',
    path: '/admin/schedules',
    icon: <Calendar className="size-5" />,
  },
  {
    group: 'Attendance',
    label: 'Reports',
    path: '/admin/reports',
    icon: <BarChart3 className="size-5" />,
  },
  {
    group: 'Workspace',
    label: 'Members',
    path: '/admin/members',
    icon: <Users className="size-5" />,
  },
  {
    group: 'Workspace',
    label: 'Student',
    path: '/admin/students',
    icon: <GraduationCap className="size-5" />,
  },
  {
    group: 'Workspace',
    label: 'Rooms',
    path: '/admin/rooms',
    icon: <DoorOpen className="size-5" />,
  },
  {
    group: 'Workspace',
    label: 'Recording',
    path: '/admin/recordings',
    icon: <Video className="size-5" />,
  },
  {
    group: 'Workspace',
    label: 'Access Link',
    path: '/admin/access-links',
    icon: <Link2 className="size-5" />,
  },
  {
    group: 'Organization',
    label: 'Audit log',
    path: '/admin/audit-log',
    icon: <FileText className="size-5" />,
  },
  {
    group: 'Organization',
    label: 'Plan & Billing',
    path: '/admin/billing',
    icon: <CreditCard className="size-5" />,
  },
  {
    group: 'Organization',
    label: 'Preferences',
    path: '/admin/preferences',
    icon: <Settings className="size-5" />,
  },
];

/**
 * Thin layout wrapper for Admin routes, binding role navigation and user context
 * into `DashboardLayout`.
 */
export function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const activeUser = user ?? DEMO_USERS.admin;

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Tuesday, December 1, 2026"
      navItems={ADMIN_NAV_ITEMS}
      activePath={location.pathname}
      onNavigate={(path) => navigate(path)}
      organization={{
        name: activeUser.organization,
        subtitle: 'Admin · Asia/Riyadh',
      }}
      user={{
        name: activeUser.name,
        role: 'Admin',
        initials: activeUser.initials,
        avatarTone: 'primary',
      }}
      showSearch
      searchValue={searchValue}
      onSearchChange={setSearchValue}
      primaryActionLabel="Enter office"
      primaryActionIcon={<LogIn className="size-4" />}
      onPrimaryAction={() => navigate('/admin/office')}
      notificationCount={4}
      onNotificationsClick={() => navigate('/admin/attendance')}
      onThemeToggle={() => {}}
      sidebarStatus={{
        title: 'Google Drive connected',
        description: `Recordings upload automatically to Cirvo Recordings / ${activeUser.organization}.`,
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

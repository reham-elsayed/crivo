import {
  Calendar,
  Clock,
  Home,
  LogIn,
  MapPin,
  MessageSquare,
  Settings,
  Video,
} from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { DEMO_USERS } from '../../services/authService';
import { useAuth } from '../../context/useAuth';
import { DashboardLayout } from './DashboardLayout';
import type { NavItem } from './DashboardLayout';

const STUDENT_NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/student', icon: <Home className="size-5" /> },
  { label: 'Virtual office', path: '/student/office', icon: <MapPin className="size-5" /> },
  {
    label: 'Message',
    path: '/student/messages',
    icon: <MessageSquare className="size-5" />,
    badge: 1,
    badgeVariant: 'status-info',
  },
  {
    group: 'My cohort',
    label: 'My schedules',
    path: '/student/schedules',
    icon: <Calendar className="size-5" />,
  },
  {
    group: 'My cohort',
    label: 'My attendance',
    path: '/student/attendance',
    icon: <Clock className="size-5" />,
  },
  {
    group: 'My cohort',
    label: 'Recording',
    path: '/student/recordings',
    icon: <Video className="size-5" />,
  },
  {
    group: 'My account',
    label: 'Preferences',
    path: '/student/preferences',
    icon: <Settings className="size-5" />,
  },
];

/**
 * Thin layout wrapper for Student routes.
 */
export function StudentLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const activeUser = user ?? DEMO_USERS.student;
  const firstName = activeUser.name.split(' ')[0] ?? activeUser.name;

  return (
    <DashboardLayout
      title="My day"
      subtitle={`Hi ${firstName} · Frontend cohort`}
      navItems={STUDENT_NAV_ITEMS}
      activePath={location.pathname}
      onNavigate={(path) => navigate(path)}
      organization={{
        name: activeUser.organization,
        subtitle: 'Student · Asia/Riyadh',
      }}
      user={{
        name: activeUser.name,
        role: 'Student',
        initials: activeUser.initials,
        avatarTone: 'secondary',
      }}
      showSearch={false}
      statusChip={{
        label: 'Next session · 6:00 PM',
        variant: 'surface-secondary',
        dot: true,
      }}
      primaryActionLabel="Enter office"
      primaryActionIcon={<LogIn className="size-4" />}
      onPrimaryAction={() => navigate('/student/office')}
      notificationCount={1}
      onNotificationsClick={() => navigate('/student/messages')}
      onThemeToggle={() => {}}
      onSignOut={() => {
        logout();
        navigate('/login');
      }}
    >
      <Outlet />
    </DashboardLayout>
  );
}

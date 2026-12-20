import {
  Calendar,
  Clock,
  Home,
  ListChecks,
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

const MENTOR_NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/mentor', icon: <Home className="size-5" /> },
  { label: 'Virtual office', path: '/mentor/office', icon: <MapPin className="size-5" /> },
  {
    label: 'Message',
    path: '/mentor/messages',
    icon: <MessageSquare className="size-5" />,
    badge: 2,
    badgeVariant: 'status-warning',
  },
  {
    group: 'My work',
    label: 'My sessions',
    path: '/mentor/sessions',
    icon: <Calendar className="size-5" />,
  },
  {
    group: 'My work',
    label: 'Student attendance',
    path: '/mentor/attendance',
    icon: <ListChecks className="size-5" />,
    badge: 2,
    badgeVariant: 'status-warning',
  },
  {
    group: 'My work',
    label: 'Recording',
    path: '/mentor/recordings',
    icon: <Video className="size-5" />,
  },
  {
    group: 'My account',
    label: 'My attendance',
    path: '/mentor/my-attendance',
    icon: <Clock className="size-5" />,
  },
  {
    group: 'My account',
    label: 'Preferences',
    path: '/mentor/preferences',
    icon: <Settings className="size-5" />,
  },
];

/**
 * Thin layout wrapper for Mentor routes, matching the Mentor header/sidebar variant.
 */
export function MentorLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const activeUser = user ?? DEMO_USERS.mentor;
  const firstName = activeUser.name.split(' ')[0] ?? activeUser.name;

  return (
    <DashboardLayout
      title="My day"
      subtitle={`Good evening, ${firstName}`}
      navItems={MENTOR_NAV_ITEMS}
      activePath={location.pathname}
      onNavigate={(path) => navigate(path)}
      organization={{
        name: activeUser.organization,
        subtitle: 'Mentor · Asia/Riyadh',
      }}
      user={{
        name: activeUser.name,
        role: 'Mentor',
        initials: activeUser.initials,
        avatarTone: 'secondary',
      }}
      showSearch={false}
      statusChip={{
        label: 'Your session · 6:00 PM',
        variant: 'surface-primary',
        dot: true,
      }}
      primaryActionLabel="Enter office"
      primaryActionIcon={<LogIn className="size-4" />}
      onPrimaryAction={() => navigate('/mentor/office')}
      notificationCount={2}
      onNotificationsClick={() => navigate('/mentor/attendance')}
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

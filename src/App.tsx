import { ArrowLeft, LogOut } from 'lucide-react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import officeIllustration from './assets/Officerender.png';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { MentorLayout } from './components/layout/MentorLayout';
import { StudentLayout } from './components/layout/StudentLayout';
import { SuperAdminLayout } from './components/layout/SuperAdminLayout';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';
import { AuthProvider } from './context/AuthContext';
import { getDashboardPathForRole } from './context/authUtils';
import { useAuth } from './context/useAuth';
import { Overview } from './pages/admin/Overview';
import { TodayAttendancePage } from './pages/admin/TodayAttendancePage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { MentorAttendancePage } from './pages/mentor/MentorAttendancePage';
import { MentorHomePage } from './pages/mentor/MentorHomePage';
import { RoutePlaceholderPage } from './pages/shared/RoutePlaceholderPage';
import { SchedulesPage } from './pages/shared/SchedulesPage';
import { VirtualOfficePage } from './pages/shared/VirtualOfficePage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentHomePage } from './pages/student/StudentHomePage';

function RootRedirect() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-bg-default">
        <div className="size-8 animate-spin rounded-full border-3 border-surface-primary border-t-brand-primary" />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

/**
 * Shared standalone shell for `/office` accessible by all roles including `guest`.
 */
function SharedVirtualOfficeShell() {
  const { user, isGuest, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role ?? 'guest';

  return (
    <div className="min-h-screen bg-bg-default">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-surface-default px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold text-text-black">
            Cirvo Virtual Workspace
          </span>
          <Badge variant={isGuest ? 'status-warning' : 'surface-primary'}>
            {isGuest ? 'Guest Access' : role.replace('_', ' ')}
          </Badge>
        </div>

        <div className="flex items-center gap-2.5">
          {!isGuest && user && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(getDashboardPathForRole(user.role))}
            >
              <ArrowLeft className="mr-1.5 size-4" />
              Dashboard
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut className="mr-1.5 size-4" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        <VirtualOfficePage
          role={role}
          officeIllustrationSrc={officeIllustration}
        />
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          {/* Public / Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/otp"
            element={
              <RoutePlaceholderPage
                title="OTP Verification"
                description="Enter the one-time verification code sent to your registered phone or email."
                role="guest"
              />
            }
          />
          <Route
            path="/invite/:token"
            element={
              <RoutePlaceholderPage
                title="Workspace Invitation"
                description="Validating your organization invite token and preparing your onboarding."
                role="guest"
              />
            }
          />
          <Route
            path="/access-link/:token"
            element={
              <RoutePlaceholderPage
                title="Guest Access Link"
                description="Validating your temporary workspace link for virtual office entry."
                role="guest"
              />
            }
          />

          {/* Shared Virtual Workspace (/office) */}
          <Route
            path="/office"
            element={
              <ProtectedRoute
                allowedRoles={['super_admin', 'admin', 'mentor', 'student', 'guest']}
                requiredPermission="office:enter"
              >
                <SharedVirtualOfficeShell />
              </ProtectedRoute>
            }
          />

          {/* Platform Super Admin (/super-admin/*) */}
          <Route
            path="/super-admin"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <SuperAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <RoutePlaceholderPage
                  title="Super Admin Overview"
                  description="Global platform telemetry, active organizations, and real-time node distribution."
                  role="super_admin"
                />
              }
            />
            <Route
              path="office"
              element={
                <VirtualOfficePage
                  role="super_admin"
                  officeIllustrationSrc={officeIllustration}
                />
              }
            />
            <Route
              path="organizations"
              element={
                <RoutePlaceholderPage
                  title="Organizations"
                  description="Manage tenant organizations, seat allocations, and workspace provisioning."
                  role="super_admin"
                />
              }
            />
            <Route
              path="usage"
              element={
                <RoutePlaceholderPage
                  title="Usage & Analytics"
                  description="Platform-wide engagement metrics, peak concurrency, and storage consumption."
                  role="super_admin"
                />
              }
            />
            <Route
              path="health"
              element={
                <RoutePlaceholderPage
                  title="System Health"
                  description="Live status of spatial media relays, authentication services, and background workers."
                  role="super_admin"
                />
              }
            />
            <Route
              path="plans"
              element={
                <RoutePlaceholderPage
                  title="Plans & Subscriptions"
                  description="Configure global subscription tiers, feature flags, and billing entitlements."
                  role="super_admin"
                />
              }
            />
            <Route
              path="audit-logs"
              element={
                <RoutePlaceholderPage
                  title="Global Audit Logs"
                  description="Immutable cross-organization security and administrative event trail."
                  role="super_admin"
                />
              }
            />
            <Route
              path="settings"
              element={
                <RoutePlaceholderPage
                  title="Global Settings"
                  description="Configure platform defaults, authentication policies, and compliance rules."
                  role="super_admin"
                />
              }
            />
          </Route>

          {/* Organization Admin (/admin/*) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Overview />} />
            <Route
              path="office"
              element={
                <VirtualOfficePage
                  role="admin"
                  officeIllustrationSrc={officeIllustration}
                />
              }
            />
            <Route
              path="members"
              element={
                <RoutePlaceholderPage
                  title="Members & Roles"
                  description="Invite mentors and students, manage role assignments, and review access permissions."
                  role="admin"
                />
              }
            />
            <Route
              path="students"
              element={
                <RoutePlaceholderPage
                  title="Students"
                  description="View enrolled cohorts, student profiles, and attendance standing."
                  role="admin"
                />
              }
            />
            <Route
              path="workspaces"
              element={
                <RoutePlaceholderPage
                  title="Workspaces & Rooms"
                  description="Configure virtual rooms, spatial zones, and zone capacity limits."
                  role="admin"
                />
              }
            />
            <Route
              path="rooms"
              element={
                <RoutePlaceholderPage
                  title="Workspaces & Rooms"
                  description="Configure virtual rooms, spatial zones, and zone capacity limits."
                  role="admin"
                />
              }
            />
            <Route
              path="schedule"
              element={
                <RoutePlaceholderPage
                  title="Schedule Management"
                  description="Create and manage recurring cohort sessions, mentor office hours, and milestones."
                  role="admin"
                />
              }
            />
            <Route
              path="schedules"
              element={<SchedulesPage mode="admin" />}
            />
            <Route path="attendance" element={<TodayAttendancePage />} />
            <Route
              path="reports"
              element={
                <RoutePlaceholderPage
                  title="Attendance & Reports"
                  description="Analyze cohort engagement, session completion rates, and punctuality insights."
                  role="admin"
                />
              }
            />
            <Route
              path="recordings"
              element={
                <RoutePlaceholderPage
                  title="Recordings & Google Drive"
                  description="Browse synced session recordings and manage Google Drive integration settings."
                  role="admin"
                />
              }
            />
            <Route
              path="access-links"
              element={
                <RoutePlaceholderPage
                  title="Access Links"
                  description="Generate and revoke guest entry links and cohort invitation URLs."
                  role="admin"
                />
              }
            />
            <Route
              path="messages"
              element={
                <RoutePlaceholderPage
                  title="Messages & Announcements"
                  description="Send organization-wide announcements and communicate with mentors and students."
                  role="admin"
                />
              }
            />
            <Route
              path="settings"
              element={
                <RoutePlaceholderPage
                  title="Organization Settings"
                  description="Manage workspace branding, timezone defaults, and integration preferences."
                  role="admin"
                />
              }
            />
            <Route
              path="preferences"
              element={
                <RoutePlaceholderPage
                  title="Preferences"
                  description="Manage workspace branding, timezone defaults, and integration preferences."
                  role="admin"
                />
              }
            />
            <Route
              path="audit-logs"
              element={
                <RoutePlaceholderPage
                  title="Audit Logs"
                  description="Review workspace security events, role changes, and access link activity."
                  role="admin"
                />
              }
            />
            <Route
              path="audit-log"
              element={
                <RoutePlaceholderPage
                  title="Audit Logs"
                  description="Review workspace security events, role changes, and access link activity."
                  role="admin"
                />
              }
            />
            <Route
              path="billing"
              element={
                <RoutePlaceholderPage
                  title="Plan & Billing"
                  description="Manage your organization subscription, invoices, and seat limits."
                  role="admin"
                />
              }
            />
          </Route>

          {/* Mentor (/mentor/*) */}
          <Route
            path="/mentor"
            element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <MentorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<MentorHomePage />} />
            <Route path="home" element={<MentorHomePage />} />
            <Route
              path="office"
              element={
                <VirtualOfficePage
                  role="mentor"
                  officeIllustrationSrc={officeIllustration}
                />
              }
            />
            <Route
              path="schedule"
              element={
                <RoutePlaceholderPage
                  title="My Schedule"
                  description="View upcoming mentorship sessions, workshops, and office hours."
                  role="mentor"
                />
              }
            />
            <Route
              path="sessions"
              element={
                <RoutePlaceholderPage
                  title="My Sessions"
                  description="View upcoming mentorship sessions, workshops, and office hours."
                  role="mentor"
                />
              }
            />
            <Route
              path="session"
              element={
                <RoutePlaceholderPage
                  title="Session Details"
                  description="Inspect session roster, agenda notes, and recording status."
                  role="mentor"
                />
              }
            />
            <Route
              path="attendance"
              element={<MentorAttendancePage />}
            />
            <Route
              path="my-attendance"
              element={
                <RoutePlaceholderPage
                  title="My Attendance"
                  description="Track your mentoring hours, check-ins, and session punctuality."
                  role="mentor"
                />
              }
            />
            <Route
              path="recordings"
              element={
                <RoutePlaceholderPage
                  title="Session Recordings"
                  description="Access recorded mentoring sessions synced to Google Drive."
                  role="mentor"
                />
              }
            />
            <Route
              path="messages"
              element={
                <RoutePlaceholderPage
                  title="Messages & Communication"
                  description="Direct messages and cohort threads with students and admins."
                  role="mentor"
                />
              }
            />
            <Route
              path="preferences"
              element={
                <RoutePlaceholderPage
                  title="Preferences"
                  description="Manage your notification settings, audio/video defaults, and timezone."
                  role="mentor"
                />
              }
            />
          </Route>

          {/* Student (/student/*) */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentHomePage />} />
            <Route path="home" element={<StudentHomePage />} />
            <Route
              path="office"
              element={
                <VirtualOfficePage
                  role="student"
                  officeIllustrationSrc={officeIllustration}
                />
              }
            />
            <Route
              path="schedule"
              element={
                <RoutePlaceholderPage
                  title="My Schedule"
                  description="View your cohort calendar, live workshops, and mentor office hours."
                  role="student"
                />
              }
            />
            <Route
              path="schedules"
              element={<SchedulesPage mode="student" />}
            />
            <Route
              path="join-session"
              element={
                <RoutePlaceholderPage
                  title="Join Session"
                  description="Prepare your audio and camera before entering your live cohort session."
                  role="student"
                />
              }
            />
            <Route
              path="attendance"
              element={<StudentAttendancePage />}
            />
            <Route
              path="recordings"
              element={
                <RoutePlaceholderPage
                  title="Recordings"
                  description="Watch past cohort sessions and workshops shared by your mentors."
                  role="student"
                />
              }
            />
            <Route
              path="messages"
              element={
                <RoutePlaceholderPage
                  title="Messages & Communication"
                  description="Chat with mentors, peers, and cohort coordinators."
                  role="student"
                />
              }
            />
            <Route
              path="preferences"
              element={
                <RoutePlaceholderPage
                  title="Preferences"
                  description="Manage your profile, notification alerts, and media device preferences."
                  role="student"
                />
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

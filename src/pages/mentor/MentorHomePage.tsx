import { ArrowRight, Calendar, Clock, RefreshCw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/useAuth';
import {
  MENTOR_FOLLOW_UP_STUDENTS,
  MENTOR_KPI_ITEMS,
  MENTOR_NEXT_SESSION,
  MENTOR_TODAY_SESSIONS,
} from '../../data/mentorData';
import type {
  FollowUpFilterTab,
  MentorFollowUpStudent,
  MentorSessionItem,
  SessionFilterTab,
} from '../../data/mentorData';

const SESSION_TABS: Array<{ id: SessionFilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

const FOLLOW_UP_TABS: Array<{ id: FollowUpFilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'late', label: 'Late' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'review', label: 'Review' },
];

const SESSION_ACCENT_CLASSES: Record<MentorSessionItem['accentTone'], string> = {
  primary: 'bg-brand-primary',
  secondary: 'bg-brand-secondary',
  success: 'bg-status-success',
};

const STUDENT_AVATAR_CLASSES: Record<MentorFollowUpStudent['avatarTone'], string> = {
  primary: 'bg-surface-primary text-text-primary',
  secondary: 'bg-surface-secondary text-text-secondary',
  warning: 'bg-status-warning-subtle text-text-on-warning',
  error: 'bg-status-error-subtle text-text-on-error',
};

function MentorHomeSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-label="Loading mentor home">
      <div className="h-32 animate-pulse rounded-lg bg-surface-card/85" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-28 animate-pulse rounded-lg bg-surface-default" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-lg bg-surface-default" />
        <div className="h-72 animate-pulse rounded-lg bg-surface-default" />
      </div>
    </div>
  );
}

export function MentorHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [sessionFilter, setSessionFilter] = useState<SessionFilterTab>('all');
  const [followUpFilter, setFollowUpFilter] = useState<FollowUpFilterTab>('all');
  const [followUpQuery, setFollowUpQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 300);
  };

  const firstName = user?.name.split(' ')[0] ?? 'Yusuf';

  const filteredSessions =
    sessionFilter === 'all'
      ? MENTOR_TODAY_SESSIONS
      : MENTOR_TODAY_SESSIONS.filter((item) => item.status === sessionFilter);

  const normalizedQuery = followUpQuery.trim().toLowerCase();
  const filteredStudents = MENTOR_FOLLOW_UP_STUDENTS.filter((student) => {
    const matchesTab =
      followUpFilter === 'all' || student.category === followUpFilter;
    const matchesQuery =
      !normalizedQuery ||
      student.name.toLowerCase().includes(normalizedQuery) ||
      student.reason.toLowerCase().includes(normalizedQuery);
    return matchesTab && matchesQuery;
  });

  return (
    <div className="mx-auto flex max-w-[1128px] flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-3xl font-bold leading-9 text-text-black">
            Good evening, {firstName}
          </h2>
          <p className="text-sm text-text-disabled">
            You have {MENTOR_TODAY_SESSIONS.length} sessions today and{' '}
            {MENTOR_NEXT_SESSION.expectedStudents} students in the Frontend cohort.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          leftIcon={<RefreshCw className="size-3.5" />}
          className="w-fit"
        >
          Refresh
        </Button>
      </section>

      {isLoading ? (
        <MentorHomeSkeleton />
      ) : (
        <>
          {/* Next Session Banner + 4 KPI Cards */}
          <section className="flex flex-col gap-6">
            <Card
              variant="dark"
              className="flex flex-col justify-between gap-5 p-6 lg:flex-row lg:items-center"
            >
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-cyan">
                  <Clock className="size-4" />
                  {MENTOR_NEXT_SESSION.startsInLabel}
                </span>
                <h3 className="font-display text-xl font-bold leading-6 text-text-inverse">
                  {MENTOR_NEXT_SESSION.title}
                </h3>
                <p className="text-sm text-text-inverse/75">
                  {MENTOR_NEXT_SESSION.room}, {MENTOR_NEXT_SESSION.expectedStudents}{' '}
                  students expected, {MENTOR_NEXT_SESSION.graceMinutes} min grace
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  leftIcon={<Calendar className="size-4" />}
                  onClick={() => navigate('/mentor/sessions')}
                >
                  View sessions
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  rightIcon={<ArrowRight className="size-4" />}
                  onClick={() => navigate('/mentor/office')}
                >
                  Enter {MENTOR_NEXT_SESSION.room}
                </Button>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {MENTOR_KPI_ITEMS.map((kpi) => (
                <Card key={kpi.id} variant="default" className="p-5">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-text-disabled">{kpi.label}</span>
                    <span className="font-display text-2xl font-bold leading-8 text-text-black">
                      {kpi.value}
                    </span>
                    <span className="text-xs text-text-disabled">{kpi.note}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Today's Sessions & Students Needing Follow-Up */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Today's Sessions */}
            <Card variant="default" className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-text-black">
                    Today&apos;s sessions
                  </h3>

                  <div
                    role="tablist"
                    aria-label="Filter today's sessions"
                    className="flex items-center gap-1 rounded-md bg-bg-default p-1"
                  >
                    {SESSION_TABS.map((tab) => {
                      const active = sessionFilter === tab.id;
                      return (
                        <Button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          size="sm"
                          variant="ghost"
                          onClick={() => setSessionFilter(tab.id)}
                          className={
                            active
                              ? 'h-7 bg-surface-primary px-2.5 text-xs text-text-primary hover:bg-surface-primary'
                              : 'h-7 px-2.5 text-xs text-text-disabled hover:text-text-black'
                          }
                        >
                          {tab.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-3 pb-6">
                {filteredSessions.length > 0 ? (
                  filteredSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border-subtle/70 bg-surface-default p-3 transition-colors hover:bg-bg-subtle"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={[
                            'h-9 w-1 shrink-0 rounded-pill',
                            SESSION_ACCENT_CLASSES[session.accentTone],
                          ].join(' ')}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text-black">
                            {session.title}
                          </p>
                          <p className="truncate text-xs text-text-disabled">
                            {session.timeRange}, {session.room}
                          </p>
                        </div>
                      </div>

                      <Badge variant={session.badgeVariant}>{session.badgeLabel}</Badge>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-bg-subtle p-6 text-center">
                    <p className="text-sm font-medium text-text-black">
                      No sessions match this filter
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSessionFilter('all')}
                    >
                      Show all sessions
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Students Needing Follow-Up */}
            <Card variant="default" className="flex flex-col">
              <CardHeader className="gap-3 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-text-black">
                    Students needing follow-up
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/mentor/attendance')}
                    className="h-auto px-2 py-1 text-xs font-medium text-text-link"
                  >
                    View all
                  </Button>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div
                    role="tablist"
                    aria-label="Filter follow-up students"
                    className="flex flex-wrap items-center gap-1 rounded-md bg-bg-default p-1"
                  >
                    {FOLLOW_UP_TABS.map((tab) => {
                      const active = followUpFilter === tab.id;
                      return (
                        <Button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          size="sm"
                          variant="ghost"
                          onClick={() => setFollowUpFilter(tab.id)}
                          className={
                            active
                              ? 'h-7 bg-surface-primary px-2.5 text-xs text-text-primary hover:bg-surface-primary'
                              : 'h-7 px-2.5 text-xs text-text-disabled hover:text-text-black'
                          }
                        >
                          {tab.label}
                        </Button>
                      );
                    })}
                  </div>

                  <Input
                    type="search"
                    placeholder="Filter students…"
                    aria-label="Filter follow-up students"
                    value={followUpQuery}
                    onChange={(e) => setFollowUpQuery(e.target.value)}
                    leftIcon={<Search className="size-4" />}
                    containerClassName="w-full sm:w-48"
                  />
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-3 pb-6">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border-subtle/70 bg-surface-default p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={[
                            'flex size-8 shrink-0 items-center justify-center rounded-pill font-display text-xs font-bold',
                            STUDENT_AVATAR_CLASSES[student.avatarTone],
                          ].join(' ')}
                        >
                          {student.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text-black">
                            {student.name}
                          </p>
                          <p className="truncate text-xs text-text-disabled">
                            {student.reason}
                          </p>
                        </div>
                      </div>

                      <Badge variant={student.badgeVariant} className="shrink-0">
                        {student.badgeLabel}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-bg-subtle p-6 text-center">
                    <p className="text-sm font-medium text-text-black">
                      No matching students
                    </p>
                    <p className="text-xs text-text-disabled">
                      Try clearing your filter or search query.
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFollowUpFilter('all');
                        setFollowUpQuery('');
                      }}
                    >
                      Reset filters
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

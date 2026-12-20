import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import type { BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  STUDENT_MONTHLY_ATTENDANCE,
  type StudentDayStatus,
  type StudentRecentSession,
} from '../../data/studentData';

type MonthTab = 'this_month' | 'last_month';

const WEEKDAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

interface DayStyleSpec {
  tileClass: string;
  dotClass: string | null;
  label: string;
}

const DAY_STATUS_STYLES: Record<StudentDayStatus, DayStyleSpec> = {
  on_time: {
    tileClass: 'bg-success-100/80 text-text-black hover:bg-success-100',
    dotClass: 'bg-status-success',
    label: 'On time',
  },
  late: {
    tileClass: 'bg-warning-100/85 text-text-black hover:bg-warning-100',
    dotClass: 'bg-status-warning',
    label: 'Late',
  },
  absent: {
    tileClass: 'bg-error-100/85 text-text-black hover:bg-error-100',
    dotClass: 'bg-status-error',
    label: 'Absent',
  },
  excused: {
    tileClass: 'bg-gray-100 text-text-black hover:bg-gray-200/70',
    dotClass: 'bg-gray-500',
    label: 'Excused',
  },
  partial: {
    tileClass: 'bg-info-100/80 text-text-black hover:bg-info-100',
    dotClass: 'bg-brand-blue',
    label: 'Partial',
  },
  upcoming: {
    tileClass: 'bg-bg-subtle text-text-disabled',
    dotClass: null,
    label: 'Upcoming',
  },
};

const CALENDAR_LEGEND: Array<{ label: string; dotClass: string }> = [
  { label: 'Excused', dotClass: 'bg-gray-500' },
  { label: 'Partial', dotClass: 'bg-brand-blue' },
  { label: 'Absent', dotClass: 'bg-status-error' },
  { label: 'Late', dotClass: 'bg-status-warning' },
  { label: 'On time', dotClass: 'bg-status-success' },
];

const SESSION_BADGE_VARIANT: Record<
  Exclude<StudentDayStatus, 'upcoming'>,
  BadgeVariant
> = {
  on_time: 'status-success',
  late: 'status-warning',
  absent: 'status-error',
  partial: 'status-info',
  excused: 'surface-secondary',
};

interface RequestReviewModalProps {
  sessions: StudentRecentSession[];
  initialSessionId: string;
  onSubmit: (sessionId: string, reason: string) => void;
  onClose: () => void;
}

function RequestReviewModal({
  sessions,
  initialSessionId,
  onSubmit,
  onClose,
}: RequestReviewModalProps) {
  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Please enter a reason so the admin can review this session.');
      return;
    }
    setError(null);
    onSubmit(selectedSessionId, trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-card/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-review-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-lg border border-border-subtle bg-surface-default p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="request-review-title"
              className="font-display text-lg font-bold text-text-black"
            >
              Request attendance review
            </h2>
            <p className="mt-1 text-xs text-text-disabled">
              Select the session and explain why the status needs admin review.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close modal"
            className="size-8 px-0 text-text-disabled hover:text-text-black"
          >
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-session-select"
              className="text-sm font-semibold text-text-black"
            >
              Session
            </label>
            <select
              id="review-session-select"
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="h-11 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black transition-colors focus:border-border-focused focus:ring-2 focus:ring-border-focused/15 focus:outline-none"
            >
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.dateLabel} — {session.title} ({session.statusLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-reason-input"
              className="text-sm font-semibold text-text-black"
            >
              Reason for review
            </label>
            <textarea
              id="review-reason-input"
              rows={4}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Joined on time from another device, or had an approved excuse."
              aria-invalid={Boolean(error) || undefined}
              className={[
                'w-full resize-none rounded-md border bg-surface-default p-3 font-sans text-sm text-text-black placeholder:text-text-disabled transition-colors focus:outline-none',
                error
                  ? 'border-status-error focus:border-status-error focus:ring-2 focus:ring-status-error/15'
                  : 'border-border-default focus:border-border-focused focus:ring-2 focus:ring-border-focused/15',
              ].join(' ')}
            />
            {error && (
              <p role="alert" className="text-xs font-medium text-status-error">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="bg-linear-to-r from-brand-purple to-brand-blue text-text-inverse hover:opacity-95"
            >
              Send to admin
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Student "My attendance" page rendered at `/student/attendance` inside `StudentLayout`.
 */
export function StudentAttendancePage() {
  const [activeMonth, setActiveMonth] = useState<MonthTab>('this_month');
  const [selectedDay, setSelectedDay] = useState<number>(
    STUDENT_MONTHLY_ATTENDANCE.this_month.defaultSelectedDay
  );
  const [sessionsByMonth, setSessionsByMonth] = useState<
    Record<MonthTab, StudentRecentSession[]>
  >({
    this_month: STUDENT_MONTHLY_ATTENDANCE.this_month.recentSessions,
    last_month: STUDENT_MONTHLY_ATTENDANCE.last_month.recentSessions,
  });
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const monthData = STUDENT_MONTHLY_ATTENDANCE[activeMonth];
  const recentSessions = sessionsByMonth[activeMonth];

  const totalCells = monthData.leadingEmptyDays + monthData.days.length;
  const trailingEmptyDays = (7 - (totalCells % 7)) % 7;

  const handleMonthSwitch = (nextMonth: MonthTab) => {
    setActiveMonth(nextMonth);
    setSelectedDay(STUDENT_MONTHLY_ATTENDANCE[nextMonth].defaultSelectedDay);
  };

  const defaultSessionForModal =
    recentSessions.find(
      (s) => s.status !== 'on_time' && !s.reviewRequested
    )?.id ??
    recentSessions[0]?.id ??
    '';

  const handleSubmitReview = (sessionId: string, reason: string) => {
    let targetLabel = '';
    setSessionsByMonth((prev) => ({
      ...prev,
      [activeMonth]: prev[activeMonth].map((session) => {
        if (session.id !== sessionId) return session;
        targetLabel = session.dateLabel;
        return {
          ...session,
          reviewRequested: true,
          reviewReason: reason,
        };
      }),
    }));
    setIsReviewModalOpen(false);
    setSubmittedNotice(
      targetLabel
        ? `Review request sent to admin for ${targetLabel}.`
        : 'Review request sent to admin.'
    );
  };

  return (
    <div className="mx-auto flex max-w-[1128px] flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-bold leading-8 text-text-black sm:text-3xl sm:leading-9">
            My attendance
          </h2>
          <p className="text-sm text-text-disabled">
            If a status looks wrong, request a review with a reason and it goes to the admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsReviewModalOpen(true)}
            className="bg-linear-to-r from-brand-purple to-brand-blue text-text-inverse shadow-xs hover:opacity-95"
          >
            Request review
          </Button>

          <div
            role="tablist"
            aria-label="Select attendance month"
            className="inline-flex items-center rounded-md border border-border-subtle/70 bg-surface-default p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMonth === 'this_month'}
              onClick={() => handleMonthSwitch('this_month')}
              className={[
                'cursor-pointer rounded-sm px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused',
                activeMonth === 'this_month'
                  ? 'bg-bg-subtle font-medium text-text-black'
                  : 'font-medium text-text-disabled hover:text-text-black',
              ].join(' ')}
            >
              This month
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMonth === 'last_month'}
              onClick={() => handleMonthSwitch('last_month')}
              className={[
                'cursor-pointer rounded-sm px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused',
                activeMonth === 'last_month'
                  ? 'bg-bg-subtle font-medium text-text-black'
                  : 'font-medium text-text-disabled hover:text-text-black',
              ].join(' ')}
            >
              Last month
            </button>
          </div>
        </div>
      </section>

      {submittedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-md border border-info-200 bg-status-info-subtle px-4 py-3 text-sm text-text-on-info"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span className="font-medium">{submittedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedNotice(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-sm p-1 text-text-on-info/80 hover:bg-info-100 hover:text-text-on-info"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Top 5 KPI Summary Cards */}
      <section
        aria-label="Monthly attendance summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Card
          variant="dark"
          className="flex min-h-[112px] flex-col justify-between border-none bg-surface-card bg-linear-to-br from-surface-card via-surface-card-linear to-brand-secondary p-5 shadow-md"
        >
          <span className="text-sm font-medium text-text-inverse/85">
            Attendance rate
          </span>
          <div className="mt-2 flex flex-col gap-0.5">
            <span className="font-display text-3xl font-bold leading-9 text-text-inverse">
              {monthData.attendanceRate}%
            </span>
            <span className="text-xs text-text-inverse/75">
              {monthData.rateSubtitle}
            </span>
          </div>
        </Card>

        <Card
          variant="default"
          className="flex min-h-[112px] flex-col justify-between p-5"
        >
          <span className="text-sm font-medium text-text-disabled">On time</span>
          <span className="mt-2 font-display text-3xl font-bold leading-9 text-text-black">
            {monthData.onTimeCount}
          </span>
        </Card>

        <Card
          variant="default"
          className="flex min-h-[112px] flex-col justify-between p-5"
        >
          <span className="text-sm font-medium text-text-disabled">Late</span>
          <span className="mt-2 font-display text-3xl font-bold leading-9 text-text-black">
            {monthData.lateCount}
          </span>
        </Card>

        <Card
          variant="default"
          className="flex min-h-[112px] flex-col justify-between p-5"
        >
          <span className="text-sm font-medium text-text-disabled">Absent</span>
          <span className="mt-2 font-display text-3xl font-bold leading-9 text-text-black">
            {monthData.absentCount}
          </span>
        </Card>

        <Card
          variant="default"
          className="flex min-h-[112px] flex-col justify-between p-5"
        >
          <span className="text-sm font-medium text-text-disabled">Excused</span>
          <span className="mt-2 font-display text-3xl font-bold leading-9 text-text-black">
            {monthData.excusedCount}
          </span>
        </Card>
      </section>

      {/* Main Content: Calendar + Recent Sessions */}
      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Monthly Calendar Card */}
        <Card variant="default" className="p-5 sm:p-6 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-text-black">
            {monthData.monthLabel}
          </h3>

          <div
            aria-hidden="true"
            className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-medium text-text-disabled"
          >
            {WEEKDAYS.map((weekday) => (
              <div key={weekday} className="py-1">
                {weekday}
              </div>
            ))}
          </div>

          <div
            role="grid"
            aria-label={`${monthData.monthLabel} attendance calendar`}
            className="mt-1.5 grid grid-cols-7 gap-2"
          >
            {Array.from({ length: monthData.leadingEmptyDays }).map((_, idx) => (
              <div
                key={`lead-${idx}`}
                aria-hidden="true"
                className="h-11 rounded-md bg-bg-subtle/60"
              />
            ))}

            {monthData.days.map((item) => {
              const style = DAY_STATUS_STYLES[item.status];
              const isSelected = selectedDay === item.day;

              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDay(item.day)}
                  aria-label={`${monthData.monthLabel.split(' ')[0]} ${item.day}, ${style.label}`}
                  aria-pressed={isSelected}
                  className={[
                    'flex h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-[1.5px] text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused',
                    style.tileClass,
                    isSelected ? 'border-brand-blue' : 'border-transparent',
                  ].join(' ')}
                >
                  <span className="leading-none">{item.day}</span>
                  {style.dotClass && (
                    <span
                      aria-hidden="true"
                      className={['size-1.5 rounded-pill', style.dotClass].join(' ')}
                    />
                  )}
                </button>
              );
            })}

            {Array.from({ length: trailingEmptyDays }).map((_, idx) => (
              <div
                key={`trail-${idx}`}
                aria-hidden="true"
                className="h-11 rounded-md bg-bg-subtle/60"
              />
            ))}
          </div>

          {/* Calendar Legend */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {CALENDAR_LEGEND.map((item) => (
              <div
                key={item.label}
                className="inline-flex items-center gap-1.5 text-xs text-gray-600"
              >
                <span
                  aria-hidden="true"
                  className={['size-1.5 shrink-0 rounded-pill', item.dotClass].join(' ')}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Sessions Card */}
        <Card variant="default" className="p-5 sm:p-6 lg:col-span-7">
          <h3 className="font-display text-base font-bold text-text-black">
            Recent sessions
          </h3>

          <div className="mt-3 divide-y divide-gray-100">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-2 py-3.5 first:pt-2 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text-black">
                    {session.title}
                  </p>
                  <p className="mt-0.5 text-xs text-text-disabled">
                    {session.dateLabel}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Badge variant={SESSION_BADGE_VARIANT[session.status]}>
                    {session.statusLabel}
                  </Badge>

                  {session.reviewRequested && (
                    <Badge variant="status-info">Review request sent</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {isReviewModalOpen && (
        <RequestReviewModal
          sessions={recentSessions}
          initialSessionId={defaultSessionForModal}
          onSubmit={handleSubmitReview}
          onClose={() => setIsReviewModalOpen(false)}
        />
      )}
    </div>
  );
}

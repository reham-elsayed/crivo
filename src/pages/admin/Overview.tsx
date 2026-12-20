import { Calendar, Phone, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PunctualityChartCard } from '../../components/admin/PunctualityChartCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/useAuth';
import {
  ATTENDANCE_BY_PRESET,
  KPI_BY_TEAM,
  LIVE_IN_OFFICE_MEMBERS,
  NEEDS_YOUR_REVIEW_ITEMS,
  PUNCTUALITY_14_DAYS,
  TEAM_FILTER_TABS,
  TEAMS_COMPARED_ITEMS,
} from '../../data/adminData';
import type {
  AttendanceContactRecord,
  DayPreset,
  OfficeAvatarTone,
  ReviewAvatarTone,
  TeamComparisonItem,
  TeamFilter,
} from '../../data/adminData';

const REVIEW_AVATAR_CLASSES: Record<ReviewAvatarTone, string> = {
  warning: 'bg-status-warning text-text-inverse',
  purple: 'bg-brand-purple text-text-inverse',
  error: 'bg-status-error text-text-inverse',
  success: 'bg-status-success text-text-inverse',
};

const OFFICE_AVATAR_CLASSES: Record<OfficeAvatarTone, string> = {
  purple: 'bg-brand-purple text-text-inverse',
  blue: 'bg-brand-blue text-text-inverse',
  cyan: 'bg-brand-cyan text-text-inverse',
  success: 'bg-status-success text-text-inverse',
  secondary: 'bg-brand-secondary text-text-inverse',
  warning: 'bg-status-warning text-text-inverse',
};

const TEAM_BAR_CLASSES: Record<TeamComparisonItem['barTone'], string> = {
  purple: 'bg-brand-purple',
  blue: 'bg-brand-blue',
  cyan: 'bg-brand-cyan',
};

function formatCustomDateLabel(isoDate: string): string {
  if (!isoDate) return 'Selected date';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function AttendanceRow({ record }: { record: AttendanceContactRecord }) {
  const avatarClasses =
    record.avatarTone === 'amber'
      ? 'bg-status-warning-subtle text-text-on-warning'
      : 'bg-surface-primary text-text-primary';

  return (
    <div className="flex items-center justify-between gap-3 px-1 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={[
            'flex size-9 shrink-0 items-center justify-center rounded-pill border-2 border-surface-default font-display text-xs font-bold',
            avatarClasses,
          ].join(' ')}
        >
          {record.initials}
        </div>
        <span className="truncate text-sm font-medium text-text-black">
          {record.name}
        </span>
      </div>

      <a
        href={`tel:${record.phone.replace(/\s+/g, '')}`}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-text-link hover:text-text-link-hover"
      >
        <Phone className="size-4" />
        <span>{record.phone}</span>
      </a>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-label="Loading admin overview">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-44 animate-pulse rounded-xl bg-surface-primary/60 lg:col-span-2" />
        <div className="h-44 animate-pulse rounded-xl bg-surface-default" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-44 animate-pulse rounded-xl bg-surface-default" />
        ))}
      </div>
      <div className="h-56 animate-pulse rounded-lg bg-surface-default" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-xl bg-surface-default lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-xl bg-surface-default" />
      </div>
    </div>
  );
}

export function Overview() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedTeam, setSelectedTeam] = useState<TeamFilter>('all');
  const [dayPreset, setDayPreset] = useState<DayPreset>('today');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState('2026-12-01');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, []);

  const triggerRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 320);
  };

  const firstName = user?.name.split(' ')[0] ?? 'Mona';
  const kpi = KPI_BY_TEAM[selectedTeam];

  const baseAttendance =
    dayPreset === 'yesterday'
      ? ATTENDANCE_BY_PRESET.yesterday
      : dayPreset === 'today'
        ? ATTENDANCE_BY_PRESET.today
        : customDate === '2026-12-01'
          ? ATTENDANCE_BY_PRESET.today
          : customDate === '2026-11-30'
            ? ATTENDANCE_BY_PRESET.yesterday
            : {
                dateLabel: formatCustomDateLabel(customDate),
                late: [],
                absent: [],
              };

  const lateRecords =
    selectedTeam === 'all'
      ? baseAttendance.late
      : baseAttendance.late.filter((item) => item.team === selectedTeam);

  const absentRecords =
    selectedTeam === 'all'
      ? baseAttendance.absent
      : baseAttendance.absent.filter((item) => item.team === selectedTeam);

  const reviewItems =
    selectedTeam === 'all'
      ? NEEDS_YOUR_REVIEW_ITEMS
      : NEEDS_YOUR_REVIEW_ITEMS.filter((item) => item.team === selectedTeam);

  const liveMembers =
    selectedTeam === 'all'
      ? LIVE_IN_OFFICE_MEMBERS
      : LIVE_IN_OFFICE_MEMBERS.filter((member) => member.team === selectedTeam);

  return (
    <div className="mx-auto flex max-w-[1128px] flex-col gap-6">
      {/* Page Greeting & Team Filter Bar */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-3xl font-bold leading-9 text-text-black">
            Good evening, {firstName}
          </h2>
          <p className="text-base text-text-disabled">
            Tuesday, December 1, 2026 · {kpi.expectedTotal} members expected today
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter dashboard by team"
            className="flex flex-wrap items-center gap-1.5 rounded-md border border-border-subtle/70 bg-surface-default p-1.5"
          >
            {TEAM_FILTER_TABS.map((tab) => {
              const isSelected = selectedTeam === tab.id;
              return (
                <Button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  variant={isSelected ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedTeam(tab.id)}
                  className={
                    isSelected
                      ? 'border-border-focused bg-brand-primary-50/40 text-text-black hover:bg-brand-primary-50/60'
                      : 'text-text-disabled hover:text-text-black'
                  }
                >
                  {tab.label}
                </Button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={triggerRefresh}
            aria-label="Refresh overview data"
            leftIcon={<RefreshCw className="size-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </section>

      {isLoading ? (
        <OverviewSkeleton />
      ) : (
        <>
          {/* Hero KPI Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card
              variant="default"
              className="flex flex-col justify-center border-none bg-linear-to-r from-brand-cyan via-brand-blue to-brand-purple px-5 py-6 text-text-inverse shadow-md lg:col-span-2"
            >
              <div className="flex flex-col gap-4">
                <span className="text-base text-text-inverse/90">Present now</span>
                <span className="font-display text-4xl font-bold leading-12">
                  {kpi.presentNow}
                </span>
                <span className="text-base text-text-inverse/90">
                  of {kpi.expectedTotal} expected
                </span>
              </div>
            </Card>

            <Card variant="default" className="flex flex-col justify-center rounded-xl px-5 py-6">
              <div className="flex flex-col gap-4">
                <span className="text-base text-text-black">On time</span>
                <span className="font-display text-4xl font-bold leading-12 text-text-black">
                  {kpi.onTime}
                </span>
                <span className="text-base font-medium text-text-on-success">
                  {kpi.onTimeDelta}
                </span>
              </div>
            </Card>
          </section>

          {/* Secondary KPI Row */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card variant="default" className="flex flex-col justify-center rounded-xl px-5 py-6">
              <div className="flex flex-col gap-4">
                <span className="text-base text-text-on-warning">Late</span>
                <span className="font-display text-4xl font-bold leading-12 text-text-black">
                  {kpi.late}
                </span>
                <span className="text-base text-text-on-warning">{kpi.lateDelta}</span>
              </div>
            </Card>

            <Card variant="default" className="flex flex-col justify-center rounded-xl px-5 py-6">
              <div className="flex flex-col gap-4">
                <span className="text-base text-text-on-error">Absent</span>
                <span className="font-display text-4xl font-bold leading-12 text-text-black">
                  {kpi.absent}
                </span>
                <span className="text-base text-text-black">{kpi.absentNote}</span>
              </div>
            </Card>

            <Card variant="default" className="flex flex-col justify-center rounded-xl px-5 py-6">
              <div className="flex flex-col gap-4">
                <span className="text-base text-text-black">Pending review</span>
                <span className="font-display text-4xl font-bold leading-12 text-text-black">
                  {kpi.pendingReview}
                </span>
                <span className="text-base text-text-black">{kpi.pendingReviewNote}</span>
              </div>
            </Card>
          </section>

          {/* Attendance by Date */}
          <Card variant="default" className="rounded-lg">
            <CardHeader className="pb-4">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-xl font-bold leading-6 text-text-black">
                    Attendance by date
                  </h3>
                  <p className="text-sm text-text-disabled">
                    {baseAttendance.dateLabel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-md bg-bg-default p-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setDayPreset('today');
                        setShowDatePicker(false);
                      }}
                      className={
                        dayPreset === 'today'
                          ? 'bg-surface-primary text-text-link hover:bg-surface-primary'
                          : 'text-text-black'
                      }
                    >
                      Today
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setDayPreset('yesterday');
                        setShowDatePicker(false);
                      }}
                      className={
                        dayPreset === 'yesterday'
                          ? 'bg-surface-primary text-text-link hover:bg-surface-primary'
                          : 'text-text-black'
                      }
                    >
                      Yesterday
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    leftIcon={<Calendar className="size-4" />}
                    onClick={() => setShowDatePicker((prev) => !prev)}
                    className="border-brand-secondary text-text-secondary hover:bg-bg-secondary"
                  >
                    Pick a date
                  </Button>
                </div>
              </div>

              {showDatePicker && (
                <div className="mt-3 flex flex-wrap items-end gap-3 rounded-md border border-border-subtle bg-bg-subtle p-3">
                  <Input
                    label="Select date"
                    type="date"
                    value={customDate}
                    onChange={(e) => {
                      setCustomDate(e.target.value);
                      setDayPreset('custom');
                    }}
                    containerClassName="w-56"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDayPreset('today');
                      setCustomDate('2026-12-01');
                      setShowDatePicker(false);
                    }}
                  >
                    Reset to Today
                  </Button>
                </div>
              )}
            </CardHeader>

            <CardContent className="pb-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Late column */}
                <div className="flex flex-col gap-1 rounded-md border border-border-subtle bg-surface-default p-3">
                  <div className="flex items-center justify-between rounded-sm bg-status-warning-subtle px-3 py-2 text-text-black">
                    <span className="text-base font-semibold">Late</span>
                    <span className="text-xs font-semibold">Mobile</span>
                  </div>
                  {lateRecords.length > 0 ? (
                    lateRecords.map((record) => (
                      <AttendanceRow key={record.id} record={record} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 py-5 text-center">
                      <p className="text-sm text-text-disabled">
                        No late members for this date &amp; team filter.
                      </p>
                      {(dayPreset !== 'today' || selectedTeam !== 'all') && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDayPreset('today');
                            setSelectedTeam('all');
                          }}
                        >
                          Reset filters
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {/* Absent column */}
                <div className="flex flex-col gap-1 rounded-md border border-border-subtle bg-surface-default p-3">
                  <div className="flex items-center justify-between rounded-sm bg-status-error-subtle px-3 py-2 text-text-black">
                    <span className="text-base font-semibold">Absent</span>
                    <span className="text-xs font-semibold">Mobile</span>
                  </div>
                  {absentRecords.length > 0 ? (
                    absentRecords.map((record) => (
                      <AttendanceRow key={record.id} record={record} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 py-5 text-center">
                      <p className="text-sm text-text-disabled">
                        No absent members recorded for this selection.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-4 text-xs text-text-black">
                Sample phone numbers shown.
              </p>
            </CardContent>
          </Card>

          {/* Chart & Needs Review Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <PunctualityChartCard
                data={PUNCTUALITY_14_DAYS}
                isLoading={isLoading}
              />
            </div>

            <Card variant="default" className="flex flex-col rounded-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold leading-6 text-text-black">
                    Needs your review
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/admin/attendance')}
                    className="h-auto px-2 py-1 text-xs font-medium text-brand-blue"
                  >
                    Open All
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-5 pb-6">
                {reviewItems.length > 0 ? (
                  reviewItems.map((item) => (
                    <div key={item.id} className="flex items-start gap-2.5">
                      <div
                        className={[
                          'mt-1 flex size-9.5 shrink-0 items-center justify-center rounded-pill font-display text-sm font-bold',
                          REVIEW_AVATAR_CLASSES[item.avatarTone],
                        ].join(' ')}
                      >
                        {item.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <Badge variant={item.statusVariant} className="mb-1">
                          {item.statusLabel}
                        </Badge>
                        <p className="truncate text-base font-bold leading-5 text-text-black">
                          {item.name}
                        </p>
                        <p className="text-xs leading-4 text-text-black">
                          {item.reason}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-bg-subtle p-6 text-center">
                    <p className="text-sm font-medium text-text-black">
                      All caught up
                    </p>
                    <p className="text-xs text-text-disabled">
                      No attendance exceptions pending review for this team.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* Live in Office & Teams Compared Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card variant="default" className="flex flex-col rounded-xl lg:col-span-2">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold leading-6 text-text-black">
                    Live in the office now
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/admin/office')}
                    className="h-auto px-2 py-1 text-xs font-medium text-brand-blue"
                  >
                    Enter office
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-4 pb-6">
                {liveMembers.length > 0 ? (
                  liveMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={[
                            'flex size-9.5 shrink-0 items-center justify-center rounded-pill font-display text-sm font-bold',
                            OFFICE_AVATAR_CLASSES[member.avatarTone],
                          ].join(' ')}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-base font-bold leading-5 text-text-black">
                            {member.name}
                          </p>
                          <p className="truncate text-xs leading-4 text-text-disabled">
                            {member.room} · {member.availability}
                          </p>
                        </div>
                      </div>

                      <span
                        title={member.availability}
                        aria-label={member.availability}
                        className={[
                          'size-3 shrink-0 rounded-pill',
                          member.availability === 'Available'
                            ? 'bg-status-success'
                            : 'bg-status-warning',
                        ].join(' ')}
                      />
                    </div>
                  ))
                ) : (
                  <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-bg-subtle p-6 text-center text-sm text-text-disabled">
                    No members from this team are live in the virtual office right now.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card variant="default" className="flex flex-col justify-between rounded-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold leading-6 text-text-black">
                    Teams compared
                  </h3>
                  <span className="text-xs text-text-disabled">this week</span>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-6 pb-6">
                <div className="flex flex-col gap-5">
                  {TEAMS_COMPARED_ITEMS.map((team) => {
                    const isHighlighted =
                      selectedTeam === 'all' || selectedTeam === team.id;

                    return (
                      <div
                        key={team.id}
                        className={[
                          'flex flex-col gap-2 transition-opacity',
                          isHighlighted ? 'opacity-100' : 'opacity-45',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-text-black">{team.name}</span>
                          <span className="flex items-center gap-1.5">
                            <span className="font-medium text-text-black">
                              {team.punctualPercent}%
                            </span>
                            <span className="text-xs text-text-disabled">
                              punctual
                            </span>
                          </span>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-primary">
                          <div
                            className={[
                              'h-full rounded-pill transition-all',
                              TEAM_BAR_CLASSES[team.barTone],
                            ].join(' ')}
                            style={{ width: `${team.punctualPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-surface-elevated p-4 text-sm leading-5 text-text-disabled">
                  Connected time shows time connected to the office, not productive work.
                </div>
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

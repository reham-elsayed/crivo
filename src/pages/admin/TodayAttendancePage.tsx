import {
  AlertCircle,
  Calendar,
  Download,
  FilterX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import type { BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAdjustAttendance, useAttendance } from '../../hooks/useAttendance';
import { attendanceService } from '../../services/attendanceService';
import type {
  AttendanceFilters,
  AttendanceRecord,
  AttendanceRole,
  AttendanceStatus,
  AttendanceTeam,
} from '../../types/attendance';

interface StatusMeta {
  label: string;
  badgeVariant: BadgeVariant;
  dotClass: string;
  barClass: string;
}

const STATUS_META: Record<AttendanceStatus, StatusMeta> = {
  on_time: {
    label: 'On time',
    badgeVariant: 'status-success',
    dotClass: 'bg-status-success',
    barClass: 'bg-status-success',
  },
  late: {
    label: 'Late',
    badgeVariant: 'status-warning',
    dotClass: 'bg-status-warning',
    barClass: 'bg-status-warning',
  },
  absent: {
    label: 'Absent',
    badgeVariant: 'status-error',
    dotClass: 'bg-status-error',
    barClass: 'bg-status-error',
  },
  partial: {
    label: 'Partial',
    badgeVariant: 'status-info',
    dotClass: 'bg-status-info',
    barClass: 'bg-status-info',
  },
  excused: {
    label: 'Excused',
    badgeVariant: 'surface-secondary',
    dotClass: 'bg-brand-secondary',
    barClass: 'bg-brand-secondary',
  },
  pending_review: {
    label: 'Pending review',
    badgeVariant: 'surface-primary',
    dotClass: 'bg-brand-primary',
    barClass: 'bg-brand-primary',
  },
};

const KPI_ORDER: AttendanceStatus[] = [
  'on_time',
  'late',
  'absent',
  'partial',
  'excused',
  'pending_review',
];

const DEFAULT_FILTERS: AttendanceFilters = {
  date: '2026-01-21',
  team: 'all',
  role: 'all',
  status: 'all',
};

function formatConnectedDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function formatLateness(minutes: number, firstJoin: string | null): string {
  if (firstJoin === null) return '—';
  if (minutes <= 0) return '0m';
  return `${minutes}m`;
}

function AttendanceTableSkeleton() {
  return (
    <tbody className="divide-y divide-border-subtle/60" aria-label="Loading attendance records">
      {Array.from({ length: 6 }).map((_, index) => (
        <tr key={index} className="animate-pulse">
          <td className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="size-9 shrink-0 rounded-pill bg-bg-subtle" />
              <div className="flex flex-col gap-1.5">
                <div className="h-3.5 w-28 rounded-sm bg-bg-subtle" />
                <div className="h-3 w-16 rounded-sm bg-bg-subtle" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-16 rounded-sm bg-bg-subtle" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-24 rounded-sm bg-bg-subtle" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-12 rounded-sm bg-bg-subtle" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-10 rounded-sm bg-bg-subtle" />
          </td>
          <td className="px-4 py-3.5">
            <div className="flex flex-col gap-1.5">
              <div className="h-3.5 w-14 rounded-sm bg-bg-subtle" />
              <div className="h-1.5 w-24 rounded-pill bg-bg-subtle" />
            </div>
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-6 rounded-sm bg-bg-subtle" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-6 w-20 rounded-pill bg-bg-subtle" />
          </td>
          <td className="px-5 py-3.5 text-right">
            <div className="ml-auto h-8 w-16 rounded-md bg-bg-subtle" />
          </td>
        </tr>
      ))}
    </tbody>
  );
}

interface AdjustAttendanceModalProps {
  record: AttendanceRecord;
  onClose: () => void;
}

function AdjustAttendanceModal({ record, onClose }: AdjustAttendanceModalProps) {
  const [nextStatus, setNextStatus] = useState<AttendanceStatus>(record.status);
  const [reason, setReason] = useState(record.correctionReason ?? '');
  const [validationError, setValidationError] = useState('');

  const adjustMutation = useAdjustAttendance();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !adjustMutation.isPending) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [adjustMutation.isPending, onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError('Correction reason is required.');
      return;
    }

    setValidationError('');
    adjustMutation.mutate(
      {
        id: record.id,
        status: nextStatus,
        reason: trimmed,
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const currentMeta = STATUS_META[record.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-1000/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjust-attendance-title"
      onClick={() => {
        if (!adjustMutation.isPending) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-lg border border-border-subtle bg-surface-default shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-border-subtle px-6 py-4">
          <div>
            <h2
              id="adjust-attendance-title"
              className="font-display text-lg font-bold text-text-black"
            >
              Adjust attendance
            </h2>
            <p className="mt-0.5 text-xs text-text-disabled">
              Manual status overrides are logged for verification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={adjustMutation.isPending}
            aria-label="Close modal"
            className="rounded-md p-1 text-text-disabled transition-colors hover:bg-bg-subtle hover:text-text-black disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
          <div className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-subtle/60 px-4 py-3">
            <div className="flex items-center gap-3">
              <div
                className={[
                  'flex size-9 shrink-0 items-center justify-center rounded-pill font-display text-xs font-bold',
                  record.avatarBgClass,
                ].join(' ')}
              >
                {record.initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-text-black">
                  {record.memberName}
                </p>
                <p className="text-xs text-text-disabled">
                  {record.role} • {record.team}
                </p>
              </div>
            </div>
            <Badge variant={currentMeta.badgeVariant}>{currentMeta.label}</Badge>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="adjust-status-select"
              className="text-sm font-semibold text-text-black"
            >
              New status
            </label>
            <select
              id="adjust-status-select"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as AttendanceStatus)}
              disabled={adjustMutation.isPending}
              className="h-10 rounded-md border border-border-default bg-surface-default px-3 font-sans text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15 disabled:bg-bg-subtle"
            >
              {KPI_ORDER.map((statusKey) => (
                <option key={statusKey} value={statusKey}>
                  {STATUS_META[statusKey].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="adjust-reason-textarea"
              className="text-sm font-semibold text-text-black"
            >
              Correction reason <span className="text-status-error">*</span>
            </label>
            <textarea
              id="adjust-reason-textarea"
              rows={3}
              required
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (validationError) setValidationError('');
              }}
              disabled={adjustMutation.isPending}
              placeholder="Explain why this attendance record is being adjusted..."
              className={[
                'w-full resize-none rounded-md border bg-surface-default px-3.5 py-2.5 font-sans text-sm text-text-black placeholder:text-text-disabled',
                'focus:outline-none focus:ring-2 disabled:bg-bg-subtle disabled:text-text-disabled',
                validationError
                  ? 'border-status-error focus:border-status-error focus:ring-status-error/15'
                  : 'border-border-default focus:border-border-focused focus:ring-border-focused/15',
              ].join(' ')}
            />
            {validationError && (
              <p role="alert" className="text-xs font-medium text-status-error">
                {validationError}
              </p>
            )}
          </div>

          {adjustMutation.isError && (
            <p role="alert" className="text-xs font-medium text-status-error">
              Unable to save adjustment. Please try again.
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={adjustMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={adjustMutation.isPending}
            >
              Save adjustment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TodayAttendancePage() {
  const [filters, setFilters] = useState<AttendanceFilters>(DEFAULT_FILTERS);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  const {
    data: records = [],
    isLoading,
    isError,
    refetch,
  } = useAttendance(filters);

  // Unfiltered status query for the current date/team/role so KPI counts remain
  // accurate even while a specific status card is toggled on.
  const kpiQuery = useAttendance({
    date: filters.date,
    team: filters.team,
    role: filters.role,
    status: 'all',
  });

  const kpiCounts = useMemo(() => {
    const counts: Record<AttendanceStatus, number> = {
      on_time: 0,
      late: 0,
      absent: 0,
      partial: 0,
      excused: 0,
      pending_review: 0,
    };
    for (const item of kpiQuery.data ?? []) {
      counts[item.status] += 1;
    }
    return counts;
  }, [kpiQuery.data]);

  const hasActiveFilters =
    filters.team !== 'all' || filters.role !== 'all' || filters.status !== 'all';

  const handleToggleKpiStatus = (status: AttendanceStatus) => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? 'all' : status,
    }));
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({
      ...prev,
      team: 'all',
      role: 'all',
      status: 'all',
    }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-text-black">
            Today&apos;s attendance
          </h1>
          <p className="mt-1 text-sm text-text-disabled">
            Statuses are final only after each session and its verification window end.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          leftIcon={<Download className="size-4" />}
          disabled={isLoading || records.length === 0}
          onClick={() => attendanceService.exportAttendanceCsv(records)}
        >
          Export CSV
        </Button>
      </div>

      {/* 6 KPI Status Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {KPI_ORDER.map((statusKey) => {
          const meta = STATUS_META[statusKey];
          const isActive = filters.status === statusKey;
          const count = kpiCounts[statusKey];

          return (
            <button
              key={statusKey}
              type="button"
              onClick={() => handleToggleKpiStatus(statusKey)}
              aria-pressed={isActive}
              className={[
                'flex cursor-pointer flex-col justify-between gap-2.5 rounded-lg border p-4 text-left transition-all',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused focus-visible:ring-offset-2',
                isActive
                  ? 'border-brand-primary bg-bg-primary shadow-sm ring-2 ring-brand-primary/20'
                  : 'border-border-subtle bg-surface-default shadow-xs hover:border-border-strong',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-disabled">
                  <span
                    className={['size-2 shrink-0 rounded-pill', meta.dotClass].join(' ')}
                    aria-hidden="true"
                  />
                  {meta.label}
                </span>
              </div>
              <span className="font-display text-2xl font-bold text-text-black">
                {kpiQuery.isLoading ? '—' : count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar Row */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Date selector */}
            <div className="relative flex h-10 items-center rounded-md border border-border-default bg-surface-default px-3 focus-within:border-border-focused focus-within:ring-2 focus-within:ring-border-focused/15">
              <Calendar className="mr-2 size-4 shrink-0 text-icon-disabled" />
              <input
                type="date"
                aria-label="Attendance date"
                value={filters.date}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    date: e.target.value || DEFAULT_FILTERS.date,
                  }))
                }
                className="bg-transparent font-sans text-sm text-text-black focus:outline-none"
              />
            </div>

            {/* Team filter */}
            <select
              aria-label="Filter by team"
              value={filters.team}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  team: e.target.value as 'all' | AttendanceTeam,
                }))
              }
              className="h-10 rounded-md border border-border-default bg-surface-default px-3 font-sans text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
            >
              <option value="all">All teams</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="UI/UX">UI/UX</option>
            </select>

            {/* Role filter */}
            <select
              aria-label="Filter by role"
              value={filters.role}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  role: e.target.value as 'all' | AttendanceRole,
                }))
              }
              className="h-10 rounded-md border border-border-default bg-surface-default px-3 font-sans text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
            >
              <option value="all">All roles</option>
              <option value="Mentor">Mentor</option>
              <option value="Student">Student</option>
            </select>

            {/* Status filter */}
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: e.target.value as 'all' | AttendanceStatus,
                }))
              }
              className="h-10 rounded-md border border-border-default bg-surface-default px-3 font-sans text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
            >
              <option value="all">All status</option>
              {KPI_ORDER.map((statusKey) => (
                <option key={statusKey} value={statusKey}>
                  {STATUS_META[statusKey].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<FilterX className="size-4" />}
                onClick={handleResetFilters}
              >
                Clear filters
              </Button>
            )}
            <span className="text-xs font-medium text-text-disabled">
              {isLoading ? 'Loading…' : `${records.length} member${records.length === 1 ? '' : 's'}`}
            </span>
          </div>
        </div>
      </Card>

      {/* Attendance Table */}
      <Card>
        {isError ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <div className="flex size-11 items-center justify-center rounded-pill bg-status-error-subtle text-status-error">
              <AlertCircle className="size-5" />
            </div>
            <div>
              <p className="font-display text-base font-semibold text-text-black">
                Failed to load attendance records
              </p>
              <p className="mt-1 text-sm text-text-disabled">
                There was a problem retrieving today&apos;s attendance data.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-subtle bg-bg-subtle/60 text-xs font-semibold uppercase tracking-wider text-text-disabled">
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-4 py-3.5">Team</th>
                  <th className="px-4 py-3.5">Scheduled</th>
                  <th className="px-4 py-3.5">First join</th>
                  <th className="px-4 py-3.5">Counted lateness</th>
                  <th className="px-4 py-3.5">Connected</th>
                  <th className="px-4 py-3.5">Disconnects</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>

              {isLoading ? (
                <AttendanceTableSkeleton />
              ) : records.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={9} className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-pill bg-bg-subtle text-text-disabled">
                          <SlidersHorizontal className="size-5" />
                        </div>
                        <div>
                          <p className="font-display text-base font-semibold text-text-black">
                            No matching attendance records
                          </p>
                          <p className="mt-1 text-sm text-text-disabled">
                            Try adjusting or clearing your active filters.
                          </p>
                        </div>
                        {hasActiveFilters && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleResetFilters}
                          >
                            Clear filters
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border-subtle/60 text-sm">
                  {records.map((record) => {
                    const meta = STATUS_META[record.status];
                    const ratio =
                      record.scheduledMinutes > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (record.connectedMinutes / record.scheduledMinutes) * 100
                            )
                          )
                        : 0;

                    return (
                      <tr
                        key={record.id}
                        className="transition-colors hover:bg-bg-subtle/40"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={[
                                'flex size-9 shrink-0 items-center justify-center rounded-pill font-display text-xs font-bold',
                                record.avatarBgClass,
                              ].join(' ')}
                            >
                              {record.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-text-black">
                                {record.memberName}
                              </p>
                              <p className="text-xs text-text-disabled">
                                {record.role}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 font-medium text-text-black">
                          {record.team}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap text-text-disabled">
                          {record.scheduledRange}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-text-black">
                          {record.firstJoin ?? '—'}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap text-text-black">
                          {formatLateness(
                            record.countedLatenessMinutes,
                            record.firstJoin
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex w-28 flex-col gap-1.5">
                            <span className="text-xs font-semibold text-text-black">
                              {formatConnectedDuration(record.connectedMinutes)}
                            </span>
                            <div
                              className="h-1.5 w-full overflow-hidden rounded-pill bg-bg-subtle"
                              role="progressbar"
                              aria-valuenow={ratio}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${record.memberName} connected ${ratio}%`}
                            >
                              <div
                                className={[
                                  'h-full rounded-pill transition-all',
                                  meta.barClass,
                                ].join(' ')}
                                style={{ width: `${ratio}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 font-medium text-text-black">
                          {record.disconnects}
                        </td>

                        <td className="px-4 py-3.5">
                          <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedRecord(record)}
                          >
                            Adjust
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>
        )}
      </Card>

      {/* Adjust Attendance Modal */}
      {selectedRecord && (
        <AdjustAttendanceModal
          key={selectedRecord.id}
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
}

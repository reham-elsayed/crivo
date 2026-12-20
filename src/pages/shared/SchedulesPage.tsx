import {
  AlertCircle,
  Calendar,
  Clock,
  LogIn,
  MapPin,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import type { BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import {
  useCreateSchedule,
  useDeleteSchedule,
  useSchedules,
  useUpdateSchedule,
} from '../../hooks/useSchedules';
import type {
  CreateSchedulePayload,
  ScheduleAudience,
  ScheduleColorVariant,
  ScheduleEvent,
  ScheduleType,
} from '../../types/schedule';

export interface SchedulesPageProps {
  mode: 'admin' | 'student';
}

const DAYS = [
  { index: 0, label: 'Sat 28' },
  { index: 1, label: 'Sun 29' },
  { index: 2, label: 'Mon 30' },
  { index: 3, label: 'Tue 1' },
  { index: 4, label: 'Wed 2' },
  { index: 5, label: 'Thu 3' },
  { index: 6, label: 'Fri 4' },
] as const;

const START_HOUR = 9;
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;
const ROW_HEIGHT_PX = 56;

const AUDIENCE_OPTIONS: { value: ScheduleAudience; label: string }[] = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'mentors', label: 'Mentors' },
  { value: 'students', label: 'Students' },
];

const TYPE_LABELS: Record<ScheduleType, string> = {
  cohort: 'Cohort session',
  office_hours: 'Office hours',
  review: 'Review',
  extra: 'Extra session',
  holiday: 'Public holiday',
};

const TYPE_BADGE_VARIANTS: Record<ScheduleType, BadgeVariant> = {
  cohort: 'surface-primary',
  office_hours: 'status-info',
  review: 'surface-secondary',
  extra: 'status-warning',
  holiday: 'status-error',
};

const EVENT_COLOR_CLASSES: Record<
  ScheduleColorVariant,
  { container: string; title: string; meta: string }
> = {
  purple: {
    container:
      'bg-primary-50 border-primary-200 hover:border-primary-400',
    title: 'text-primary-900',
    meta: 'text-primary-700',
  },
  blue: {
    container:
      'bg-info-50 border-info-200 hover:border-info-400',
    title: 'text-info-900',
    meta: 'text-info-700',
  },
  teal: {
    container:
      'bg-secondary-50 border-secondary-200 hover:border-secondary-400',
    title: 'text-secondary-900',
    meta: 'text-secondary-700',
  },
  pink: {
    container:
      'bg-accent-pink/15 border-accent-pink/40 hover:border-accent-pink',
    title: 'text-text-black',
    meta: 'text-gray-700',
  },
  amber: {
    container:
      'bg-warning-50 border-warning-200 hover:border-warning-400',
    title: 'text-warning-900',
    meta: 'text-warning-700',
  },
  neutral: {
    container:
      'bg-gray-50 border-gray-200 hover:border-gray-400',
    title: 'text-gray-700',
    meta: 'text-gray-500',
  },
};

function formatHourLabel(hour24: number): string {
  const whole = Math.floor(hour24);
  const minutes = Math.round((hour24 - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const hour12 = whole % 12 === 0 ? 12 : whole % 12;
  if (minutes === 0) {
    return `${hour12}:00 ${suffix}`;
  }
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${suffix}`;
}

function formatGutterHour(hour24: number): string {
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${suffix}`;
}

function formatTimeRange(startHour: number, durationHours: number): string {
  return `${formatHourLabel(startHour)}–${formatHourLabel(startHour + durationHours)}`;
}

interface ScheduleFormState {
  title: string;
  type: ScheduleType;
  audience: ScheduleAudience;
  dayIndex: number;
  startHour: number;
  durationHours: number;
  graceLabel: string;
  colorVariant: ScheduleColorVariant;
  hostName: string;
  roomName: string;
}

const DEFAULT_FORM_STATE: ScheduleFormState = {
  title: '',
  type: 'cohort',
  audience: 'students',
  dayIndex: 0,
  startHour: 10,
  durationHours: 2,
  graceLabel: '10 min grace',
  colorVariant: 'purple',
  hostName: '',
  roomName: '',
};

function formFromEvent(event: ScheduleEvent): ScheduleFormState {
  return {
    title: event.title,
    type: event.type,
    audience: event.audience,
    dayIndex: event.dayIndex,
    startHour: event.startHour,
    durationHours: event.durationHours,
    graceLabel: event.graceLabel,
    colorVariant: event.colorVariant,
    hostName: event.hostName ?? '',
    roomName: event.roomName ?? '',
  };
}

function CalendarSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="min-w-[880px]">
        <div className="grid grid-cols-[76px_repeat(7,1fr)] border-b border-border-subtle bg-bg-subtle">
          <div className="h-11 border-r border-border-subtle" />
          {DAYS.map((day) => (
            <div
              key={day.index}
              className="flex h-11 items-center justify-center border-r border-border-subtle last:border-r-0"
            >
              <div className="h-3.5 w-14 animate-pulse rounded-sm bg-gray-200" />
            </div>
          ))}
        </div>
        <div className="divide-y divide-border-subtle">
          {HOURS.slice(0, 8).map((hour) => (
            <div key={hour} className="grid h-14 grid-cols-[76px_repeat(7,1fr)]">
              <div className="flex items-start justify-end border-r border-border-subtle px-2.5 pt-2">
                <div className="h-3 w-10 animate-pulse rounded-sm bg-gray-200" />
              </div>
              {DAYS.map((day) => (
                <div
                  key={day.index}
                  className="border-r border-border-subtle p-1.5 last:border-r-0"
                >
                  {(hour + day.index) % 5 === 0 && (
                    <div className="h-full w-full animate-pulse rounded-md bg-gray-100" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export function SchedulesPage({ mode }: SchedulesPageProps) {
  const isAdmin = mode === 'admin';
  const navigate = useNavigate();

  const [audience, setAudience] = useState<ScheduleAudience>('everyone');
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<ScheduleFormState>(DEFAULT_FORM_STATE);
  const [formError, setFormError] = useState<string | null>(null);

  const effectiveAudience: ScheduleAudience = isAdmin ? audience : 'students';
  const { data: schedules = [], isLoading, isError, refetch } = useSchedules(
    effectiveAudience,
    mode
  );

  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule();
  const deleteMutation = useDeleteSchedule();

  const eventsByDay = useMemo(() => {
    const grouped = new Map<number, ScheduleEvent[]>();
    for (const day of DAYS) {
      grouped.set(day.index, []);
    }
    for (const event of schedules) {
      const bucket = grouped.get(event.dayIndex);
      if (bucket) {
        bucket.push(event);
      }
    }
    return grouped;
  }, [schedules]);

  const isModalOpen = isCreating || selectedEvent !== null;
  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  function openCreateModal() {
    setSelectedEvent(null);
    setForm({
      ...DEFAULT_FORM_STATE,
      audience: audience === 'everyone' ? 'students' : audience,
    });
    setFormError(null);
    setIsCreating(true);
  }

  function openEventModal(event: ScheduleEvent) {
    setIsCreating(false);
    setSelectedEvent(event);
    setForm(formFromEvent(event));
    setFormError(null);
  }

  function closeModal() {
    if (isMutating) return;
    setIsCreating(false);
    setSelectedEvent(null);
    setFormError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFormError('Session title is required.');
      return;
    }
    if (form.durationHours <= 0 || form.durationHours > 12) {
      setFormError('Duration must be between 0.5 and 12 hours.');
      return;
    }

    const payload: CreateSchedulePayload = {
      title: trimmedTitle,
      type: form.type,
      audience: form.audience,
      dayIndex: form.dayIndex,
      startHour: form.startHour,
      durationHours: form.durationHours,
      timeLabel: formatTimeRange(form.startHour, form.durationHours),
      graceLabel:
        form.type === 'holiday' ? '' : form.graceLabel.trim() || '10 min grace',
      colorVariant: form.type === 'holiday' ? 'neutral' : form.colorVariant,
      hostName: form.hostName.trim() || undefined,
      roomName: form.roomName.trim() || undefined,
    };

    try {
      if (isCreating) {
        await createMutation.mutateAsync(payload);
      } else if (selectedEvent) {
        await updateMutation.mutateAsync({ id: selectedEvent.id, patch: payload });
      }
      setIsCreating(false);
      setSelectedEvent(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save schedule.'
      );
    }
  }

  async function handleDelete() {
    if (!selectedEvent) return;
    try {
      await deleteMutation.mutateAsync(selectedEvent.id);
      setSelectedEvent(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to delete schedule.'
      );
    }
  }

  const gridHeightPx = HOURS.length * ROW_HEIGHT_PX;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-text-black">
            {isAdmin ? 'Schedules' : 'My Schedule'}
          </h1>
          <p className="text-sm text-gray-500">
            Recurring weekly sessions in Africa/Cairo. Changes apply forward;
            past reports keep their original policy.
          </p>
        </div>

        {/* Admin Toolbar Controls */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter schedule audience"
              className="inline-flex items-center rounded-md border border-border-subtle bg-surface-default p-1 shadow-xs"
            >
              {AUDIENCE_OPTIONS.map((opt) => {
                const active = audience === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAudience(opt.value)}
                    aria-pressed={active}
                    className={[
                      'cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'bg-brand-primary text-text-inverse shadow-xs'
                        : 'text-gray-600 hover:bg-bg-subtle hover:text-text-black',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="size-4" />}
              onClick={openCreateModal}
            >
              New schedule
            </Button>
          </div>
        )}
      </div>

      {/* Main Content States */}
      {isLoading ? (
        <CalendarSkeleton />
      ) : isError ? (
        <Card className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-status-error-subtle text-status-error">
            <AlertCircle className="size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-text-black">
              Failed to load schedules
            </h2>
            <p className="text-sm text-gray-500">
              There was a problem loading the weekly calendar. Please try again.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      ) : schedules.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 p-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-bg-primary text-text-primary">
            <Calendar className="size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-text-black">
              No sessions scheduled
            </h2>
            <p className="text-sm text-gray-500">
              {isAdmin
                ? 'No sessions match the selected audience filter.'
                : 'You have no recurring sessions scheduled for this week.'}
            </p>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2 pt-1">
              {audience !== 'everyone' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAudience('everyone')}
                >
                  Show everyone
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-4" />}
                onClick={openCreateModal}
              >
                New schedule
              </Button>
            </div>
          )}
        </Card>
      ) : (
        /* Weekly Time-Grid Calendar */
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[880px]">
              {/* Day Column Headers */}
              <div className="sticky top-0 z-20 grid grid-cols-[76px_repeat(7,minmax(0,1fr))] border-b border-border-subtle bg-bg-subtle">
                <div className="sticky left-0 z-30 flex h-11 items-center justify-center border-r border-border-subtle bg-bg-subtle text-xs font-medium text-gray-500">
                  GMT+2
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day.index}
                    className="flex h-11 items-center justify-center border-r border-border-subtle text-xs font-semibold text-text-black last:border-r-0"
                  >
                    {day.label}
                  </div>
                ))}
              </div>

              {/* Time Grid Body */}
              <div
                className="relative grid grid-cols-[76px_repeat(7,minmax(0,1fr))]"
                style={{ height: `${gridHeightPx}px` }}
              >
                {/* Sticky Left Hour Gutter */}
                <div className="sticky left-0 z-10 border-r border-border-subtle bg-surface-default">
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="flex items-start justify-end border-b border-border-subtle/70 px-2.5 pt-1.5 text-xs font-medium text-gray-500 last:border-b-0"
                      style={{ height: `${ROW_HEIGHT_PX}px` }}
                    >
                      {formatGutterHour(hour)}
                    </div>
                  ))}
                </div>

                {/* Day Columns */}
                {DAYS.map((day) => {
                  const dayEvents = eventsByDay.get(day.index) ?? [];
                  return (
                    <div
                      key={day.index}
                      className="relative border-r border-border-subtle last:border-r-0"
                    >
                      {/* Hour Grid Lines */}
                      {HOURS.map((hour) => (
                        <div
                          key={hour}
                          className="border-b border-border-subtle/70 last:border-b-0"
                          style={{ height: `${ROW_HEIGHT_PX}px` }}
                        />
                      ))}

                      {/* Positioned Schedule Event Blocks */}
                      {dayEvents.map((event) => {
                        const topPx =
                          (event.startHour - START_HOUR) * ROW_HEIGHT_PX + 3;
                        const heightPx = Math.max(
                          event.durationHours * ROW_HEIGHT_PX - 6,
                          32
                        );
                        const colors = EVENT_COLOR_CLASSES[event.colorVariant];
                        const isHoliday = event.type === 'holiday';

                        return (
                          <button
                            key={event.id}
                            type="button"
                            onClick={() => openEventModal(event)}
                            style={{
                              top: `${topPx}px`,
                              height: `${heightPx}px`,
                            }}
                            className={[
                              'absolute right-1.5 left-1.5 flex cursor-pointer flex-col overflow-hidden rounded-md border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused',
                              isHoliday
                                ? 'items-center justify-center text-center'
                                : 'justify-between',
                              colors.container,
                            ].join(' ')}
                          >
                            {isHoliday ? (
                              <span
                                className={[
                                  'text-xs font-medium',
                                  colors.title,
                                ].join(' ')}
                              >
                                {event.title}
                              </span>
                            ) : (
                              <>
                                <div className="flex flex-col gap-0.5">
                                  <span
                                    className={[
                                      'line-clamp-1 text-xs font-semibold',
                                      colors.title,
                                    ].join(' ')}
                                  >
                                    {event.title}
                                  </span>
                                  <span
                                    className={[
                                      'line-clamp-1 text-caption-1 font-medium',
                                      colors.meta,
                                    ].join(' ')}
                                  >
                                    {event.timeLabel}
                                  </span>
                                </div>
                                {event.graceLabel && (
                                  <span
                                    className={[
                                      'line-clamp-1 text-caption-1 opacity-85',
                                      colors.meta,
                                    ].join(' ')}
                                  >
                                    {event.graceLabel}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Session Details / Create & Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-1000/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          onClick={closeModal}
        >
          <Card
            variant="default"
            className="w-full max-w-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-border-subtle px-6 py-4">
              <div className="flex flex-col gap-1">
                <h2
                  id="schedule-modal-title"
                  className="font-display text-lg font-bold text-text-black"
                >
                  {isAdmin
                    ? isCreating
                      ? 'New schedule'
                      : 'Edit schedule'
                    : selectedEvent?.title}
                </h2>
                {!isAdmin && selectedEvent && (
                  <div className="flex items-center gap-2">
                    <Badge variant={TYPE_BADGE_VARIANTS[selectedEvent.type]}>
                      {TYPE_LABELS[selectedEvent.type]}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {DAYS.find((d) => d.index === selectedEvent.dayIndex)?.label}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-md p-1.5 text-gray-500 transition-colors hover:bg-bg-subtle hover:text-text-black"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            {isAdmin ? (
              <form onSubmit={handleSave} className="flex flex-col gap-4 p-6">
                <Input
                  label="Session title"
                  placeholder="e.g. Frontend cohort"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  required
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-text-black">
                      Session type
                    </span>
                    <select
                      value={form.type}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          type: e.target.value as ScheduleType,
                        }))
                      }
                      className="h-12 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
                    >
                      <option value="cohort">Cohort session</option>
                      <option value="office_hours">Office hours</option>
                      <option value="review">Review</option>
                      <option value="extra">Extra session</option>
                      <option value="holiday">Public holiday</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-text-black">
                      Audience
                    </span>
                    <select
                      value={form.audience}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          audience: e.target.value as ScheduleAudience,
                        }))
                      }
                      className="h-12 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
                    >
                      {AUDIENCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-text-black">
                      Day
                    </span>
                    <select
                      value={form.dayIndex}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          dayIndex: Number(e.target.value),
                        }))
                      }
                      className="h-12 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
                    >
                      {DAYS.map((d) => (
                        <option key={d.index} value={d.index}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-text-black">
                      Start hour
                    </span>
                    <select
                      value={form.startHour}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          startHour: Number(e.target.value),
                        }))
                      }
                      className="h-12 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15"
                    >
                      {HOURS.map((h) => (
                        <option key={h} value={h}>
                          {formatHourLabel(h)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Input
                    label="Duration (hrs)"
                    type="number"
                    min="0.5"
                    max="12"
                    step="0.5"
                    value={form.durationHours}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        durationHours: Number(e.target.value),
                      }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Grace policy"
                    placeholder="10 min grace"
                    value={form.graceLabel}
                    disabled={form.type === 'holiday'}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, graceLabel: e.target.value }))
                    }
                  />

                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-text-black">
                      Color tag
                    </span>
                    <select
                      value={form.colorVariant}
                      disabled={form.type === 'holiday'}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          colorVariant: e.target.value as ScheduleColorVariant,
                        }))
                      }
                      className="h-12 rounded-md border border-border-default bg-surface-default px-3 text-sm text-text-black focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-border-focused/15 disabled:cursor-not-allowed disabled:bg-bg-subtle"
                    >
                      <option value="purple">Purple</option>
                      <option value="blue">Blue</option>
                      <option value="teal">Teal</option>
                      <option value="pink">Pink</option>
                      <option value="amber">Amber</option>
                      <option value="neutral">Neutral</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Host (optional)"
                    placeholder="e.g. Omar Haddad"
                    value={form.hostName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, hostName: e.target.value }))
                    }
                  />
                  <Input
                    label="Room (optional)"
                    placeholder="e.g. Frontend Studio A"
                    value={form.roomName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, roomName: e.target.value }))
                    }
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-status-error">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-border-subtle pt-4">
                  {!isCreating && selectedEvent ? (
                    <Button
                      variant="destructive"
                      size="sm"
                      leftIcon={<Trash2 className="size-4" />}
                      isLoading={deleteMutation.isPending}
                      disabled={isMutating}
                      onClick={() => void handleDelete()}
                    >
                      Delete
                    </Button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="md"
                      disabled={isMutating}
                      onClick={closeModal}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={
                        createMutation.isPending || updateMutation.isPending
                      }
                      disabled={isMutating}
                    >
                      {isCreating ? 'Create schedule' : 'Save changes'}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              selectedEvent && (
                <div className="flex flex-col gap-5 p-6">
                  <div className="flex flex-col gap-3 rounded-md border border-border-subtle bg-bg-subtle p-4">
                    <div className="flex items-center gap-2.5 text-sm text-text-black">
                      <Clock className="size-4 shrink-0 text-icon-primary" />
                      <span className="font-medium">
                        {selectedEvent.timeLabel}
                      </span>
                      {selectedEvent.graceLabel && (
                        <Badge variant="surface-primary" dot={false}>
                          {selectedEvent.graceLabel}
                        </Badge>
                      )}
                    </div>

                    {selectedEvent.hostName && (
                      <div className="flex items-center gap-2.5 text-sm text-gray-700">
                        <User className="size-4 shrink-0 text-gray-500" />
                        <span>Host: {selectedEvent.hostName}</span>
                      </div>
                    )}

                    {selectedEvent.roomName && (
                      <div className="flex items-center gap-2.5 text-sm text-gray-700">
                        <MapPin className="size-4 shrink-0 text-gray-500" />
                        <span>Room: {selectedEvent.roomName}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-border-subtle pt-4">
                    <Button variant="outline" size="md" onClick={closeModal}>
                      Close
                    </Button>
                    {selectedEvent.type !== 'holiday' && (
                      <Button
                        variant="primary"
                        size="md"
                        leftIcon={<LogIn className="size-4" />}
                        onClick={() => navigate('/student/office')}
                      >
                        Join session
                      </Button>
                    )}
                  </div>
                </div>
              )
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

import type { BadgeVariant } from '../components/ui/Badge';

export type TeamFilter = 'all' | 'frontend' | 'backend' | 'uiux';

export type DayPreset = 'today' | 'yesterday' | 'custom';

export interface TeamTabOption {
  id: TeamFilter;
  label: string;
}

export interface OverviewKpiSummary {
  expectedTotal: number;
  presentNow: number;
  onTime: number;
  onTimeDelta: string;
  late: number;
  lateDelta: string;
  absent: number;
  absentNote: string;
  pendingReview: number;
  pendingReviewNote: string;
}

export interface AttendanceContactRecord {
  id: string;
  name: string;
  initials: string;
  phone: string;
  team: Exclude<TeamFilter, 'all'>;
  avatarTone: 'amber' | 'primary';
}

export interface DayAttendanceSnapshot {
  dateLabel: string;
  late: AttendanceContactRecord[];
  absent: AttendanceContactRecord[];
}

export interface PunctualityDayPoint {
  id: string;
  label: string;
  fullDate: string;
  onTime: number;
  late: number;
  absent: number;
}

export type ReviewAvatarTone = 'warning' | 'purple' | 'error' | 'success';

export interface ReviewQueueItem {
  id: string;
  name: string;
  initials: string;
  statusLabel: string;
  statusVariant: BadgeVariant;
  reason: string;
  team: Exclude<TeamFilter, 'all'>;
  avatarTone: ReviewAvatarTone;
}

export type OfficeAvatarTone =
  | 'purple'
  | 'blue'
  | 'cyan'
  | 'success'
  | 'secondary'
  | 'warning';

export interface LiveOfficeMember {
  id: string;
  name: string;
  initials: string;
  room: string;
  availability: 'In a conversation' | 'Available';
  team: Exclude<TeamFilter, 'all'>;
  avatarTone: OfficeAvatarTone;
}

export interface TeamComparisonItem {
  id: Exclude<TeamFilter, 'all'>;
  name: string;
  punctualPercent: number;
  barTone: 'purple' | 'blue' | 'cyan';
}

export const TEAM_FILTER_TABS: TeamTabOption[] = [
  { id: 'all', label: 'All teams' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'uiux', label: 'UI/UX' },
];

export const KPI_BY_TEAM: Record<TeamFilter, OverviewKpiSummary> = {
  all: {
    expectedTotal: 14,
    presentNow: 11,
    onTime: 6,
    onTimeDelta: '▲ 6%',
    late: 4,
    lateDelta: '▲ 1',
    absent: 1,
    absentNote: 'final after window',
    pendingReview: 1,
    pendingReviewNote: 'needs a decision',
  },
  frontend: {
    expectedTotal: 6,
    presentNow: 5,
    onTime: 3,
    onTimeDelta: '▲ 8%',
    late: 2,
    lateDelta: '▲ 1',
    absent: 0,
    absentNote: 'all checked in',
    pendingReview: 1,
    pendingReviewNote: 'needs a decision',
  },
  backend: {
    expectedTotal: 4,
    presentNow: 3,
    onTime: 2,
    onTimeDelta: '▲ 3%',
    late: 1,
    lateDelta: '—',
    absent: 1,
    absentNote: 'final after window',
    pendingReview: 0,
    pendingReviewNote: 'no pending items',
  },
  uiux: {
    expectedTotal: 4,
    presentNow: 3,
    onTime: 1,
    onTimeDelta: '▲ 5%',
    late: 1,
    lateDelta: '—',
    absent: 0,
    absentNote: 'all checked in',
    pendingReview: 0,
    pendingReviewNote: 'no pending items',
  },
};

export const ATTENDANCE_BY_PRESET: Record<
  Exclude<DayPreset, 'custom'>,
  DayAttendanceSnapshot
> = {
  today: {
    dateLabel: 'Tuesday, December 1, 2026',
    late: [
      {
        id: 'att-late-1',
        name: 'Karim Saeed',
        initials: 'KS',
        phone: '+1 202 555 0104',
        team: 'frontend',
        avatarTone: 'amber',
      },
    ],
    absent: [
      {
        id: 'att-abs-1',
        name: 'Salma Reda',
        initials: 'SR',
        phone: '+1 202 555 0105',
        team: 'backend',
        avatarTone: 'primary',
      },
    ],
  },
  yesterday: {
    dateLabel: 'Monday, November 30, 2026',
    late: [
      {
        id: 'att-late-y1',
        name: 'Dina Fouad',
        initials: 'DF',
        phone: '+1 202 555 0112',
        team: 'frontend',
        avatarTone: 'amber',
      },
      {
        id: 'att-late-y2',
        name: 'Hany Fathy',
        initials: 'HF',
        phone: '+1 202 555 0118',
        team: 'uiux',
        avatarTone: 'amber',
      },
    ],
    absent: [],
  },
};

export const PUNCTUALITY_14_DAYS: PunctualityDayPoint[] = [
  { id: 'd1', label: '18', fullDate: 'Nov 18', onTime: 10, late: 2, absent: 2 },
  { id: 'd2', label: '19', fullDate: 'Nov 19', onTime: 11, late: 2, absent: 1 },
  { id: 'd3', label: '20', fullDate: 'Nov 20', onTime: 12, late: 1, absent: 1 },
  { id: 'd4', label: '21', fullDate: 'Nov 21', onTime: 10, late: 3, absent: 1 },
  { id: 'd5', label: '22', fullDate: 'Nov 22', onTime: 12, late: 1, absent: 1 },
  { id: 'd6', label: '23', fullDate: 'Nov 23', onTime: 11, late: 2, absent: 1 },
  { id: 'd7', label: '24', fullDate: 'Nov 24', onTime: 12, late: 1, absent: 1 },
  { id: 'd8', label: '25', fullDate: 'Nov 25', onTime: 10, late: 2, absent: 2 },
  { id: 'd9', label: '26', fullDate: 'Nov 26', onTime: 12, late: 1, absent: 1 },
  { id: 'd10', label: '27', fullDate: 'Nov 27', onTime: 11, late: 2, absent: 1 },
  { id: 'd11', label: '28', fullDate: 'Nov 28', onTime: 10, late: 3, absent: 1 },
  { id: 'd12', label: '29', fullDate: 'Nov 29', onTime: 12, late: 1, absent: 1 },
  { id: 'd13', label: '30', fullDate: 'Nov 30', onTime: 11, late: 2, absent: 1 },
  { id: 'd14', label: '1', fullDate: 'Dec 1', onTime: 10, late: 3, absent: 1 },
];

export const NEEDS_YOUR_REVIEW_ITEMS: ReviewQueueItem[] = [
  {
    id: 'rev-1',
    name: 'Laila Mansour',
    initials: 'LM',
    statusLabel: 'Pending review',
    statusVariant: 'status-info',
    reason: 'Reconnected 4 times · 2h 30m confirmed',
    team: 'frontend',
    avatarTone: 'warning',
  },
  {
    id: 'rev-2',
    name: 'Dina Fouad',
    initials: 'DF',
    statusLabel: 'Partial',
    statusVariant: 'status-info',
    reason: 'Left 1h 40m early',
    team: 'frontend',
    avatarTone: 'purple',
  },
  {
    id: 'rev-3',
    name: 'Karim Saeed',
    initials: 'KS',
    statusLabel: 'Late',
    statusVariant: 'status-warning',
    reason: 'Joined 15 min late, asked for correction',
    team: 'uiux',
    avatarTone: 'error',
  },
  {
    id: 'rev-4',
    name: 'Salma Reda',
    initials: 'SR',
    statusLabel: 'Absent',
    statusVariant: 'status-error',
    reason: 'No join yet · window ends 10:30 PM',
    team: 'backend',
    avatarTone: 'success',
  },
];

export const LIVE_IN_OFFICE_MEMBERS: LiveOfficeMember[] = [
  {
    id: 'live-1',
    name: 'Omar Haddad',
    initials: 'OH',
    room: 'Studio A',
    availability: 'In a conversation',
    team: 'frontend',
    avatarTone: 'purple',
  },
  {
    id: 'live-2',
    name: 'Sara Nabil',
    initials: 'SN',
    room: 'Mentor desks',
    availability: 'Available',
    team: 'frontend',
    avatarTone: 'blue',
  },
  {
    id: 'live-3',
    name: 'Youssef Kamal',
    initials: 'YK',
    room: 'Lounge',
    availability: 'Available',
    team: 'backend',
    avatarTone: 'cyan',
  },
  {
    id: 'live-4',
    name: 'Nour Hassan',
    initials: 'NH',
    room: 'Lobby',
    availability: 'In a conversation',
    team: 'uiux',
    avatarTone: 'success',
  },
  {
    id: 'live-5',
    name: 'Hany Fathy',
    initials: 'HF',
    room: 'Studio A',
    availability: 'Available',
    team: 'backend',
    avatarTone: 'secondary',
  },
  {
    id: 'live-6',
    name: 'Farida Aly',
    initials: 'FA',
    room: 'Mentor desks',
    availability: 'Available',
    team: 'uiux',
    avatarTone: 'warning',
  },
];

export const TEAMS_COMPARED_ITEMS: TeamComparisonItem[] = [
  { id: 'frontend', name: 'Frontend', punctualPercent: 94, barTone: 'purple' },
  { id: 'backend', name: 'Backend', punctualPercent: 87, barTone: 'blue' },
  { id: 'uiux', name: 'UI/UX', punctualPercent: 91, barTone: 'cyan' },
];

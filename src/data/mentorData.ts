import type { BadgeVariant } from '../components/ui/Badge';

export type SessionFilterTab = 'all' | 'upcoming' | 'completed';

export type FollowUpFilterTab = 'all' | 'late' | 'attendance' | 'review';

export interface MentorNextSession {
  id: string;
  startsInLabel: string;
  title: string;
  timeRange: string;
  room: string;
  expectedStudents: number;
  graceMinutes: number;
}

export interface MentorKpiItem {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface MentorSessionItem {
  id: string;
  title: string;
  timeRange: string;
  room: string;
  status: 'upcoming' | 'completed';
  badgeLabel: string;
  badgeVariant: BadgeVariant;
  accentTone: 'primary' | 'secondary' | 'success';
}

export interface MentorFollowUpStudent {
  id: string;
  name: string;
  initials: string;
  reason: string;
  category: Exclude<FollowUpFilterTab, 'all'>;
  badgeLabel: string;
  badgeVariant: BadgeVariant;
  avatarTone: 'primary' | 'secondary' | 'warning' | 'error';
}

export const MENTOR_NEXT_SESSION: MentorNextSession = {
  id: 'ms-next-1',
  startsInLabel: 'Your next session, in 25 min',
  title: 'Frontend cohort, 6:00 PM – 10:00 PM',
  timeRange: '6:00 PM – 10:00 PM',
  room: 'Studio A',
  expectedStudents: 8,
  graceMinutes: 10,
};

export const MENTOR_KPI_ITEMS: MentorKpiItem[] = [
  {
    id: 'kpi-cohort',
    label: 'Students in cohort',
    value: '8',
    note: 'Frontend',
  },
  {
    id: 'kpi-sessions',
    label: 'Sessions',
    value: '2',
    note: 'scheduled today',
  },
  {
    id: 'kpi-punctuality',
    label: 'Cohort punctuality',
    value: '94%',
    note: 'this week',
  },
  {
    id: 'kpi-followups',
    label: 'Follow-ups',
    value: '3',
    note: 'students need review',
  },
];

export const MENTOR_TODAY_SESSIONS: MentorSessionItem[] = [
  {
    id: 'sess-1',
    title: 'Office hours',
    timeRange: '2:00 PM – 4:00 PM',
    room: 'Mentor desks',
    status: 'completed',
    badgeLabel: 'Done',
    badgeVariant: 'status-success',
    accentTone: 'success',
  },
  {
    id: 'sess-2',
    title: 'Frontend cohort',
    timeRange: '6:00 PM – 10:00 PM',
    room: 'Studio A',
    status: 'upcoming',
    badgeLabel: 'In 25m',
    badgeVariant: 'surface-primary',
    accentTone: 'primary',
  },
];

export const MENTOR_FOLLOW_UP_STUDENTS: MentorFollowUpStudent[] = [
  {
    id: 'stu-1',
    name: 'Sara Nabil',
    initials: 'SN',
    reason: 'Late 12 min twice this week',
    category: 'late',
    badgeLabel: 'Late',
    badgeVariant: 'status-warning',
    avatarTone: 'warning',
  },
  {
    id: 'stu-2',
    name: 'Ziad Morsy',
    initials: 'ZM',
    reason: '74% attendance, below the minimum',
    category: 'attendance',
    badgeLabel: 'Below 80%',
    badgeVariant: 'status-error',
    avatarTone: 'error',
  },
  {
    id: 'stu-3',
    name: 'Mariam Tarek',
    initials: 'MT',
    reason: 'Requested a review of Nov 28 attendance',
    category: 'review',
    badgeLabel: 'Pending review',
    badgeVariant: 'status-info',
    avatarTone: 'primary',
  },
];

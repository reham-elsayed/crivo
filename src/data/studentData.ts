export interface StudentNextSession {
  id: string;
  startsIn: string;
  cohort: string;
  timeRange: string;
  location: string;
  mentor: string;
  gracePeriod: string;
  isReadyToJoin: boolean;
  roomName: string;
}

export interface StudentKpi {
  id: string;
  label: string;
  value: string;
  subtext: string;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    label: string;
  };
  badge?: {
    text: string;
    variant: 'status-success' | 'status-warning' | 'status-error' | 'status-info' | 'surface-primary' | 'surface-secondary';
  };
}

export interface StudentSessionItem {
  id: string;
  title: string;
  cohort: string;
  date: string;
  time: string;
  location: string;
  mentor: string;
  status: 'upcoming' | 'completed' | 'in_progress';
  attendanceStatus?: 'present' | 'late' | 'absent';
}

export interface StudentRecording {
  id: string;
  title: string;
  cohort: string;
  date: string;
  duration: string;
  mentor: string;
  thumbnailUrl?: string;
  playbackUrl?: string;
  tags: string[];
}

export interface StudentAttendanceSummary {
  rate: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  totalSessions: number;
  consecutiveOnTime: number;
}

export const STUDENT_NEXT_SESSION: StudentNextSession = {
  id: 'sess-today-1',
  startsIn: '25 min',
  cohort: 'Frontend cohort',
  timeRange: '6:00 PM – 10:00 PM',
  location: 'Studio A',
  mentor: 'Omar Haddad',
  gracePeriod: '10 min grace',
  isReadyToJoin: true,
  roomName: 'Studio A',
};

export const STUDENT_KPIS: StudentKpi[] = [
  {
    id: 'kpi-attendance',
    label: 'Attendance rate',
    value: '88%',
    subtext: '3 late, 1 absent',
    badge: {
      text: 'Good standing',
      variant: 'status-success',
    },
  },
  {
    id: 'kpi-hours',
    label: 'Hours attended',
    value: '42h',
    subtext: 'of 48h scheduled',
    badge: {
      text: '87.5%',
      variant: 'status-info',
    },
  },
  {
    id: 'kpi-deadline',
    label: 'Next deadline',
    value: 'Tomorrow',
    subtext: 'Project sprint 2: State Management',
    badge: {
      text: 'Due 11:59 PM',
      variant: 'status-warning',
    },
  },
  {
    id: 'kpi-mentor',
    label: 'Studio room status',
    value: 'Studio A',
    subtext: 'Omar Haddad is available now',
    badge: {
      text: 'Active',
      variant: 'surface-primary',
    },
  },
];

export const STUDENT_TODAY_SESSIONS: StudentSessionItem[] = [
  {
    id: 'sess-1',
    title: 'Advanced React Architecture & Performance',
    cohort: 'Frontend cohort',
    date: 'Today',
    time: '6:00 PM – 10:00 PM',
    location: 'Studio A',
    mentor: 'Omar Haddad',
    status: 'upcoming',
  },
  {
    id: 'sess-2',
    title: 'Component Design Systems Review',
    cohort: 'Frontend cohort',
    date: 'Nov 30',
    time: '6:00 PM – 10:00 PM',
    location: 'Studio A',
    mentor: 'Omar Haddad',
    status: 'completed',
    attendanceStatus: 'present',
  },
  {
    id: 'sess-3',
    title: 'TypeScript Generics & Patterns',
    cohort: 'Frontend cohort',
    date: 'Nov 28',
    time: '6:00 PM – 9:50 PM',
    location: 'Studio B',
    mentor: 'Omar Haddad',
    status: 'completed',
    attendanceStatus: 'late',
  },
];

export const STUDENT_RECORDINGS: StudentRecording[] = [
  {
    id: 'rec-1',
    title: 'Frontend cohort: Component Design Systems',
    cohort: 'Frontend cohort',
    date: 'Nov 30, 2026',
    duration: '4h 00m',
    mentor: 'Omar Haddad',
    tags: ['Tailwind CSS', 'Design Tokens', 'Radix Primitives'],
  },
  {
    id: 'rec-2',
    title: 'Frontend cohort: TypeScript In-Depth & React Hooks',
    cohort: 'Frontend cohort',
    date: 'Nov 28, 2026',
    duration: '3h 50m',
    mentor: 'Omar Haddad',
    tags: ['TypeScript', 'Generics', 'Custom Hooks'],
  },
  {
    id: 'rec-3',
    title: 'Frontend cohort: State Management & Redux Toolkit',
    cohort: 'Frontend cohort',
    date: 'Nov 25, 2026',
    duration: '3h 45m',
    mentor: 'Omar Haddad',
    tags: ['RTK', 'Zustand', 'Context API'],
  },
];

export const STUDENT_ATTENDANCE_SUMMARY: StudentAttendanceSummary = {
  rate: 88,
  presentCount: 11,
  lateCount: 3,
  absentCount: 1,
  totalSessions: 15,
  consecutiveOnTime: 4,
};

export type StudentDayStatus =
  | 'on_time'
  | 'late'
  | 'absent'
  | 'excused'
  | 'partial'
  | 'upcoming';

export interface StudentCalendarDay {
  day: number;
  status: StudentDayStatus;
}

export interface StudentRecentSession {
  id: string;
  title: string;
  dateLabel: string;
  status: Exclude<StudentDayStatus, 'upcoming'>;
  statusLabel: string;
  reviewRequested?: boolean;
  reviewReason?: string;
}

export interface StudentMonthlyAttendance {
  id: 'this_month' | 'last_month';
  monthLabel: string;
  attendanceRate: number;
  rateSubtitle: string;
  onTimeCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  /** Number of blank leading cells before day 1 (Sat = 0 .. Fri = 6). */
  leadingEmptyDays: number;
  defaultSelectedDay: number;
  days: StudentCalendarDay[];
  recentSessions: StudentRecentSession[];
}

export const STUDENT_MONTHLY_ATTENDANCE: Record<
  'this_month' | 'last_month',
  StudentMonthlyAttendance
> = {
  this_month: {
    id: 'this_month',
    monthLabel: 'December 2026',
    attendanceRate: 92,
    rateSubtitle: 'Above minimum',
    onTimeCount: 17,
    lateCount: 2,
    absentCount: 1,
    excusedCount: 1,
    leadingEmptyDays: 0,
    defaultSelectedDay: 2,
    days: [
      { day: 1, status: 'on_time' },
      { day: 2, status: 'on_time' },
      { day: 3, status: 'on_time' },
      { day: 4, status: 'late' },
      { day: 5, status: 'on_time' },
      { day: 6, status: 'on_time' },
      { day: 7, status: 'on_time' },
      { day: 8, status: 'on_time' },
      { day: 9, status: 'on_time' },
      { day: 10, status: 'absent' },
      { day: 11, status: 'on_time' },
      { day: 12, status: 'on_time' },
      { day: 13, status: 'excused' },
      { day: 14, status: 'on_time' },
      { day: 15, status: 'on_time' },
      { day: 16, status: 'late' },
      { day: 17, status: 'on_time' },
      { day: 18, status: 'on_time' },
      { day: 19, status: 'on_time' },
      { day: 20, status: 'on_time' },
      { day: 21, status: 'partial' },
      { day: 22, status: 'on_time' },
      { day: 23, status: 'on_time' },
      { day: 24, status: 'on_time' },
      { day: 25, status: 'upcoming' },
      { day: 26, status: 'upcoming' },
      { day: 27, status: 'upcoming' },
      { day: 28, status: 'upcoming' },
      { day: 29, status: 'upcoming' },
      { day: 30, status: 'upcoming' },
      { day: 31, status: 'upcoming' },
    ],
    recentSessions: [
      {
        id: 'srs-1',
        title: 'Frontend cohort, first join 8:58 AM',
        dateLabel: 'Nov 29',
        status: 'on_time',
        statusLabel: 'On time',
      },
      {
        id: 'srs-2',
        title: 'Frontend cohort, first join 9:12 AM',
        dateLabel: 'Nov 28',
        status: 'late',
        statusLabel: 'Late 2 min',
        reviewRequested: true,
        reviewReason: 'Browser audio permission prompt delayed initial join.',
      },
      {
        id: 'srs-3',
        title: 'Project review, first join 6:03 PM',
        dateLabel: 'Nov 26',
        status: 'on_time',
        statusLabel: 'On time',
      },
      {
        id: 'srs-4',
        title: 'Frontend cohort, connected 1h 40m',
        dateLabel: 'Nov 25',
        status: 'partial',
        statusLabel: 'Partial',
      },
      {
        id: 'srs-5',
        title: 'Frontend cohort, no join',
        dateLabel: 'Nov 24',
        status: 'absent',
        statusLabel: 'Absent',
      },
    ],
  },
  last_month: {
    id: 'last_month',
    monthLabel: 'November 2026',
    attendanceRate: 88,
    rateSubtitle: 'Above minimum',
    onTimeCount: 15,
    lateCount: 3,
    absentCount: 1,
    excusedCount: 2,
    leadingEmptyDays: 1,
    defaultSelectedDay: 14,
    days: [
      { day: 1, status: 'on_time' },
      { day: 2, status: 'on_time' },
      { day: 3, status: 'late' },
      { day: 4, status: 'on_time' },
      { day: 5, status: 'on_time' },
      { day: 6, status: 'excused' },
      { day: 7, status: 'on_time' },
      { day: 8, status: 'on_time' },
      { day: 9, status: 'on_time' },
      { day: 10, status: 'late' },
      { day: 11, status: 'on_time' },
      { day: 12, status: 'on_time' },
      { day: 13, status: 'partial' },
      { day: 14, status: 'on_time' },
      { day: 15, status: 'on_time' },
      { day: 16, status: 'absent' },
      { day: 17, status: 'on_time' },
      { day: 18, status: 'on_time' },
      { day: 19, status: 'excused' },
      { day: 20, status: 'on_time' },
      { day: 21, status: 'on_time' },
      { day: 22, status: 'late' },
      { day: 23, status: 'on_time' },
      { day: 24, status: 'absent' },
      { day: 25, status: 'partial' },
      { day: 26, status: 'on_time' },
      { day: 27, status: 'on_time' },
      { day: 28, status: 'late' },
      { day: 29, status: 'on_time' },
      { day: 30, status: 'on_time' },
    ],
    recentSessions: [
      {
        id: 'srs-nov-1',
        title: 'Frontend cohort, first join 8:58 AM',
        dateLabel: 'Nov 29',
        status: 'on_time',
        statusLabel: 'On time',
      },
      {
        id: 'srs-nov-2',
        title: 'Frontend cohort, first join 9:12 AM',
        dateLabel: 'Nov 28',
        status: 'late',
        statusLabel: 'Late 2 min',
        reviewRequested: true,
        reviewReason: 'Browser audio permission prompt delayed initial join.',
      },
      {
        id: 'srs-nov-3',
        title: 'Project review, first join 6:03 PM',
        dateLabel: 'Nov 26',
        status: 'on_time',
        statusLabel: 'On time',
      },
      {
        id: 'srs-nov-4',
        title: 'Frontend cohort, connected 1h 40m',
        dateLabel: 'Nov 25',
        status: 'partial',
        statusLabel: 'Partial',
      },
      {
        id: 'srs-nov-5',
        title: 'Frontend cohort, no join',
        dateLabel: 'Nov 24',
        status: 'absent',
        statusLabel: 'Absent',
      },
    ],
  },
};

export type AttendanceStatus =
  | 'on_time'
  | 'late'
  | 'absent'
  | 'partial'
  | 'excused'
  | 'pending_review';

export type AttendanceRole = 'Mentor' | 'Student';

export type AttendanceTeam = 'Frontend' | 'Backend' | 'UI/UX';

export interface AttendanceRecord {
  id: string;
  memberName: string;
  initials: string;
  avatarBgClass: string;
  role: AttendanceRole;
  team: AttendanceTeam;
  scheduledRange: string;
  firstJoin: string | null;
  countedLatenessMinutes: number;
  connectedMinutes: number;
  scheduledMinutes: number;
  disconnects: number;
  status: AttendanceStatus;
  correctionReason?: string;
}

export interface AttendanceFilters {
  date: string;
  team: 'all' | AttendanceTeam;
  role: 'all' | AttendanceRole;
  status: 'all' | AttendanceStatus;
}

export type AttendanceSummaryCounts = Record<AttendanceStatus, number>;


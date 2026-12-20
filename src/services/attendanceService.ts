import type {
  AttendanceFilters,
  AttendanceRecord,
  AttendanceStatus,
} from '../types/attendance';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

let mockRecords: AttendanceRecord[] = [
  {
    id: 'att_01',
    memberName: 'Omar Haddad',
    initials: 'OH',
    avatarBgClass: 'bg-brand-purple text-text-inverse',
    role: 'Mentor',
    team: 'Frontend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '08:58',
    countedLatenessMinutes: 0,
    connectedMinutes: 240,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'on_time',
  },
  {
    id: 'att_02',
    memberName: 'Sara Nabil',
    initials: 'SN',
    avatarBgClass: 'bg-brand-blue text-text-inverse',
    role: 'Student',
    team: 'Frontend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:14',
    countedLatenessMinutes: 14,
    connectedMinutes: 220,
    scheduledMinutes: 240,
    disconnects: 1,
    status: 'late',
  },
  {
    id: 'att_03',
    memberName: 'Youssef Kamal',
    initials: 'YK',
    avatarBgClass: 'bg-brand-cyan text-text-inverse',
    role: 'Student',
    team: 'Backend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:01',
    countedLatenessMinutes: 0,
    connectedMinutes: 238,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'on_time',
  },
  {
    id: 'att_04',
    memberName: 'Laila Mansour',
    initials: 'LM',
    avatarBgClass: 'bg-status-success text-text-inverse',
    role: 'Student',
    team: 'UI/UX',
    scheduledRange: '09:00 – 13:00',
    firstJoin: null,
    countedLatenessMinutes: 0,
    connectedMinutes: 0,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'absent',
  },
  {
    id: 'att_05',
    memberName: 'Karim Saeed',
    initials: 'KS',
    avatarBgClass: 'bg-brand-secondary text-text-inverse',
    role: 'Mentor',
    team: 'Backend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:00',
    countedLatenessMinutes: 0,
    connectedMinutes: 240,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'on_time',
  },
  {
    id: 'att_06',
    memberName: 'Nour Hassan',
    initials: 'NH',
    avatarBgClass: 'bg-status-warning text-text-inverse',
    role: 'Student',
    team: 'UI/UX',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:22',
    countedLatenessMinutes: 22,
    connectedMinutes: 215,
    scheduledMinutes: 240,
    disconnects: 2,
    status: 'late',
  },
  {
    id: 'att_07',
    memberName: 'Hany Fathy',
    initials: 'HF',
    avatarBgClass: 'bg-brand-purple text-text-inverse',
    role: 'Student',
    team: 'Backend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:05',
    countedLatenessMinutes: 5,
    connectedMinutes: 145,
    scheduledMinutes: 240,
    disconnects: 3,
    status: 'partial',
  },
  {
    id: 'att_08',
    memberName: 'Mariam Tarek',
    initials: 'MT',
    avatarBgClass: 'bg-brand-blue text-text-inverse',
    role: 'Mentor',
    team: 'UI/UX',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '08:55',
    countedLatenessMinutes: 0,
    connectedMinutes: 240,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'on_time',
  },
  {
    id: 'att_09',
    memberName: 'Ahmed Samir',
    initials: 'AS',
    avatarBgClass: 'bg-status-error text-text-inverse',
    role: 'Student',
    team: 'Frontend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: null,
    countedLatenessMinutes: 0,
    connectedMinutes: 0,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'excused',
    correctionReason: 'Approved medical leave submitted prior to session.',
  },
  {
    id: 'att_10',
    memberName: 'Farida Aly',
    initials: 'FA',
    avatarBgClass: 'bg-brand-cyan text-text-inverse',
    role: 'Student',
    team: 'Frontend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:11',
    countedLatenessMinutes: 11,
    connectedMinutes: 195,
    scheduledMinutes: 240,
    disconnects: 4,
    status: 'pending_review',
  },
  {
    id: 'att_11',
    memberName: 'Ziad Morsi',
    initials: 'ZM',
    avatarBgClass: 'bg-status-success text-text-inverse',
    role: 'Student',
    team: 'Backend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:02',
    countedLatenessMinutes: 0,
    connectedMinutes: 235,
    scheduledMinutes: 240,
    disconnects: 1,
    status: 'on_time',
  },
  {
    id: 'att_12',
    memberName: 'Dina Fouad',
    initials: 'DF',
    avatarBgClass: 'bg-brand-secondary text-text-inverse',
    role: 'Student',
    team: 'UI/UX',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:18',
    countedLatenessMinutes: 18,
    connectedMinutes: 210,
    scheduledMinutes: 240,
    disconnects: 1,
    status: 'late',
  },
  {
    id: 'att_13',
    memberName: 'Yusuf Adel',
    initials: 'YA',
    avatarBgClass: 'bg-brand-primary text-text-inverse',
    role: 'Mentor',
    team: 'Frontend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '08:57',
    countedLatenessMinutes: 0,
    connectedMinutes: 240,
    scheduledMinutes: 240,
    disconnects: 0,
    status: 'on_time',
  },
  {
    id: 'att_14',
    memberName: 'Salma Khaled',
    initials: 'SK',
    avatarBgClass: 'bg-status-warning text-text-inverse',
    role: 'Student',
    team: 'Backend',
    scheduledRange: '09:00 – 13:00',
    firstJoin: '09:16',
    countedLatenessMinutes: 16,
    connectedMinutes: 218,
    scheduledMinutes: 240,
    disconnects: 1,
    status: 'late',
  },
];

export const attendanceService = {
  async getAttendanceByDate(filters: AttendanceFilters): Promise<AttendanceRecord[]> {
    if (USE_MOCK) {
      await delay(250);
      return mockRecords
        .filter((record) => {
          if (filters.team !== 'all' && record.team !== filters.team) {
            return false;
          }
          if (filters.role !== 'all' && record.role !== filters.role) {
            return false;
          }
          if (filters.status !== 'all' && record.status !== filters.status) {
            return false;
          }
          return true;
        })
        .map((record) => ({ ...record }));
    }

    const params = new URLSearchParams({
      date: filters.date,
      team: filters.team,
      role: filters.role,
      status: filters.status,
    });
    const res = await fetch(`/api/admin/attendance?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch attendance (${res.status})`);
    }
    return res.json() as Promise<AttendanceRecord[]>;
  },

  async adjustAttendance(
    id: string,
    payload: { status: AttendanceStatus; reason: string }
  ): Promise<AttendanceRecord> {
    if (USE_MOCK) {
      await delay(300);
      const index = mockRecords.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error(`Attendance record "${id}" not found`);
      }
      const updated: AttendanceRecord = {
        ...mockRecords[index],
        status: payload.status,
        correctionReason: payload.reason.trim(),
      };
      mockRecords = mockRecords.map((item, i) => (i === index ? updated : item));
      return { ...updated };
    }

    const res = await fetch(`/api/admin/attendance/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Failed to adjust attendance (${res.status})`);
    }
    return res.json() as Promise<AttendanceRecord>;
  },

  async exportAttendanceCsv(
    recordsOrFilters: AttendanceRecord[] | AttendanceFilters
  ): Promise<void> {
    const records = Array.isArray(recordsOrFilters)
      ? recordsOrFilters
      : await this.getAttendanceByDate(recordsOrFilters);

    const headers = [
      'Member',
      'Role',
      'Team',
      'Scheduled',
      'First Join',
      'Counted Lateness (min)',
      'Connected (min)',
      'Scheduled (min)',
      'Disconnects',
      'Status',
      'Correction Reason',
    ];

    const escapeCell = (value: string | number | null | undefined): string => {
      const str = value === null || value === undefined ? '' : String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = records.map((r) => [
      r.memberName,
      r.role,
      r.team,
      r.scheduledRange,
      r.firstJoin ?? '—',
      r.countedLatenessMinutes,
      r.connectedMinutes,
      r.scheduledMinutes,
      r.disconnects,
      r.status,
      r.correctionReason ?? '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'todays-attendance.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};

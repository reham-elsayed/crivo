import type {
  CreateSchedulePayload,
  ScheduleAudience,
  ScheduleEvent,
  UpdateSchedulePayload,
} from '../types/schedule';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

let mockSchedules: ScheduleEvent[] = [
  {
    id: 'sch_01',
    title: 'Frontend cohort',
    type: 'cohort',
    audience: 'students',
    dayIndex: 0,
    startHour: 9,
    durationHours: 4,
    timeLabel: '9:00 AM–1:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'purple',
    hostName: 'Omar Haddad',
    roomName: 'Frontend Studio A',
  },
  {
    id: 'sch_02',
    title: 'Frontend cohort',
    type: 'cohort',
    audience: 'students',
    dayIndex: 1,
    startHour: 9,
    durationHours: 4,
    timeLabel: '9:00 AM–1:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'purple',
    hostName: 'Omar Haddad',
    roomName: 'Frontend Studio A',
  },
  {
    id: 'sch_03',
    title: 'Backend cohort',
    type: 'cohort',
    audience: 'students',
    dayIndex: 2,
    startHour: 10,
    durationHours: 4,
    timeLabel: '10:00 AM–2:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'blue',
    hostName: 'Karim Saeed',
    roomName: 'Backend Lab B',
  },
  {
    id: 'sch_04',
    title: 'Backend cohort',
    type: 'cohort',
    audience: 'students',
    dayIndex: 3,
    startHour: 10,
    durationHours: 4,
    timeLabel: '10:00 AM–2:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'blue',
    hostName: 'Karim Saeed',
    roomName: 'Backend Lab B',
  },
  {
    id: 'sch_05',
    title: 'Omar, office hours',
    type: 'office_hours',
    audience: 'everyone',
    dayIndex: 0,
    startHour: 14,
    durationHours: 2,
    timeLabel: '2:00 PM–4:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'pink',
    hostName: 'Omar Haddad',
    roomName: 'Mentor Lounge 1',
  },
  {
    id: 'sch_06',
    title: 'UI/UX studio',
    type: 'cohort',
    audience: 'students',
    dayIndex: 1,
    startHour: 13,
    durationHours: 4,
    timeLabel: '1:00 PM–5:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'teal',
    hostName: 'Mariam Tarek',
    roomName: 'Design Studio',
  },
  {
    id: 'sch_07',
    title: 'UI/UX studio',
    type: 'cohort',
    audience: 'students',
    dayIndex: 4,
    startHour: 13,
    durationHours: 4,
    timeLabel: '1:00 PM–5:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'teal',
    hostName: 'Mariam Tarek',
    roomName: 'Design Studio',
  },
  {
    id: 'sch_08',
    title: 'Hany, office hours',
    type: 'office_hours',
    audience: 'mentors',
    dayIndex: 2,
    startHour: 15,
    durationHours: 2,
    timeLabel: '3:00 PM–5:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'pink',
    hostName: 'Hany Fathy',
    roomName: 'Mentor Lounge 2',
  },
  {
    id: 'sch_09',
    title: 'Extra session',
    type: 'extra',
    audience: 'students',
    dayIndex: 3,
    startHour: 16,
    durationHours: 1.5,
    timeLabel: '4:00 PM–5:30 PM',
    graceLabel: '10 min grace',
    colorVariant: 'amber',
    hostName: 'Youssef Kamal',
    roomName: 'Workshop Room C',
  },
  {
    id: 'sch_10',
    title: 'Evening track',
    type: 'cohort',
    audience: 'everyone',
    dayIndex: 3,
    startHour: 18,
    durationHours: 4,
    timeLabel: '6:00 PM–10:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'purple',
    hostName: 'Omar Haddad',
    roomName: 'Main Auditorium',
  },
  {
    id: 'sch_11',
    title: 'Evening track',
    type: 'cohort',
    audience: 'everyone',
    dayIndex: 4,
    startHour: 18,
    durationHours: 4,
    timeLabel: '6:00 PM–10:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'purple',
    hostName: 'Omar Haddad',
    roomName: 'Main Auditorium',
  },
  {
    id: 'sch_12',
    title: 'Layla, review',
    type: 'review',
    audience: 'mentors',
    dayIndex: 5,
    startHour: 11,
    durationHours: 2,
    timeLabel: '11:00 AM–1:00 PM',
    graceLabel: '10 min grace',
    colorVariant: 'pink',
    hostName: 'Layla Mansour',
    roomName: 'Review Pod 1',
  },
  {
    id: 'sch_13',
    title: 'Public holiday',
    type: 'holiday',
    audience: 'everyone',
    dayIndex: 5,
    startHour: 13,
    durationHours: 4,
    timeLabel: '1:00 PM–5:00 PM',
    graceLabel: '',
    colorVariant: 'neutral',
  },
];

export interface GetSchedulesParams {
  audience: ScheduleAudience;
  role: 'admin' | 'student';
}

export const scheduleService = {
  async getSchedules({ audience, role }: GetSchedulesParams): Promise<ScheduleEvent[]> {
    if (USE_MOCK) {
      await delay(200);
      return mockSchedules
        .filter((event) => {
          if (role === 'student') {
            return event.audience === 'everyone' || event.audience === 'students';
          }
          if (audience === 'everyone') {
            return true;
          }
          return event.audience === audience || event.audience === 'everyone';
        })
        .map((event) => ({ ...event }));
    }

    const params = new URLSearchParams({ audience, role });
    const res = await fetch(`/api/schedules?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch schedules (${res.status})`);
    }
    return res.json() as Promise<ScheduleEvent[]>;
  },

  async createSchedule(payload: CreateSchedulePayload): Promise<ScheduleEvent> {
    if (USE_MOCK) {
      await delay(250);
      const created: ScheduleEvent = {
        ...payload,
        id: `sch_${Date.now().toString(36)}`,
      };
      mockSchedules = [...mockSchedules, created];
      return { ...created };
    }

    const res = await fetch('/api/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Failed to create schedule (${res.status})`);
    }
    return res.json() as Promise<ScheduleEvent>;
  },

  async updateSchedule(
    id: string,
    patch: UpdateSchedulePayload
  ): Promise<ScheduleEvent> {
    if (USE_MOCK) {
      await delay(250);
      const index = mockSchedules.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error(`Schedule "${id}" not found`);
      }
      const updated: ScheduleEvent = {
        ...mockSchedules[index],
        ...patch,
      };
      mockSchedules = mockSchedules.map((item, i) => (i === index ? updated : item));
      return { ...updated };
    }

    const res = await fetch(`/api/schedules/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      throw new Error(`Failed to update schedule (${res.status})`);
    }
    return res.json() as Promise<ScheduleEvent>;
  },

  async deleteSchedule(id: string): Promise<void> {
    if (USE_MOCK) {
      await delay(250);
      mockSchedules = mockSchedules.filter((item) => item.id !== id);
      return;
    }

    const res = await fetch(`/api/schedules/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      throw new Error(`Failed to delete schedule (${res.status})`);
    }
  },
};

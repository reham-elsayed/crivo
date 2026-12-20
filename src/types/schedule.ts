export type ScheduleAudience = 'everyone' | 'mentors' | 'students';

export type ScheduleType =
  | 'cohort'
  | 'office_hours'
  | 'review'
  | 'extra'
  | 'holiday';

export type ScheduleColorVariant =
  | 'purple'
  | 'blue'
  | 'teal'
  | 'pink'
  | 'amber'
  | 'neutral';

export interface ScheduleEvent {
  id: string;
  title: string;
  type: ScheduleType;
  audience: ScheduleAudience;
  /** 0 = Sat 28 .. 6 = Fri 4 */
  dayIndex: number;
  /** 24-hour start hour, e.g. 9, 10, 11, 13, 14, 15, 16, 18 */
  startHour: number;
  /** Duration in hours, e.g. 4, 2, 1.5 */
  durationHours: number;
  timeLabel: string;
  graceLabel: string;
  colorVariant: ScheduleColorVariant;
  hostName?: string;
  roomName?: string;
}

export type CreateSchedulePayload = Omit<ScheduleEvent, 'id'>;

export type UpdateSchedulePayload = Partial<Omit<ScheduleEvent, 'id'>>;

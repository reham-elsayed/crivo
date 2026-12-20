import { createContext } from 'react';
import type {
  AttendanceFilters,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceSummaryCounts,
} from '../types/attendance';

export interface AttendanceContextValue {
  records: AttendanceRecord[];
  summaryCounts: AttendanceSummaryCounts;
  filters: AttendanceFilters;
  isLoading: boolean;
  isAdjusting: boolean;
  error: string | null;
  setFilter: <K extends keyof AttendanceFilters>(
    key: K,
    value: AttendanceFilters[K]
  ) => void;
  resetFilters: () => void;
  refresh: () => Promise<void>;
  adjustRecord: (
    id: string,
    payload: { status: AttendanceStatus; reason: string }
  ) => Promise<AttendanceRecord>;
  exportCsv: () => Promise<void>;
}

export const DEFAULT_ATTENDANCE_FILTERS: AttendanceFilters = {
  date: '2026-01-21',
  team: 'all',
  role: 'all',
  status: 'all',
};

export const AttendanceContext = createContext<AttendanceContextValue | null>(null);

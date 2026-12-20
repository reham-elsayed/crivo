import { useContext } from 'react';
import { AttendanceContext } from './attendance-context';
import type { AttendanceContextValue } from './attendance-context';

export function useAttendanceContext(): AttendanceContextValue {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendanceContext must be used within an AttendanceProvider');
  }
  return context;
}

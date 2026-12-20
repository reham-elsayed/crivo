import { AttendanceProvider } from '../../context/AttendanceContext';
import { TodayAttendanceView } from '../shared/TodayAttendanceView';

/**
 * Mentor Today's attendance page rendered at `/mentor/attendance` inside `MentorLayout`.
 */
export function MentorAttendancePage() {
  return (
    <AttendanceProvider>
      <TodayAttendanceView />
    </AttendanceProvider>
  );
}

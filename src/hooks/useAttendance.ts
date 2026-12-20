import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { attendanceService } from '../services/attendanceService';
import type { AttendanceFilters, AttendanceStatus } from '../types/attendance';

export function useAttendance(filters: AttendanceFilters) {
  return useQuery({
    queryKey: ['attendance', filters],
    queryFn: () => attendanceService.getAttendanceByDate(filters),
  });
}

export interface AdjustAttendanceVariables {
  id: string;
  status: AttendanceStatus;
  reason: string;
}

export function useAdjustAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, reason }: AdjustAttendanceVariables) =>
      attendanceService.adjustAttendance(id, { status, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
}

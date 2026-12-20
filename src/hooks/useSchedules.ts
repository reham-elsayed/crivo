import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { scheduleService } from '../services/scheduleService';
import type {
  CreateSchedulePayload,
  ScheduleAudience,
  UpdateSchedulePayload,
} from '../types/schedule';

export function useSchedules(audience: ScheduleAudience, role: 'admin' | 'student') {
  return useQuery({
    queryKey: ['schedules', role, audience],
    queryFn: () => scheduleService.getSchedules({ audience, role }),
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSchedulePayload) =>
      scheduleService.createSchedule(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}

export interface UpdateScheduleVariables {
  id: string;
  patch: UpdateSchedulePayload;
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patch }: UpdateScheduleVariables) =>
      scheduleService.updateSchedule(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => scheduleService.deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { attendanceService } from '../services/attendanceService';
import type {
  AttendanceFilters,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceSummaryCounts,
} from '../types/attendance';
import {
  AttendanceContext,
  DEFAULT_ATTENDANCE_FILTERS,
} from './attendance-context';
import type { AttendanceContextValue } from './attendance-context';

function createEmptyCounts(): AttendanceSummaryCounts {
  return {
    on_time: 0,
    late: 0,
    absent: 0,
    partial: 0,
    excused: 0,
    pending_review: 0,
  };
}

function computeSummaryCounts(records: AttendanceRecord[]): AttendanceSummaryCounts {
  const counts = createEmptyCounts();
  for (const item of records) {
    counts[item.status] += 1;
  }
  return counts;
}

export interface AttendanceProviderProps {
  children: ReactNode;
  initialFilters?: Partial<AttendanceFilters>;
}

/**
 * Lightweight attendance context delegating all async operations to `attendanceService`
 * so REST APIs or TanStack Query can be swapped cleanly without changing UI components.
 */
export function AttendanceProvider({
  children,
  initialFilters,
}: AttendanceProviderProps) {
  const [filters, setFilters] = useState<AttendanceFilters>(() => ({
    ...DEFAULT_ATTENDANCE_FILTERS,
    ...initialFilters,
  }));
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [scopeRecords, setScopeRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdjusting, setIsAdjusting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  const summaryCounts = useMemo(
    () => computeSummaryCounts(scopeRecords),
    [scopeRecords]
  );

  const executeFetch = useCallback(
    async (activeFilters: AttendanceFilters, options?: { silent?: boolean }) => {
      const requestId = ++requestIdRef.current;

      try {
        if (activeFilters.status === 'all') {
          const fetched = await attendanceService.getAttendanceByDate(activeFilters);
          if (requestId !== requestIdRef.current) return;
          setRecords(fetched);
          setScopeRecords(fetched);
        } else {
          const [filteredRecords, allStatusRecords] = await Promise.all([
            attendanceService.getAttendanceByDate(activeFilters),
            attendanceService.getAttendanceByDate({
              ...activeFilters,
              status: 'all',
            }),
          ]);
          if (requestId !== requestIdRef.current) return;
          setRecords(filteredRecords);
          setScopeRecords(allStatusRecords);
        }
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        const message =
          err instanceof Error ? err.message : 'Unable to load attendance records.';
        setError(message);
      } finally {
        if (requestId === requestIdRef.current && !options?.silent) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    const requestId = ++requestIdRef.current;

    async function load() {
      try {
        if (filters.status === 'all') {
          const fetched = await attendanceService.getAttendanceByDate(filters);
          if (!active || requestId !== requestIdRef.current) return;
          setRecords(fetched);
          setScopeRecords(fetched);
        } else {
          const [filteredRecords, allStatusRecords] = await Promise.all([
            attendanceService.getAttendanceByDate(filters),
            attendanceService.getAttendanceByDate({
              ...filters,
              status: 'all',
            }),
          ]);
          if (!active || requestId !== requestIdRef.current) return;
          setRecords(filteredRecords);
          setScopeRecords(allStatusRecords);
        }
      } catch (err) {
        if (!active || requestId !== requestIdRef.current) return;
        const message =
          err instanceof Error ? err.message : 'Unable to load attendance records.';
        setError(message);
      } finally {
        if (active && requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [filters]);

  const setFilter = useCallback(
    <K extends keyof AttendanceFilters>(key: K, value: AttendanceFilters[K]) => {
      setIsLoading(true);
      setError(null);
      setFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setFilters((prev) => ({
      ...prev,
      team: 'all',
      role: 'all',
      status: 'all',
    }));
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    await executeFetch(filters);
  }, [executeFetch, filters]);

  const adjustRecord = useCallback(
    async (
      id: string,
      payload: { status: AttendanceStatus; reason: string }
    ): Promise<AttendanceRecord> => {
      setIsAdjusting(true);
      try {
        const updated = await attendanceService.adjustAttendance(id, payload);
        setScopeRecords((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        setRecords((prev) => {
          const next = prev.map((item) => (item.id === id ? updated : item));
          return filters.status === 'all'
            ? next
            : next.filter((item) => item.status === filters.status);
        });
        void executeFetch(filters, { silent: true });
        return updated;
      } finally {
        setIsAdjusting(false);
      }
    },
    [executeFetch, filters]
  );

  const exportCsv = useCallback(async () => {
    if (records.length > 0) {
      await attendanceService.exportAttendanceCsv(records);
      return;
    }
    await attendanceService.exportAttendanceCsv(filters);
  }, [filters, records]);

  const value = useMemo<AttendanceContextValue>(
    () => ({
      records,
      summaryCounts,
      filters,
      isLoading,
      isAdjusting,
      error,
      setFilter,
      resetFilters,
      refresh,
      adjustRecord,
      exportCsv,
    }),
    [
      records,
      summaryCounts,
      filters,
      isLoading,
      isAdjusting,
      error,
      setFilter,
      resetFilters,
      refresh,
      adjustRecord,
      exportCsv,
    ]
  );

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

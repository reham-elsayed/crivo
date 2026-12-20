import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './auth-context';
import type { AuthContextValue } from './auth-context';
import {
  authService,
  DEMO_USERS,
  type LinkValidationResult,
  type OtpChallengeResult,
} from '../services/authService';

export type UserRole = 'super_admin' | 'admin' | 'mentor' | 'student' | 'guest';

export type PermissionKey =
  | 'office:enter'
  | 'office:invite'
  | 'office:screen_share'
  | 'office:record'
  | 'admin:manage'
  | 'attendance:manage'
  | 'attendance:view'
  | 'attendance:view_own'
  | 'schedules:manage'
  | 'schedules:view'
  | 'schedules:view_own'
  | 'reports:view';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  initials: string;
  organization: string;
  isGuest: boolean;
  pendingApproval?: boolean;
  permissions: PermissionKey[];
}

export interface LoginCredentials {
  identifier: string;
  password: string;
  role?: Exclude<UserRole, 'guest'>;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  password: string;
  role?: Exclude<UserRole, 'guest'>;
}

interface StoredAuthState {
  user: AuthUser | null;
  accessToken: string | null;
}

const STORAGE_KEY = 'cirvo_auth_session_v1';

function readStoredSession(): StoredAuthState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, accessToken: null };
    const parsed = JSON.parse(raw) as StoredAuthState;
    if (
      parsed?.user &&
      typeof parsed.user.id === 'string' &&
      (parsed.user.role === 'super_admin' ||
        parsed.user.role === 'admin' ||
        parsed.user.role === 'mentor' ||
        parsed.user.role === 'student' ||
        parsed.user.role === 'guest')
    ) {
      return {
        user: parsed.user,
        accessToken: typeof parsed.accessToken === 'string' ? parsed.accessToken : null,
      };
    }
    return { user: null, accessToken: null };
  } catch {
    return { user: null, accessToken: null };
  }
}

function writeStoredSession(state: StoredAuthState) {
  try {
    if (state.user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readStoredSession(), []);
  const [user, setUser] = useState<AuthUser | null>(initial.user);
  const [accessToken, setAccessToken] = useState<string | null>(initial.accessToken);
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(Boolean(initial.accessToken));
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const persistSession = useCallback(
    (nextUser: AuthUser | null, nextToken: string | null) => {
      setUser(nextUser);
      setAccessToken(nextToken);
      writeStoredSession({ user: nextUser, accessToken: nextToken });
    },
    [],
  );

  // Restore / validate session on mount when a token is present
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      if (!initial.accessToken) {
        setIsBootstrapping(false);
        return;
      }
      try {
        const verifiedUser = await authService.getCurrentUser(initial.accessToken);
        if (!active) return;
        if (verifiedUser) {
          persistSession(verifiedUser, initial.accessToken);
        }
      } catch {
        if (!active) return;
        persistSession(null, null);
      } finally {
        if (active) setIsBootstrapping(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [initial.accessToken, persistSession]);

  const clearError = useCallback(() => setError(null), []);

  const hasPermission = useCallback(
    (permission: PermissionKey): boolean => {
      if (!user) return false;
      return user.permissions.includes(permission);
    },
    [user],
  );

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authService.login(credentials);
        persistSession(session.user, session.accessToken);
        return session.user;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to sign in.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const loginAsRole = useCallback(
    async (role: Exclude<UserRole, 'guest'>): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authService.loginAsRole(role);
        persistSession(session.user, session.accessToken);
        return session.user;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to switch demo role.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authService.register(payload);
        persistSession(session.user, session.accessToken);
        return session.user;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to create account.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const validateLink = useCallback(
    async (
      token: string,
      kind: 'public_guest' | 'private_link' | 'invite',
    ): Promise<LinkValidationResult> => {
      setIsLoading(true);
      setError(null);
      try {
        return await authService.validateAccessLink(token, kind);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Link validation failed.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const joinGuestWorkspace = useCallback(
    async (
      guestName: string,
      options?: { linkToken?: string; requiresApproval?: boolean },
    ): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authService.joinAsGuest(guestName, options);
        persistSession(session.user, session.accessToken);
        return session.user;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to join as guest.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const acceptInvite = useCallback(
    async (
      inviteToken: string,
      accountDetails?: Partial<RegisterPayload>,
    ): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authService.acceptInvite(inviteToken, accountDetails);
        persistSession(session.user, session.accessToken);
        return session.user;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to accept invite.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const requestPasswordOtp = useCallback(async (phone: string): Promise<OtpChallengeResult> => {
    setIsLoading(true);
    setError(null);
    try {
      return await authService.requestPasswordOtp(phone);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to send OTP.';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetPasswordWithOtp = useCallback(
    async (params: {
      phone: string;
      otp: string;
      newPassword: string;
    }): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await authService.verifyOtpAndResetPassword(params);
        return result.reset;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Password reset failed.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const switchRole = useCallback(
    (role: Exclude<UserRole, 'guest'>) => {
      const template = { ...DEMO_USERS[role] };
      persistSession(template, accessToken ?? `mock_switch_${role}_${Date.now()}`);
    },
    [accessToken, persistSession],
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.logout();
    } finally {
      persistSession(null, null);
      setIsLoading(false);
    }
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user),
      isGuest: Boolean(user?.isGuest),
      isBootstrapping,
      isLoading,
      error,
      hasPermission,
      login,
      loginAsRole,
      register,
      validateLink,
      joinGuestWorkspace,
      acceptInvite,
      requestPasswordOtp,
      resetPasswordWithOtp,
      switchRole,
      logout,
      clearError,
    }),
    [
      user,
      accessToken,
      isBootstrapping,
      isLoading,
      error,
      hasPermission,
      login,
      loginAsRole,
      register,
      validateLink,
      joinGuestWorkspace,
      acceptInvite,
      requestPasswordOtp,
      resetPasswordWithOtp,
      switchRole,
      logout,
      clearError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
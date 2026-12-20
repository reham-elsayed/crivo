import { createContext } from 'react';
import type {
  AuthUser,
  LoginCredentials,
  PermissionKey,
  RegisterPayload,
  UserRole,
} from './AuthContext';
import type {
  LinkValidationResult,
  OtpChallengeResult,
} from '../services/authService';

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isBootstrapping: boolean;
  isLoading: boolean;
  error: string | null;
  hasPermission: (permission: PermissionKey) => boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  loginAsRole: (role: Exclude<UserRole, 'guest'>) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  validateLink: (
    token: string,
    kind: 'public_guest' | 'private_link' | 'invite',
  ) => Promise<LinkValidationResult>;
  joinGuestWorkspace: (
    guestName: string,
    options?: { linkToken?: string; requiresApproval?: boolean },
  ) => Promise<AuthUser>;
  acceptInvite: (
    inviteToken: string,
    accountDetails?: Partial<RegisterPayload>,
  ) => Promise<AuthUser>;
  requestPasswordOtp: (phone: string) => Promise<OtpChallengeResult>;
  resetPasswordWithOtp: (params: {
    phone: string;
    otp: string;
    newPassword: string;
  }) => Promise<boolean>;
  switchRole: (role: Exclude<UserRole, 'guest'>) => void;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

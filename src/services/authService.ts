import type {
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  UserRole,
} from '../context/AuthContext';

export interface AuthSessionPayload {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
}

export interface LinkValidationResult {
  valid: boolean;
  kind: 'public_guest' | 'private_link' | 'invite';
  requiresApproval?: boolean;
  requiresExistingAccount?: boolean;
  organization?: string;
  workspaceName?: string;
  reason?: 'expired' | 'revoked' | 'invalid';
}

export interface OtpChallengeResult {
  sent: boolean;
  expiresInSeconds: number;
  maskedPhone: string;
}

const USE_MOCK = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';

export const DEMO_USERS: Record<Exclude<UserRole, 'guest'>, AuthUser> = {
  super_admin: {
    id: 'usr_super_admin_1',
    name: 'Khalid Al-Mansoor',
    email: 'khalid@cirvo.app',
    phone: '+966 50 999 0000',
    role: 'super_admin',
    initials: 'KM',
    organization: 'Cirvo Platform',
    isGuest: false,
    permissions: [
      'office:enter',
      'office:invite',
      'office:screen_share',
      'office:record',
      'admin:manage',
      'attendance:manage',
      'schedules:manage',
      'reports:view',
    ],
  },
  admin: {
    id: 'usr_admin_1',
    name: 'Sara Al-Amri',
    email: 'sara@cirvo.app',
    phone: '+966 50 123 4567',
    role: 'admin',
    initials: 'SA',
    organization: 'Mentorship HQ',
    isGuest: false,
    permissions: [
      'office:enter',
      'office:invite',
      'office:screen_share',
      'office:record',
      'admin:manage',
      'attendance:manage',
      'schedules:manage',
      'reports:view',
    ],
  },
  mentor: {
    id: 'usr_mentor_1',
    name: 'Yusuf Adel',
    email: 'yusuf@cirvo.app',
    phone: '+966 50 234 5678',
    role: 'mentor',
    initials: 'YA',
    organization: 'Mentorship HQ',
    isGuest: false,
    permissions: [
      'office:enter',
      'office:invite',
      'office:screen_share',
      'office:record',
      'attendance:view',
      'schedules:view',
    ],
  },
  student: {
    id: 'usr_student_1',
    name: 'Laila Mansour',
    email: 'laila@cirvo.app',
    phone: '+966 50 345 6789',
    role: 'student',
    initials: 'LM',
    organization: 'Mentorship HQ',
    isGuest: false,
    permissions: [
      'office:enter',
      'office:screen_share',
      'attendance:view_own',
      'schedules:view_own',
    ],
  },
};

function delay(ms = 450): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (!parts[0]) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function inferRoleFromIdentifier(identifier: string): Exclude<UserRole, 'guest'> {
  const normalized = identifier.trim().toLowerCase();
  if (normalized.includes('super') || normalized.includes('khalid')) return 'super_admin';
  if (normalized.includes('mentor') || normalized.includes('yusuf')) return 'mentor';
  if (normalized.includes('student') || normalized.includes('laila')) return 'student';
  return 'admin';
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthSessionPayload> {
    if (!USE_MOCK) {
      // Replace with real API call, e.g.:
      // const res = await api.post<AuthSessionPayload>('/auth/login', credentials);
      // return res.data;
      throw new Error('Connect /auth/login endpoint when USE_MOCK_AUTH is false.');
    }

    await delay();
    if (!credentials.identifier.trim() || !credentials.password.trim()) {
      throw new Error('Please enter your phone/email and password.');
    }

    const role =
      credentials.role
        ? credentials.role
        : inferRoleFromIdentifier(credentials.identifier);

    const base = DEMO_USERS[role];
    const isEmail = credentials.identifier.includes('@');

    const user: AuthUser = {
      ...base,
      email: isEmail ? credentials.identifier.trim() : base.email,
      phone: !isEmail ? credentials.identifier.trim() : base.phone,
    };

    return {
      user,
      accessToken: `mock_token_${role}_${Date.now()}`,
    };
  },

  async loginAsRole(role: Exclude<UserRole, 'guest'>): Promise<AuthSessionPayload> {
    if (!USE_MOCK) {
      throw new Error('Demo role switch is disabled when USE_MOCK_AUTH is false.');
    }
    await delay(200);
    const user = { ...DEMO_USERS[role] };
    return {
      user,
      accessToken: `mock_demo_token_${role}_${Date.now()}`,
    };
  },

  async register(payload: RegisterPayload): Promise<AuthSessionPayload> {
    if (!USE_MOCK) {
      // const res = await api.post<AuthSessionPayload>('/auth/register', payload);
      // return res.data;
      throw new Error('Connect /auth/register endpoint when USE_MOCK_AUTH is false.');
    }

    await delay();
    const role: Exclude<UserRole, 'guest'> =
      payload.role ? payload.role : 'student';

    const user: AuthUser = {
      id: `usr_${Date.now()}`,
      name: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      role,
      initials: deriveInitials(payload.fullName),
      organization: payload.organization.trim() || 'Mentorship HQ',
      isGuest: false,
      permissions: DEMO_USERS[role].permissions,
    };

    return {
      user,
      accessToken: `mock_reg_token_${Date.now()}`,
    };
  },

  async validateAccessLink(
    token: string,
    kind: 'public_guest' | 'private_link' | 'invite',
  ): Promise<LinkValidationResult> {
    if (!USE_MOCK) {
      // const res = await api.get<LinkValidationResult>('/auth/links/validate', { params: { token, kind } });
      // return res.data;
      throw new Error('Connect /auth/links/validate endpoint.');
    }

    await delay(300);
    const cleaned = token.trim().toLowerCase();
    if (!cleaned || cleaned.includes('invalid')) {
      return { valid: false, kind, reason: 'invalid' };
    }
    if (cleaned.includes('expired')) {
      return { valid: false, kind, reason: 'expired' };
    }
    if (cleaned.includes('revoked')) {
      return { valid: false, kind, reason: 'revoked' };
    }

    return {
      valid: true,
      kind,
      organization: 'Mentorship HQ',
      workspaceName: 'Masar HQ',
      requiresApproval: kind === 'public_guest' && cleaned.includes('approval'),
      requiresExistingAccount: kind === 'invite' && cleaned.includes('existing'),
    };
  },

  async joinAsGuest(
    guestName: string,
    options?: { linkToken?: string; requiresApproval?: boolean },
  ): Promise<AuthSessionPayload> {
    if (!USE_MOCK) {
      // const res = await api.post<AuthSessionPayload>('/auth/guest-session', { name: guestName, ...options });
      // return res.data;
      throw new Error('Connect /auth/guest-session endpoint.');
    }

    await delay(350);
    const trimmed = guestName.trim();
    if (!trimmed) {
      throw new Error('Please enter a guest name to join the workspace.');
    }

    const user: AuthUser = {
      id: `guest_${Date.now()}`,
      name: trimmed,
      email: '',
      phone: '',
      role: 'guest',
      initials: deriveInitials(trimmed),
      organization: 'Mentorship HQ',
      isGuest: true,
      pendingApproval: Boolean(options?.requiresApproval),
      permissions: ['office:enter'], // Limited guest permissions per flow map
    };

    return {
      user,
      accessToken: `mock_guest_token_${Date.now()}`,
    };
  },

  async acceptInvite(
    inviteToken: string,
    accountDetails?: Partial<RegisterPayload>,
  ): Promise<AuthSessionPayload> {
    if (!USE_MOCK) {
      // const res = await api.post<AuthSessionPayload>('/auth/invites/accept', { inviteToken, ...accountDetails });
      // return res.data;
      throw new Error('Connect /auth/invites/accept endpoint.');
    }

    await delay();
    if (!inviteToken.trim()) {
      throw new Error('Invitation token is missing.');
    }

    const name = accountDetails?.fullName?.trim() || 'Invited Member';
    const role: Exclude<UserRole, 'guest'> =
      accountDetails?.role
        ? accountDetails.role
        : 'student';

    const user: AuthUser = {
      id: `usr_inv_${Date.now()}`,
      name,
      email: accountDetails?.email?.trim() || 'member@cirvo.app',
      phone: accountDetails?.phone?.trim() || '+966 50 000 0000',
      role,
      initials: deriveInitials(name),
      organization: accountDetails?.organization?.trim() || 'Mentorship HQ',
      isGuest: false,
      permissions: DEMO_USERS[role].permissions,
    };

    return {
      user,
      accessToken: `mock_invite_token_${Date.now()}`,
    };
  },

  async requestPasswordOtp(phone: string): Promise<OtpChallengeResult> {
    if (!USE_MOCK) {
      // const res = await api.post<OtpChallengeResult>('/auth/password/otp/request', { phone });
      // return res.data;
      throw new Error('Connect /auth/password/otp/request endpoint.');
    }

    await delay();
    const trimmed = phone.trim();
    if (!trimmed) {
      throw new Error('Please enter your registered phone number.');
    }

    const last4 = trimmed.slice(-4);
    return {
      sent: true,
      expiresInSeconds: 180,
      maskedPhone: `•••• ${last4}`,
    };
  },

  async verifyOtpAndResetPassword(params: {
    phone: string;
    otp: string;
    newPassword: string;
  }): Promise<{ reset: boolean }> {
    if (!USE_MOCK) {
      // const res = await api.post<{ reset: boolean }>('/auth/password/otp/reset', params);
      // return res.data;
      throw new Error('Connect /auth/password/otp/reset endpoint.');
    }

    await delay();
    if (params.otp.trim() === '000000' || params.otp.trim().length < 4) {
      throw new Error('Invalid or expired OTP code. Please try again.');
    }
    if (params.newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }

    return { reset: true };
  },

  async getCurrentUser(token: string): Promise<AuthUser | null> {
    if (!token) return null;
    if (!USE_MOCK) {
      // const res = await api.get<AuthUser>('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      // return res.data;
      return null;
    }
    return null;
  },

  async logout(): Promise<void> {
    if (!USE_MOCK) {
      // await api.post('/auth/logout');
    }
  },
};
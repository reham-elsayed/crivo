export type OfficeRole = 'super_admin' | 'admin' | 'mentor' | 'student' | 'guest';

export type OfficeZoneId = 'lobby' | 'studio-a' | 'lounge' | 'mentor-desks' | 'focus-room';

export interface OfficeZone {
  id: OfficeZoneId;
  name: string;
  capacity: number;
  xPercent: number;
  yPercent: number;
  accentClass: string;
}

export interface OnlineMember {
  id: string;
  name: string;
  initials: string;
  zone: string;
  zoneId: OfficeZoneId;
  roleLabel: string;
  avatarBgClass: string;
  isTalking?: boolean;
}

export const OFFICE_ZONES: OfficeZone[] = [
  {
    id: 'lobby',
    name: 'Lobby',
    capacity: 12,
    xPercent: 54,
    yPercent: 52,
    accentClass: 'bg-brand-primary',
  },
  {
    id: 'studio-a',
    name: 'Studio A',
    capacity: 8,
    xPercent: 34,
    yPercent: 34,
    accentClass: 'bg-brand-cyan',
  },
  {
    id: 'lounge',
    name: 'Lounge',
    capacity: 6,
    xPercent: 32,
    yPercent: 62,
    accentClass: 'bg-brand-purple',
  },
  {
    id: 'mentor-desks',
    name: 'Mentor desks',
    capacity: 8,
    xPercent: 74,
    yPercent: 44,
    accentClass: 'bg-status-warning',
  },
  {
    id: 'focus-room',
    name: 'Focus room',
    capacity: 4,
    xPercent: 62,
    yPercent: 26,
    accentClass: 'bg-status-success',
  },
];

export const ONLINE_MEMBERS: OnlineMember[] = [
  {
    id: '1',
    name: 'Omar Haddad',
    initials: 'OH',
    zone: 'Studio A',
    zoneId: 'studio-a',
    roleLabel: 'Student',
    avatarBgClass: 'bg-brand-primary text-text-inverse',
  },
  {
    id: '2',
    name: 'Laila Mansour',
    initials: 'LM',
    zone: 'Studio A',
    zoneId: 'studio-a',
    roleLabel: 'Student',
    avatarBgClass: 'bg-status-warning text-text-inverse',
  },
  {
    id: '3',
    name: 'Karim Saeed',
    initials: 'KS',
    zone: 'Studio A',
    zoneId: 'studio-a',
    roleLabel: 'Student',
    avatarBgClass: 'bg-status-error text-text-inverse',
  },
  {
    id: '4',
    name: 'Nour Hassan',
    initials: 'NH',
    zone: 'Studio A',
    zoneId: 'studio-a',
    roleLabel: 'Student',
    avatarBgClass: 'bg-brand-secondary text-text-inverse',
  },
  {
    id: '5',
    name: 'Ahmed Samir',
    initials: 'AS',
    zone: 'Lounge',
    zoneId: 'lounge',
    roleLabel: 'Student',
    avatarBgClass: 'bg-status-warning text-text-inverse',
  },
  {
    id: '6',
    name: 'Farida Aly',
    initials: 'FA',
    zone: 'Lounge',
    zoneId: 'lounge',
    roleLabel: 'Student',
    avatarBgClass: 'bg-brand-purple text-text-inverse',
  },
  {
    id: '7',
    name: 'Hany Fathy',
    initials: 'HF',
    zone: 'Mentor desks',
    zoneId: 'mentor-desks',
    roleLabel: 'Mentor',
    avatarBgClass: 'bg-brand-secondary text-text-inverse',
  },
  {
    id: '8',
    name: 'Dina Fouad',
    initials: 'DF',
    zone: 'Focus room',
    zoneId: 'focus-room',
    roleLabel: 'Mentor',
    avatarBgClass: 'bg-brand-primary text-text-inverse',
  },
];
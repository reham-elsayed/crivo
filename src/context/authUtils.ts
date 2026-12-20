import type { UserRole } from './AuthContext';

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return '/super-admin';
    case 'admin':
      return '/admin';
    case 'mentor':
      return '/mentor';
    case 'student':
      return '/student';
    case 'guest':
      return '/office';
  }
}

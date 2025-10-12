import type { Role } from '@prisma/client';

export const roleToPath: Record<Role, `/${string}`> = {
  ADMIN: '/admin-dashboard',
  SUPER_ADMIN: '/super-dashboard',
  DIRECTOR: '/director-dashboard',
  VC: '/vc-dashboard',
  BURSAR: '/bursar-dashboard',
};

export function getDashboardPathForRole(role: Role): `/${string}` {
  return roleToPath[role];
}

export function isRoleAllowed(currentRole: Role | null | undefined, allowed: Role[]): boolean {
  if (!currentRole) return false;
  return allowed.includes(currentRole);
}



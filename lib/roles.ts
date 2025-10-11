import type { Role } from '@prisma/client';

export const roleToSegment: Record<Role, string> = {
  ADMIN: 'admin',
  SUPER_ADMIN: 'super-admin',
  DIRECTOR: 'director',
  VC: 'vc',
  BURSAR: 'bursar',
};

export function getDashboardPathForRole(role: Role): `/dashboard/${string}` {
  return `/dashboard/${roleToSegment[role]}`;
}

export function isRoleAllowed(currentRole: Role | null | undefined, allowed: Role[]): boolean {
  if (!currentRole) return false;
  return allowed.includes(currentRole);
}



import type { AdminRole, CampusStatus, EntranceStatus, AdminUser } from '../types';

export type AdminArea = 'REGISTRATION' | 'FINANCE' | 'CAMPUS' | 'ADMIN_USERS';

export interface AccessContext {
  /** The authenticated user. Load this from the session on the server. */
  admin: Pick<AdminUser, 'id' | 'role' | 'campusId'>;
  /** The campus that owns the requested data, if the request is campus-specific. */
  requestedCampusId?: string;
  /** Registration accepts new applications only when both are true. */
  campusStatus?: CampusStatus;
  entranceStatus?: EntranceStatus;
}

export type AccessResult =
  | { allowed: true }
  | { allowed: false; reason: string };

/**
 * Single source of truth for role access.
 */
export function authorize(area: AdminArea, context: AccessContext): AccessResult {
  const { admin, requestedCampusId } = context;

  if (admin.role === 'SUPER_ADMIN') return { allowed: true };

  if (!admin.campusId) {
    return { allowed: false, reason: 'This account has no campus assignment.' };
  }
  if (requestedCampusId && requestedCampusId !== admin.campusId) {
    return { allowed: false, reason: 'You can access data for your assigned campus only.' };
  }

  if (admin.role === 'REGISTRATION_ADMIN') {
    if (area !== 'REGISTRATION') {
      return { allowed: false, reason: 'Registration staff can access registration only.' };
    }
    if (context.campusStatus !== 'ACTIVE' || context.entranceStatus !== 'OPEN') {
      return { allowed: false, reason: 'Registration is currently closed for this campus.' };
    }
    return { allowed: true };
  }

  if (admin.role === 'FINANCE_ADMIN') {
    return area === 'FINANCE'
      ? { allowed: true }
      : { allowed: false, reason: 'Finance staff can access finance only.' };
  }

  if (admin.role === 'CAMPUS_ADMIN') {
    return area === 'CAMPUS'
      ? { allowed: true }
      : { allowed: false, reason: 'Campus staff can access their campus area only.' };
  }

  return { allowed: false, reason: 'Your role is not authorized for this action.' };
}

export function requireAccess(area: AdminArea, context: AccessContext): void {
  const result = authorize(area, context);
  if (!result.allowed) {
    const reason = 'reason' in result ? result.reason : 'Unauthorized';
    const error = new Error(reason);
    Object.assign(error, { statusCode: 403 });
    throw error;
  }
}

export function visibleAreas(role: AdminRole): AdminArea[] {
  switch (role) {
    case 'SUPER_ADMIN':
      return ['REGISTRATION', 'FINANCE', 'CAMPUS', 'ADMIN_USERS'];
    case 'REGISTRATION_ADMIN':
      return ['REGISTRATION'];
    case 'FINANCE_ADMIN':
      return ['FINANCE'];
    case 'CAMPUS_ADMIN':
      return ['CAMPUS'];
  }
}

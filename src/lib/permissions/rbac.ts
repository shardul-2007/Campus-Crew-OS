import { Profile, EventRecord, UserRole } from '@/types/database';
import { db } from '@/lib/db/store';
import { normalizeRole } from './roles';

export { normalizeRole };

export function isSuperAdmin(user: Profile | null): boolean {
  if (!user) return false;
  return normalizeRole(user.role) === 'super_admin';
}

export function isCollegeAdmin(user: Profile | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role);
  return r === 'college_admin' || r === 'super_admin';
}

export function isFaculty(user: Profile | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role);
  return r === 'faculty' || r === 'college_admin' || r === 'super_admin';
}

export function isClubAdmin(user: Profile | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role);
  return r === 'club_admin' || r === 'college_admin' || r === 'super_admin';
}

export function isEventOrganizer(user: Profile | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role);
  return r === 'event_organizer' || r === 'club_admin' || r === 'faculty' || r === 'college_admin' || r === 'super_admin';
}

export function isPlacementCell(user: Profile | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role);
  return r === 'placement_cell' || r === 'college_admin' || r === 'super_admin';
}

export function canVerifyActivity(user: Profile | null): boolean {
  return isFaculty(user);
}

export function canManageInstitution(user: Profile | null, institutionId?: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  if (normalizeRole(user.role) === 'college_admin') {
    if (!institutionId) return true;
    return (user.institution_id || user.college_id) === institutionId;
  }
  return false;
}

export function canViewPrivatePlacementRecords(user: Profile | null, targetUserId: string, targetInstitutionId?: string): boolean {
  if (!user) return false;
  if (user.id === targetUserId) return true;
  if (isSuperAdmin(user)) return true;
  const r = normalizeRole(user.role);
  if (r === 'placement_cell' || r === 'college_admin') {
    if (!targetInstitutionId) return true;
    return (user.institution_id || user.college_id) === targetInstitutionId;
  }
  return false;
}

export function hasAnyRole(user: Profile | null, allowedRoles: UserRole[]): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  const normalizedUserRole = normalizeRole(user.role);
  return allowedRoles.some(
    (allowed) => allowed === user.role || normalizeRole(allowed) === normalizedUserRole
  );
}

// ============================================================================
// Legacy compatibility helpers (used by existing event lifecycle & e2e tests)
// ============================================================================

export function is_admin(user: Profile | null): boolean {
  return user?.role === 'admin' || user?.role === 'super_admin';
}

export function is_analyst(user: Profile | null): boolean {
  return (
    user?.role === 'analyst' ||
    user?.role === 'admin' ||
    user?.role === 'program_manager' ||
    user?.role === 'college_admin' ||
    user?.role === 'super_admin'
  );
}

export function is_crew_member(user: Profile | null): boolean {
  return user?.role === 'crew_member' || user?.role === 'student';
}

export function is_event_owner(user: Profile | null, event: EventRecord): boolean {
  if (!user) return false;
  return event.created_by === user.id || is_admin(user);
}

export function is_event_team_member(user: Profile | null, eventId: string): boolean {
  if (!user) return false;
  if (is_admin(user)) return true;
  const team = db.getEventTeam(eventId);
  return team.some((t) => t.user_id === user.id);
}

export function can_edit_event(user: Profile | null, event: EventRecord): boolean {
  if (!user) return false;
  if (is_admin(user)) return true;
  if (is_analyst(user)) return true;
  if (is_event_owner(user, event) && ['draft', 'changes_requested'].includes(event.status)) {
    return true;
  }
  return false;
}

export function can_review_event(user: Profile | null): boolean {
  return is_analyst(user) || is_admin(user);
}

export function can_upload_proof(user: Profile | null, event: EventRecord): boolean {
  if (!user) return false;
  if (is_admin(user) || is_analyst(user)) return true;
  return is_event_owner(user, event) || is_event_team_member(user, event.id);
}

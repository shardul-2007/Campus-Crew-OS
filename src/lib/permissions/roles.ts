import { UserRole } from '@/types/database';
import { CampusRole } from '@/types/campus';

/**
 * Pure role normalizer (safe for both Client and Server Components).
 */
export function normalizeRole(role?: UserRole | string | null): CampusRole {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return 'super_admin';
    case 'college_admin':
    case 'analyst':
      return 'college_admin';
    case 'placement_cell':
    case 'program_manager':
      return 'placement_cell';
    case 'faculty':
    case 'technical_lead':
      return 'faculty';
    case 'club_admin':
      return 'club_admin';
    case 'event_organizer':
      return 'event_organizer';
    case 'student':
    case 'crew_member':
    default:
      return 'student';
  }
}

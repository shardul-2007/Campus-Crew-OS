import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db/store';
import { Profile, UserRole } from '@/types/database';
import { verifySessionToken } from './crypto';
import { hasAnyRole } from '@/lib/permissions/rbac';

export const SESSION_COOKIE_NAME = 'cc_session';

export const DEMO_USERS = {
  STUDENT: 'crew@example.com',
  FACULTY: 'faculty@example.com',
  CLUB_ADMIN: 'club@example.com',
  ORGANIZER: 'organizer@example.com',
  PLACEMENT: 'placement@example.com',
  COLLEGE_ADMIN: 'analyst@example.com',
  SUPER_ADMIN: 'admin@example.com',
  // Legacy aliases
  CREW: 'crew@example.com',
  ANALYST: 'analyst@example.com',
  ADMIN: 'admin@example.com',
};

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

/**
 * Retrieves the currently authenticated user from the HMAC-signed session cookie.
 * Returns null if unauthenticated or if the token is invalid/expired.
 * NEVER silently falls back to an admin or demo user.
 */
export async function getCurrentUser(): Promise<Profile | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = verifySessionToken(token);
    if (!payload) return null;

    const profile = db.getProfileById(payload.userId) || db.getProfileByEmail(payload.email);
    if (!profile || !profile.is_active) return null;
    return profile;
  } catch {
    return null;
  }
}

/**
 * Requires an authenticated user (for API routes and server actions).
 */
export async function requireAuth(): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError('Unauthorized: Please sign in to continue.', 401);
  }
  return user;
}

/**
 * Strict server-side RBAC enforcement.
 * Throws AuthError(401) if unauthenticated or AuthError(403) if role is not permitted.
 * NEVER bypasses permission checks.
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<Profile> {
  const user = await requireAuth();
  if (!hasAnyRole(user, allowedRoles)) {
    throw new AuthError(
      `Forbidden: Role '${user.role}' is not authorized for this resource.`,
      403
    );
  }
  return user;
}

/**
 * Helper for Next.js Server Component pages: redirects to /login when unauthenticated,
 * or throws/redirects to /dashboard?error=forbidden if role is missing.
 */
export async function requirePageAuth(allowedRoles?: UserRole[]): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (allowedRoles && !hasAnyRole(user, allowedRoles)) {
    redirect('/dashboard?error=forbidden');
  }
  return user;
}

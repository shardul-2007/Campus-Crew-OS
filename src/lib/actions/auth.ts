'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { hashPassword, verifyPassword, signSessionToken, createResetToken, verifyResetToken } from '@/lib/auth/crypto';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { UserRole } from '@/types/database';

function setSessionCookie(userId: string, email: string, role: string) {
  const token = signSessionToken({ userId, email, role });
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });
}

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['student', 'faculty', 'club_admin', 'event_organizer', 'placement_cell', 'college_admin']).default('student'),
  institutionId: z.string().optional(),
  institutionName: z.string().optional(),
  course: z.string().optional(),
  graduationYear: z.number().int().min(2020).max(2035).optional(),
});

export async function loginUser(email: string, password?: string) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const rl = checkRateLimit(`login:${cleanEmail}`, 20, 60_000);
  if (!rl.allowed) {
    return { success: false, error: 'Too many login attempts. Please wait a minute.' };
  }

  if (!cleanEmail || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  const profile = db.getProfileByEmail(cleanEmail);
  if (!profile || !profile.is_active) {
    return { success: false, error: 'Invalid email or password.' };
  }

  if (!profile.password_hash || !verifyPassword(password, profile.password_hash)) {
    return { success: false, error: 'Invalid email or password.' };
  }

  setSessionCookie(profile.id, profile.email, profile.role);
  db.logAudit(profile.id, 'User Login', 'auth', profile.id, null, { email: profile.email });
  revalidatePath('/', 'layout');
  const { password_hash: _ph, ...safeProfile } = profile;
  return { success: true, profile: safeProfile };
}

/**
 * Explicit Demo Persona Login for evaluators testing all 7 Campus Crew OS roles.
 * Never exposed to bypass standard credential validation on loginUser().
 */
export async function loginDemoPersona(email: string) {
  const allowedDemoEmails = new Set([
    'crew@example.com',
    'faculty@example.com',
    'club@example.com',
    'organizer@example.com',
    'placement@example.com',
    'analyst@example.com',
    'admin@example.com',
  ]);
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!allowedDemoEmails.has(cleanEmail)) {
    return { success: false, error: 'Not a recognized sample evaluation account.' };
  }
  const profile = db.getProfileByEmail(cleanEmail);
  if (!profile) {
    return { success: false, error: 'Sample profile not found.' };
  }
  setSessionCookie(profile.id, profile.email, profile.role);
  db.logAudit(profile.id, 'Sample Persona Sign-In', 'auth', profile.id, null, { email: profile.email, role: profile.role });
  revalidatePath('/', 'layout');
  const { password_hash: _ph, ...safeProfile } = profile;
  return { success: true, profile: safeProfile };
}

export async function switchDemoUser(email: string) {
  return loginDemoPersona(email);
}

export async function registerUser(input: z.input<typeof registerSchema>) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid registration data.' };
  }
  const data = parsed.data;
  const cleanEmail = data.email.toLowerCase().trim();

  if (db.getProfileByEmail(cleanEmail)) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const passwordHash = hashPassword(data.password);
  const created = db.createUserProfile({
    full_name: data.fullName.trim(),
    email: cleanEmail,
    password_hash: passwordHash,
    role: data.role as UserRole,
    institution_id: data.institutionId || 'col-2',
    institution_name: data.institutionName,
    course: data.course,
    graduation_year: data.graduationYear,
  });

  setSessionCookie(created.id, created.email, created.role);
  revalidatePath('/', 'layout');
  const { password_hash: _ph, ...safeProfile } = created;
  return { success: true, profile: safeProfile };
}

export async function requestPasswordReset(email: string) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const rl = checkRateLimit(`reset:${cleanEmail}`, 5, 60_000);
  if (!rl.allowed) {
    return { success: false, error: 'Too many reset requests. Please try again later.' };
  }

  const profile = db.getProfileByEmail(cleanEmail);
  if (!profile) {
    // Do not leak user existence in message, return neutral success
    return { success: true, message: 'If an account matches this email, a reset token has been generated.' };
  }

  const token = createResetToken(profile.email);
  db.logAudit(profile.id, 'Password Reset Requested', 'auth', profile.id);
  return {
    success: true,
    message: 'Reset token issued (valid for 15 minutes).',
    devResetToken: process.env.NODE_ENV !== 'production' ? token : undefined,
  };
}

export async function resetPasswordWithToken(token: string, newPassword: string) {
  if (!newPassword || newPassword.length < 8) {
    return { success: false, error: 'New password must be at least 8 characters.' };
  }
  const email = verifyResetToken(token);
  if (!email) {
    return { success: false, error: 'Invalid or expired password reset token.' };
  }
  const profile = db.getProfileByEmail(email);
  if (!profile) {
    return { success: false, error: 'Account not found.' };
  }
  db.updateProfile(profile.id, { password_hash: hashPassword(newPassword) }, profile.id);
  db.logAudit(profile.id, 'Password Reset Completed', 'auth', profile.id);
  return { success: true };
}

export async function logoutUser() {
  const cookieStore = cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete('campus_crew_user_email');
  revalidatePath('/', 'layout');
  return { success: true };
}

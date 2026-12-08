import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { isClubAdmin, isCollegeAdmin } from '@/lib/permissions/rbac';
import { Profile } from '@/types/database';

function canManageSpecificClub(user: Profile, clubId: string): boolean {
  if (isCollegeAdmin(user)) return true;
  if (!isClubAdmin(user)) return false;
  const club = campusRepo.getClubBySlugOrId(clubId);
  if (!club) return false;
  if (club.lead_user_id === user.id) return true;
  const memberships = campusRepo.getClubMemberships(club.id, user.id);
  return memberships.some(
    (m) => m.status === 'approved' && ['president', 'vice_president', 'secretary', 'coordinator'].includes(m.role)
  );
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const institutionId = searchParams.get('institutionId') || undefined;
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const clubId = searchParams.get('clubId') || undefined;
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 50)));

    if (clubId) {
      const club = campusRepo.getClubBySlugOrId(clubId);
      if (!club) return NextResponse.json({ success: false, error: 'Club not found' }, { status: 404 });
      return NextResponse.json({
        success: true,
        data: {
          club,
          memberships: campusRepo.getClubMemberships(club.id),
          announcements: campusRepo.getClubAnnouncements(club.id),
          discussions: campusRepo.getClubDiscussions(club.id),
        },
      });
    }

    const clubs = campusRepo.getClubs({ institutionId, category, status });
    const total = clubs.length;
    const data = clubs.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      success: true,
      data,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const action = body?.action || 'create_club';

    if (action === 'create_club') {
      if (!body.name || !body.category || !body.description) {
        return NextResponse.json({ success: false, error: 'name, category, and description are required' }, { status: 400 });
      }
      const autoApprove = isCollegeAdmin(user);
      const club = campusRepo.createClub(
        user.id,
        {
          name: String(body.name).trim(),
          category: body.category,
          description: String(body.description).trim(),
          institution_id: body.institution_id || user.institution_id || user.college_id || 'col-2',
        },
        autoApprove
      );
      return NextResponse.json({ success: true, data: club }, { status: 201 });
    }

    if (action === 'apply_membership') {
      const membership = campusRepo.applyClubMembership(body.clubId, user.id, body.role || 'member');
      if (!membership) return NextResponse.json({ success: false, error: 'Club not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: membership }, { status: 201 });
    }

    if (action === 'announce') {
      if (!body.clubId || !body.title || !body.content) {
        return NextResponse.json({ success: false, error: 'clubId, title, and content are required' }, { status: 400 });
      }
      if (!canManageSpecificClub(user, body.clubId)) {
        return NextResponse.json({ success: false, error: 'Forbidden: Only leads/admins of this club can post announcements' }, { status: 403 });
      }
      const ann = campusRepo.createClubAnnouncement(body.clubId, user.id, String(body.title).trim(), String(body.content).trim());
      return NextResponse.json({ success: true, data: ann }, { status: 201 });
    }

    if (action === 'discuss') {
      if (!body.clubId || !body.title || !body.body) {
        return NextResponse.json({ success: false, error: 'clubId, title, and body are required' }, { status: 400 });
      }
      const disc = campusRepo.createClubDiscussion(body.clubId, user.id, String(body.title).trim(), String(body.body).trim());
      return NextResponse.json({ success: true, data: disc }, { status: 201 });
    }

    return NextResponse.json({ success: false, error: 'Unsupported club action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.action === 'approve_club') {
      const admin = await requireRole(['college_admin', 'super_admin']);
      const club = campusRepo.approveClub(body.clubId, admin.id);
      if (!club) return NextResponse.json({ success: false, error: 'Club not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: club });
    }

    if (body?.action === 'review_membership') {
      const actor = await requireRole(['club_admin', 'faculty', 'college_admin', 'super_admin']);
      if (!['approved', 'rejected'].includes(body.status)) {
        return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
      }
      const membership = campusRepo.getClubMemberships().find((m) => m.id === body.membershipId);
      if (!membership) {
        return NextResponse.json({ success: false, error: 'Membership not found' }, { status: 404 });
      }
      if (!canManageSpecificClub(actor, membership.club_id) && actor.role !== 'faculty') {
        return NextResponse.json({ success: false, error: 'Forbidden: Not an authorized officer of this club' }, { status: 403 });
      }
      const updated = campusRepo.updateClubMembershipStatus(body.membershipId, body.status, actor.id);
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';
import { rankOpportunitiesForStudent } from '@/lib/intelligence/engine';

const createOpportunitySchema = z.object({
  title: z.string().min(3).max(160),
  organization: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  description: z.string().max(3000).default(''),
  eligibility: z.string().max(400).default('Open to eligible students'),
  required_skills: z.array(z.string().max(50)).max(20).default([]),
  location: z.string().max(100).default('Remote'),
  work_mode: z.enum(['remote', 'hybrid', 'onsite']).default('remote'),
  compensation: z.string().max(80).optional(),
  deadline: z.string().optional(),
  official_url: z.string().min(4),
  source: z.string().max(120).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const workMode = searchParams.get('workMode') || undefined;
    const q = searchParams.get('q') || undefined;
    const sort = searchParams.get('sort') || 'latest';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 50)));

    let opportunities = campusRepo.getOpportunities({ category, workMode, q });
    const user = await getCurrentUser();
    const applications = user ? campusRepo.getUserApplications(user.id) : [];

    const recommendations = user
      ? rankOpportunitiesForStudent(
          opportunities,
          campusRepo.getStudentProfile(user.id),
          campusRepo.getActivities({ userId: user.id }),
          applications
        )
      : {};

    if (user && sort === 'recommended') {
      opportunities = [...opportunities].sort(
        (a, b) => (recommendations[b.id]?.matchScore || 0) - (recommendations[a.id]?.matchScore || 0)
      );
    }

    const total = opportunities.length;
    const paginated = opportunities.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      success: true,
      data: {
        opportunities: paginated,
        applications,
        recommendations,
      },
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(['faculty', 'placement_cell', 'college_admin', 'super_admin', 'club_admin']);
    const body = await req.json();
    const parsed = createOpportunitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }
    const d = parsed.data;
    const safeUrl = validateSafeUrl(d.official_url);
    if (!safeUrl) {
      return NextResponse.json({ success: false, error: 'A valid official_url is required.' }, { status: 400 });
    }

    const created = campusRepo.createOpportunity(user.id, {
      title: d.title.trim(),
      organization: d.organization.trim(),
      category: d.category as any,
      description: d.description,
      eligibility: d.eligibility,
      required_skills: d.required_skills,
      location: d.location,
      work_mode: d.work_mode,
      compensation: d.compensation,
      deadline: d.deadline || new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
      official_url: safeUrl,
      verification_status: 'verified',
      source: d.source || user.institution_name || 'Campus Placement / Faculty',
      institution_id: user.institution_id || user.college_id,
      is_sample_data: false,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { opportunityId, status, notes } = body || {};
    if (!opportunityId || !['bookmarked', 'applied', 'shortlisted', 'interview', 'offered', 'rejected'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Valid opportunityId and status are required.' }, { status: 400 });
    }
    const exists = campusRepo.getOpportunities().some((o) => o.id === opportunityId);
    if (!exists) {
      return NextResponse.json({ success: false, error: 'Opportunity not found.' }, { status: 404 });
    }
    const app = campusRepo.upsertApplication(user.id, opportunityId, status, notes);
    return NextResponse.json({ success: true, data: app });
  } catch (err) {
    return handleApiError(err);
  }
}

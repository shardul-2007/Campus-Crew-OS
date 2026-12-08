import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({
      success: true,
      data: {
        subjects: campusRepo.getSubjects(user.id),
        assignments: campusRepo.getAssignments(user.id),
        timetable: campusRepo.getTimetable(user.id),
        resources: campusRepo.getAcademicResources(user.id),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const action = body?.action;

    if (action === 'add_subject') {
      if (!body.code || !body.name) {
        return NextResponse.json({ success: false, error: 'code and name required' }, { status: 400 });
      }
      const sub = campusRepo.createSubject(user.id, {
        institution_id: user.institution_id || user.college_id,
        code: String(body.code).toUpperCase(),
        name: String(body.name),
        semester: Number(body.semester) || 5,
        credits: Number(body.credits) || 4,
        instructor: String(body.instructor || 'Faculty Instructor'),
        attended_classes: Number(body.attended_classes) || 0,
        total_classes: Number(body.total_classes) || 0,
      });
      return NextResponse.json({ success: true, data: sub }, { status: 201 });
    }

    if (action === 'add_assignment') {
      if (!body.title || !body.subject_id) {
        return NextResponse.json({ success: false, error: 'title and subject_id required' }, { status: 400 });
      }
      const asg = campusRepo.createAssignment(user.id, {
        subject_id: body.subject_id,
        subject_code: body.subject_code || 'COURSE',
        title: String(body.title),
        due_date: body.due_date || new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        status: 'pending',
        notes: body.notes,
      });
      return NextResponse.json({ success: true, data: asg }, { status: 201 });
    }

    if (action === 'add_timetable') {
      const slot = campusRepo.createTimetableSlot(user.id, {
        subject_code: body.subject_code || 'CS301',
        subject_name: body.subject_name || 'Lecture',
        day: body.day || 'Mon',
        start_time: body.start_time || '09:00',
        end_time: body.end_time || '10:00',
        room: body.room || 'Room 101',
      });
      return NextResponse.json({ success: true, data: slot }, { status: 201 });
    }

    if (action === 'add_resource') {
      const res = campusRepo.createAcademicResource(user.id, {
        subject_code: body.subject_code || 'GENERAL',
        title: String(body.title || 'Study Notes'),
        resource_type: body.resource_type || 'notes',
        url: validateSafeUrl(body.url) || undefined,
        notes: body.notes,
      });
      return NextResponse.json({ success: true, data: res }, { status: 201 });
    }

    return NextResponse.json({ success: false, error: 'Invalid academic action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    if (body?.action === 'mark_attendance') {
      const updated = campusRepo.updateSubjectAttendance(
        body.subjectId,
        user.id,
        body.present ? 1 : 0,
        1
      );
      if (!updated) return NextResponse.json({ success: false, error: 'Subject not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: updated });
    }

    if (body?.action === 'update_assignment') {
      const updated = campusRepo.updateAssignmentStatus(body.assignmentId, user.id, body.status);
      if (!updated) return NextResponse.json({ success: false, error: 'Assignment not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}

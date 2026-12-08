import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({
      success: true,
      data: {
        notifications: db.getNotifications(user.id),
        preferences: campusRepo.getNotificationPreferences(user.id),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    if (body?.action === 'mark_all_read') {
      db.markAllNotificationsRead(user.id);
      return NextResponse.json({ success: true });
    }
    if (body?.action === 'mark_read' && body.notificationId) {
      const ok = db.markNotificationRead(body.notificationId, user.id);
      if (!ok) return NextResponse.json({ success: false, error: 'Notification not found or forbidden' }, { status: 404 });
      return NextResponse.json({ success: true });
    }
    if (body?.action === 'update_preferences') {
      const prefs = campusRepo.updateNotificationPreferences(user.id, body.preferences || {});
      return NextResponse.json({ success: true, data: prefs });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}

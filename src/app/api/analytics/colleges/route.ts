import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';

export async function GET() {
  try {
    await requireRole(['faculty', 'placement_cell', 'college_admin', 'super_admin', 'analyst', 'admin']);
    return NextResponse.json({ success: true, data: db.getCollegePerformance() });
  } catch (err) {
    return handleApiError(err);
  }
}

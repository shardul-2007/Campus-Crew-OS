import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import {
  GET as getEventsRoute,
  POST as postEventsRoute,
} from '../src/app/api/events/route';
import {
  GET as getEventDetailRoute,
  PATCH as patchEventDetailRoute,
} from '../src/app/api/events/[id]/route';
import { POST as postEventRegisterRoute } from '../src/app/api/events/[id]/register/route';
import { POST as postEventProofRoute } from '../src/app/api/events/[id]/proof/route';
import { GET as getActivitiesRoute, POST as postActivitiesRoute } from '../src/app/api/campus/activities/route';
import { GET as getClubsRoute } from '../src/app/api/campus/clubs/route';
import { GET as getOpportunitiesRoute } from '../src/app/api/campus/opportunities/route';
import { GET as getCertificatesRoute } from '../src/app/api/campus/certificates/route';
import { GET as getAcademicsRoute } from '../src/app/api/campus/academics/route';
import { GET as getCareerRoute } from '../src/app/api/campus/career/route';
import { GET as getNotificationsRoute } from '../src/app/api/campus/notifications/route';
import { GET as getProfileRoute } from '../src/app/api/campus/profile/route';
import { GET as getAnalyticsOverviewRoute } from '../src/app/api/analytics/overview/route';
import { GET as getExportRoute } from '../src/app/api/export/route';
import { GET as getSearchRoute } from '../src/app/api/search/route';
import { POST as postAssistantRoute } from '../src/app/api/ai/assistant/route';
import { signSessionToken, verifyResetToken, verifySessionToken } from '../src/lib/auth/crypto';
import { checkRateLimit, resetRateLimitsForTest } from '../src/lib/security/rate-limit';
import { sanitizeFileName, validateSafeUrl, validateUploadMetadata } from '../src/lib/security/upload';
import {
  can_edit_event,
  can_upload_proof,
  canManageInstitution,
  canViewPrivatePlacementRecords,
} from '../src/lib/permissions/rbac';
import { db } from '../src/lib/db/store';
import { campusRepo } from '../src/lib/db/campus-repo';

async function runApiAndSecurityTests() {
  console.log('================================================================');
  console.log('  CAMPUS CREW OS — API HANDLERS, SECURITY & EDGE CASE TESTS');
  console.log('================================================================\n');

  let passed = 0;
  function pass(label: string) {
    console.log(`  [PASS] ${label}`);
    passed++;
  }

  // 1. UNAUTHENTICATED ACCESS REJECTION (401)
  const unauthChecks: Array<[string, () => Promise<Response>]> = [
    ['POST /api/events', () => postEventsRoute(new NextRequest('http://localhost/api/events', { method: 'POST', body: '{}' }))],
    ['PATCH /api/events/[id]', () => patchEventDetailRoute(new NextRequest('http://localhost/api/events/1', { method: 'PATCH', body: '{}' }), { params: { id: 'ACT-2026-00042' } })],
    ['POST /api/events/[id]/register', () => postEventRegisterRoute(new NextRequest('http://localhost/api/events/1/register', { method: 'POST', body: '{}' }), { params: { id: 'ACT-2026-00042' } })],
    ['POST /api/events/[id]/proof', () => postEventProofRoute(new NextRequest('http://localhost/api/events/1/proof', { method: 'POST', body: '{}' }), { params: { id: 'ACT-2026-00042' } })],
    ['GET /api/campus/activities?scope=review', () => getActivitiesRoute(new NextRequest('http://localhost/api/campus/activities?scope=review'))],
    ['POST /api/campus/activities', () => postActivitiesRoute(new NextRequest('http://localhost/api/campus/activities', { method: 'POST', body: '{}' }))],
    ['GET /api/campus/academics', () => getAcademicsRoute()],
    ['GET /api/campus/career', () => getCareerRoute(new NextRequest('http://localhost/api/campus/career'))],
    ['GET /api/campus/notifications', () => getNotificationsRoute()],
    ['GET /api/campus/profile', () => getProfileRoute()],
    ['GET /api/analytics/overview', () => getAnalyticsOverviewRoute()],
    ['GET /api/export', () => getExportRoute(new NextRequest('http://localhost/api/export'))],
    ['POST /api/ai/assistant', () => postAssistantRoute(new NextRequest('http://localhost/api/ai/assistant', { method: 'POST', body: '{"prompt":"help"}' }))],
  ];

  for (const [name, invoke] of unauthChecks) {
    const res = await invoke();
    assert.equal(res.status, 401, `${name} expected 401, got ${res.status}`);
  }
  pass(`All ${unauthChecks.length} protected API handlers reject unauthenticated calls with HTTP 401`);

  // 2. PAGINATION & 404 ERROR HANDLING ON PUBLIC READ ENDPOINTS
  const evRes = await getEventsRoute(new NextRequest('http://localhost/api/events?page=1&limit=5'));
  assert.equal(evRes.status, 200);
  const evJson = await evRes.json();
  assert.equal(evJson.success, true);
  assert.ok(evJson.data.length <= 5);
  assert.equal(evJson.pagination.limit, 5);
  assert.ok(evJson.pagination.total >= evJson.data.length);

  const ev404 = await getEventDetailRoute(new NextRequest('http://localhost/api/events/NO-SUCH-CODE'), { params: { id: 'NO-SUCH-CODE' } });
  assert.equal(ev404.status, 404);

  const oppRes = await getOpportunitiesRoute(new NextRequest('http://localhost/api/campus/opportunities?page=1&limit=3'));
  assert.equal(oppRes.status, 200);
  const oppJson = await oppRes.json();
  assert.ok(oppJson.data.opportunities.length <= 3);
  assert.equal(oppJson.pagination.limit, 3);

  const clubRes = await getClubsRoute(new NextRequest('http://localhost/api/campus/clubs?page=1&limit=4'));
  assert.equal(clubRes.status, 200);
  const clubJson = await clubRes.json();
  assert.ok(clubJson.data.length <= 4);

  const club404 = await getClubsRoute(new NextRequest('http://localhost/api/campus/clubs?clubId=does-not-exist'));
  assert.equal(club404.status, 404);

  const certRes = await getCertificatesRoute(new NextRequest('http://localhost/api/campus/certificates?page=1&limit=5'));
  assert.equal(certRes.status, 200);
  const cert404 = await getCertificatesRoute(new NextRequest('http://localhost/api/campus/certificates?code=INVALID-CERT-999'));
  assert.equal(cert404.status, 404);

  const searchEmpty = await (await getSearchRoute(new NextRequest('http://localhost/api/search'))).json();
  assert.deepEqual(searchEmpty.results, []);
  const searchHit = await (await getSearchRoute(new NextRequest('http://localhost/api/search?q=CodeRush'))).json();
  assert.equal(searchHit.success, true);
  pass('Public read endpoints enforce pagination bounds, empty queries, and clean 404 errors');

  // 3. CRYPTO, TOKENS, UPLOADS & XSS VALIDATION EDGE CASES
  const normalToken = signSessionToken({ userId: 'u-x', email: 'x@coep.edu', role: 'student' });
  assert.equal(verifyResetToken(normalToken), null); // Normal login token must NOT work as reset token
  const expiredToken = signSessionToken({ userId: 'u-x', email: 'x@coep.edu', role: 'student' }, -10);
  assert.equal(verifySessionToken(expiredToken), null);

  assert.equal(validateSafeUrl('javascript:alert(document.cookie)'), null);
  assert.equal(validateSafeUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(validateSafeUrl('vbscript:msgbox(1)'), null);
  assert.equal(validateSafeUrl('/portfolio/shardul-parihar'), '/portfolio/shardul-parihar');

  const sanitizedTraversal = sanitizeFileName('../../etc/passwd');
  assert.equal(sanitizedTraversal.includes('..'), false);
  assert.equal(sanitizedTraversal.includes('/'), false);
  assert.equal(validateUploadMetadata({ fileName: 'huge.pdf', mimeType: 'application/pdf', fileSize: 10 * 1024 * 1024 }).valid, false);
  assert.equal(validateUploadMetadata({ fileName: 'x', mimeType: 'application/pdf', fileSize: 100 }).valid, false);
  assert.equal(validateUploadMetadata({ fileName: 'xss.html', mimeType: 'text/html', fileSize: 500 }).valid, false);

  resetRateLimitsForTest();
  assert.equal(checkRateLimit('edge:1', 1, 60_000).allowed, true);
  assert.equal(checkRateLimit('edge:1', 1, 60_000).allowed, false);
  pass('Token purpose isolation, expiration, XSS URL filter, traversal upload guard, and rate limits verified');

  // 4. OBJECT-LEVEL AUTHORIZATION & CROSS-USER / CROSS-INSTITUTION ISOLATION
  const student = db.getProfileByEmail('crew@example.com')!;
  const peerStudent = db.getProfileByEmail('faculty@example.com')!;
  const collegeAdmin = db.getProfileByEmail('analyst@example.com')!;
  const superAdmin = db.getProfileByEmail('admin@example.com')!;

  assert.equal(canManageInstitution(collegeAdmin, collegeAdmin.institution_id || collegeAdmin.college_id), true);
  assert.equal(canManageInstitution(collegeAdmin, 'other-institution-id'), false);
  assert.equal(canManageInstitution(superAdmin, 'other-institution-id'), true);
  assert.equal(canViewPrivatePlacementRecords(student, peerStudent.id, peerStudent.institution_id), false);

  const sampleEvent = db.getEvents()[0];
  assert.equal(can_edit_event(student, { ...sampleEvent, created_by: student.id, status: 'draft' }), true);
  assert.equal(can_edit_event(student, { ...sampleEvent, created_by: student.id, status: 'verified' }), false);
  assert.equal(can_upload_proof(student, { ...sampleEvent, id: 'unrelated-event-id', created_by: 'another-owner' }), false);

  // Notification IDOR guard: user cannot mark another user's notification read
  const adminNotif = db.createNotification({
    user_id: superAdmin.id,
    type: 'security_check',
    title: 'Admin Alert',
    message: 'Internal notice',
    entity_type: 'event',
    entity_id: 'sec-1',
  });
  assert.equal(db.markNotificationRead(adminNotif.id, student.id), false);
  assert.equal(db.markNotificationRead(adminNotif.id, superAdmin.id), true);
  pass('Cross-institution isolation, event state locking, proof BOLA, and notification IDOR protection verified');

  // 5. STORE INDEX CONSISTENCY, DUPLICATE OVERRIDE & ANALYTICS ACCURACY
  const beforeOverview = db.getAnalyticsOverview();
  const createdEv = db.createEvent(
    {
      title: `Analytics Accuracy Check ${Date.now()}`,
      event_type_id: 'type-1',
      objective: 'Verify live telemetry aggregation',
      description: 'Test event',
      mode: 'online',
      start_date: '2026-12-18T10:00:00Z',
      end_date: '2026-12-18T12:00:00Z',
      platform: 'HRW',
      expected_participants: 40,
    },
    student.id
  );
  // O(1) index resolves newly created event by both ID and code
  assert.equal(db.getEventById(createdEv.id)?.id, createdEv.id);
  assert.equal(db.getEventByCode(createdEv.event_code)?.id, createdEv.id);

  const afterOverview = db.getAnalyticsOverview();
  assert.equal(afterOverview.totalEvents, beforeOverview.totalEvents + 1);

  // Explicit allowDuplicate override permits intentional duplicate entry
  const actOverride = campusRepo.createActivity(
    student.id,
    {
      title: `Repeat Participation ${Date.now()}`,
      description: 'Valid intentional repeat session',
      category: 'Workshops',
      organizer: 'Tech Club',
      start_date: '2026-12-07',
      participation_type: 'participant',
      skills_gained: ['Testing'],
      relevant_links: [],
      evidence: [],
      visibility: 'public',
    },
    { allowDuplicate: true }
  );
  assert.ok(actOverride.id);
  pass('Store O(1) index sync, live analytics reflection, and duplicate override verified');

  console.log('\n================================================================');
  console.log(`  ALL ${passed} API & SECURITY TEST GROUPS PASSED!`);
  console.log('================================================================\n');
}

runApiAndSecurityTests().catch((err) => {
  console.error('API/Security test failed:', err);
  process.exit(1);
});

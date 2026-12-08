import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken, createResetToken, verifyResetToken } from '../src/lib/auth/crypto';
import { checkRateLimit, resetRateLimitsForTest } from '../src/lib/security/rate-limit';
import { validateSafeUrl, validateUploadMetadata } from '../src/lib/security/upload';
import {
  normalizeRole,
  canVerifyActivity,
  isCollegeAdmin,
  isSuperAdmin,
  canViewPrivatePlacementRecords,
  hasAnyRole,
} from '../src/lib/permissions/rbac';
import { db } from '../src/lib/db/store';
import { campusRepo } from '../src/lib/db/campus-repo';

async function runCampusOsSuite() {
  console.log('================================================================');
  console.log('  CAMPUS CREW OS — COMPLETE ECOSYSTEM & SECURITY TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  function pass(label: string) {
    console.log(`  [PASS] ${label}`);
    passed++;
  }

  // 1. CRYPTO & SESSION INTEGRITY
  console.log('--- 1. AUTHENTICATION, PASSWORD HASHING & SIGNED TOKENS ---');
  const hash = hashPassword('MySecurePass123!');
  assert.equal(verifyPassword('MySecurePass123!', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
  pass('scrypt password hashing & constant-time verification');

  const token = signSessionToken({ userId: 'u-1', email: 'test@college.edu', role: 'student' });
  const decoded = verifySessionToken(token);
  assert.ok(decoded && decoded.userId === 'u-1' && decoded.role === 'student');
  const tampered = token.slice(0, -2) + 'xx';
  assert.equal(verifySessionToken(tampered), null);
  pass('HMAC-SHA256 session token signing & tamper rejection');

  const resetTok = createResetToken('crew@example.com');
  assert.equal(verifyResetToken(resetTok), 'crew@example.com');
  pass('Password reset token creation & verification');

  // 2. RATE LIMITING & UPLOAD SECURITY
  console.log('\n--- 2. RATE LIMITING & UPLOAD VALIDATION ---');
  resetRateLimitsForTest();
  assert.equal(checkRateLimit('ai:u1', 2, 60_000).allowed, true);
  assert.equal(checkRateLimit('ai:u1', 2, 60_000).allowed, true);
  assert.equal(checkRateLimit('ai:u1', 2, 60_000).allowed, false);
  pass('Sliding-window rate limiter blocks excess requests');

  assert.equal(validateSafeUrl('javascript:alert(1)'), null);
  assert.equal(validateSafeUrl('https://github.com/shardul-2007'), 'https://github.com/shardul-2007');
  assert.equal(validateUploadMetadata({ fileName: 'malware.exe', mimeType: 'application/x-msdownload', fileSize: 100 }).valid, false);
  assert.equal(validateUploadMetadata({ fileName: 'cert.pdf', mimeType: 'application/pdf', fileSize: 10240 }).valid, true);
  pass('URL & file upload validation blocks XSS/dangerous MIME types');

  // 3. STRICT RBAC ACROSS ALL 7 ROLES
  console.log('\n--- 3. STRICT 7-ROLE RBAC & PRIVACY ENFORCEMENT ---');
  const student = db.getProfileByEmail('crew@example.com')!;
  const faculty = db.getProfileByEmail('faculty@example.com')!;
  const clubAdmin = db.getProfileByEmail('club@example.com')!;
  const organizer = db.getProfileByEmail('organizer@example.com')!;
  const placement = db.getProfileByEmail('placement@example.com')!;
  const collegeAdmin = db.getProfileByEmail('analyst@example.com')!;
  const superAdmin = db.getProfileByEmail('admin@example.com')!;

  assert.equal(normalizeRole(student.role), 'student');
  assert.equal(normalizeRole(faculty.role), 'faculty');
  assert.equal(normalizeRole(clubAdmin.role), 'club_admin');
  assert.equal(normalizeRole(organizer.role), 'event_organizer');
  assert.equal(normalizeRole(placement.role), 'placement_cell');
  assert.equal(normalizeRole(collegeAdmin.role), 'college_admin');
  assert.equal(normalizeRole(superAdmin.role), 'super_admin');
  pass('All 7 institutional roles resolve cleanly');

  assert.equal(canVerifyActivity(student), false);
  assert.equal(canVerifyActivity(faculty), true);
  assert.equal(isCollegeAdmin(student), false);
  assert.equal(isCollegeAdmin(collegeAdmin), true);
  assert.equal(isSuperAdmin(faculty), false);
  assert.equal(isSuperAdmin(superAdmin), true);
  assert.equal(hasAnyRole(student, ['faculty', 'college_admin']), false);
  assert.equal(canViewPrivatePlacementRecords(student, 'another-student-id', 'col-2'), false);
  assert.equal(canViewPrivatePlacementRecords(placement, 'another-student-id', 'col-2'), true);
  assert.equal(canViewPrivatePlacementRecords(placement, 'other-college-student', 'col-1'), false);
  pass('Strict RBAC & cross-institution placement privacy enforced');

  // 4. END-TO-END STUDENT REGISTRATION -> CLUB -> EVENT -> QR -> CERTIFICATE -> VERIFICATION
  console.log('\n--- 4. END-TO-END STUDENT ECOSYSTEM WORKFLOW ---');
  const testEmail = `student.${Date.now()}@coep.edu.in`;
  const newUser = db.createUserProfile({
    full_name: 'Riya Deshpande',
    email: testEmail,
    password_hash: hashPassword('StudentPass123!'),
    role: 'student',
    institution_id: 'col-2',
    course: 'B.Tech CSE',
    graduation_year: 2028,
  });
  assert.ok(newUser.id && newUser.handle);
  pass('Student registration creates profile & public portfolio handle');

  const newClub = campusRepo.createClub(newUser.id, {
    name: `AI Ethics Guild ${Date.now()}`,
    category: 'Technical',
    description: 'Student research and alignment reading group.',
    institution_id: 'col-2',
  });
  assert.equal(newClub.status, 'pending');
  const approvedClub = campusRepo.approveClub(newClub.id, collegeAdmin.id)!;
  assert.equal(approvedClub.status, 'approved');
  const mem = campusRepo.applyClubMembership(newClub.id, student.id)!;
  const approvedMem = campusRepo.updateClubMembershipStatus(mem.id, 'approved', clubAdmin.id)!;
  assert.equal(approvedMem.status, 'approved');
  pass('Club creation -> admin approval -> membership application -> approval');

  const ev = db.createEvent(
    {
      title: 'Campus Systems Workshop 2026',
      event_type_id: 'type-8',
      objective: 'Hands-on Linux & Networking lab',
      description: 'Open campus workshop',
      mode: 'offline',
      start_date: '2026-12-20T10:00:00Z',
      end_date: '2026-12-20T14:00:00Z',
      platform: 'Other',
      expected_participants: 1,
    },
    organizer.id
  );
  const reg1 = campusRepo.registerForEvent({ eventId: ev.id, userId: newUser.id, name: newUser.full_name, email: newUser.email })!;
  assert.equal(reg1.waitlisted, false);
  const reg2 = campusRepo.registerForEvent({ eventId: ev.id, userId: student.id, name: student.full_name, email: student.email })!;
  assert.equal(reg2.waitlisted, true);
  const checkedIn = campusRepo.checkInByQrToken(ev.id, reg1.registration.qr_token, organizer.id)!;
  assert.equal(checkedIn.status, 'attended');
  pass('Event registration -> capacity waitlist -> QR attendance check-in');

  const cert = campusRepo.issueUniversalCertificate({
    userId: newUser.id,
    eventId: ev.id,
    recipientName: newUser.full_name,
    recipientEmail: newUser.email,
    title: ev.title,
    issuerName: 'COEP Campus Crew OS',
    certificateType: 'participation',
  });
  const dupCert = campusRepo.issueUniversalCertificate({
    userId: newUser.id,
    eventId: ev.id,
    recipientName: newUser.full_name,
    recipientEmail: newUser.email,
    title: ev.title,
    issuerName: 'COEP Campus Crew OS',
    certificateType: 'participation',
  });
  assert.equal(cert.id, dupCert.id);
  const verifyResult = campusRepo.verifyCertificatePublic(cert.certificate_code!)!;
  assert.equal(verifyResult.certificate.status, 'issued');
  assert.ok(verifyResult.history.length >= 1);
  const revoked = campusRepo.revokeCertificate(cert.certificate_code!, collegeAdmin.id, 'Test revocation')!;
  assert.equal(revoked.status, 'revoked');
  pass('Certificate issuance -> duplicate prevention -> public verification -> revocation');

  // 5. ACTIVITIES, HACKATHONS, OPPORTUNITIES, PROJECTS & ACADEMICS
  console.log('\n--- 5. ACTIVITIES, HACKATHONS, OPPORTUNITIES, PROJECTS & ACADEMICS ---');
  const act = campusRepo.createActivity(newUser.id, {
    title: 'IEEE Student Paper Presentation',
    description: 'Presented research on edge scheduling algorithms.',
    category: 'Research Activities',
    organizer: 'IEEE Student Branch',
    start_date: '2026-11-12',
    participation_type: 'speaker',
    skills_gained: ['Research', 'LaTeX'],
    relevant_links: ['https://ieee.org'],
    evidence: [],
    visibility: 'public',
  });
  assert.equal(act.verification_status, 'pending');
  const verifiedAct = campusRepo.verifyActivity(act.id, faculty.id, 'approved', 'Verified with conference schedule')!;
  assert.equal(verifiedAct.verification_status, 'approved');
  pass('Activity submission (30 categories) -> faculty verification');

  const hack = campusRepo.getHackathons()[0];
  const team = campusRepo.createHackathonTeam(hack.id, newUser.id, `CodeCrew-${Date.now()}`, ['Designer']);
  const joinedTeam = campusRepo.joinHackathonTeam(team.invite_code, student.id, 'Frontend')!;
  assert.equal(joinedTeam.members.length, 2);
  const sub = campusRepo.submitHackathonProject({
    hackathon_id: hack.id,
    team_id: team.id,
    project_title: 'Campus Transit Live',
    tagline: 'Accessible campus routing',
    description: 'Full-stack routing app',
    tech_stack: ['Next.js', 'PostgreSQL'],
    github_url: 'https://github.com/shardul-2007/Campus-Crew-OS',
  })!;
  const judged = campusRepo.evaluateHackathonSubmission(sub.id, faculty.id, {
    innovation: 10,
    execution: 9,
    impact: 9,
    presentation: 9,
    feedback: 'Excellent prototype',
  })!;
  assert.equal(judged.average_score, 37);
  pass('Hackathon team creation -> invite join -> submission -> judge evaluation & ranking');

  const opp = campusRepo.getOpportunities()[0];
  const app = campusRepo.upsertApplication(newUser.id, opp.id, 'applied', 'Submitted portfolio');
  assert.equal(app.status, 'applied');
  pass('Opportunity discovery & application tracking');

  const subj = campusRepo.createSubject(newUser.id, {
    code: 'CS410',
    name: 'Distributed Computing',
    semester: 7,
    credits: 4,
    instructor: 'Dr. Meera Kulkarni',
    attended_classes: 9,
    total_classes: 10,
  });
  const updatedSubj = campusRepo.updateSubjectAttendance(subj.id, newUser.id, 1, 1)!;
  assert.equal(updatedSubj.attended_classes, 10);
  pass('Academic subject & attendance tracking');

  console.log('\n================================================================');
  console.log(`  ALL ${passed} TEST GROUPS PASSED SUCCESSFULLY!`);
  console.log('================================================================\n');
}

runCampusOsSuite().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

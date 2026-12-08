import assert from 'node:assert/strict';
import {
  rankOpportunitiesForStudent,
  detectDuplicateActivity,
  prioritizeStudentTasks,
  synthesizeAchievementSummary,
  detectLowParticipationEvents,
} from '../src/lib/intelligence/engine';
import { campusRepo, DuplicateActivityError } from '../src/lib/db/campus-repo';
import { db } from '../src/lib/db/store';
import { hashPassword } from '../src/lib/auth/crypto';

async function runIntelligenceAndDataFlowTests() {
  console.log('================================================================');
  console.log('  CAMPUS CREW OS — INTELLIGENCE & DATA-FLOW UNIT TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  function pass(label: string) {
    console.log(`  [PASS] ${label}`);
    passed++;
  }

  const fixedNow = new Date('2026-12-08T12:00:00Z');

  // 1. Opportunity Matching & CGPA/Deadline Eligibility
  const opportunities = [
    {
      id: 'opp-match',
      title: 'Full-Stack React & TypeScript Intern',
      organization: 'Acme Systems',
      category: 'Internship' as const,
      description: 'Build TypeScript web dashboards',
      eligibility: 'CGPA >= 7.5 for 2027 batch',
      required_skills: ['TypeScript', 'React', 'SQL'],
      location: 'Remote',
      work_mode: 'remote' as const,
      deadline: '2026-12-13', // 5 days away -> urgency boost
      official_url: 'https://example.com/1',
      verification_status: 'verified' as const,
      source: 'Placement Cell',
      is_sample_data: true,
      posted_at: '2026-12-01',
    },
    {
      id: 'opp-ineligible',
      title: 'Senior Quantitative Researcher',
      organization: 'Quant Fund',
      category: 'Full-Time Job' as const,
      description: 'Stochastic calculus and C++',
      eligibility: 'Minimum CGPA 9.2 required',
      required_skills: ['C++', 'Stochastic Calculus'],
      location: 'Mumbai',
      work_mode: 'onsite' as const,
      deadline: '2026-11-01', // expired
      official_url: 'https://example.com/2',
      verification_status: 'verified' as const,
      source: 'External',
      is_sample_data: true,
      posted_at: '2026-10-01',
    },
  ];

  const studentProfile = {
    user_id: 'stu-test',
    handle: 'stu-test',
    academic_year: '3rd Year',
    semester: 5,
    graduation_year: 2027,
    cgpa: 8.4,
    skills: ['TypeScript', 'React'],
    interests: ['Full-Stack', 'Web'],
    is_public: true,
    show_email: false,
    show_cgpa: false,
    updated_at: '2026-12-01',
  };

  const verifiedActivities = [
    {
      id: 'a-1',
      user_id: 'stu-test',
      title: 'PostgreSQL Workshop',
      description: 'SQL schema design',
      category: 'Workshops' as const,
      organizer: 'ACM',
      start_date: '2026-11-10',
      participation_type: 'participant' as const,
      skills_gained: ['SQL'],
      relevant_links: [],
      evidence: [],
      visibility: 'public' as const,
      verification_status: 'approved' as const,
      created_at: '2026-11-10',
      updated_at: '2026-11-10',
    },
  ];

  const scores = rankOpportunitiesForStudent(opportunities, studentProfile, verifiedActivities, [], fixedNow);
  assert.equal(scores['opp-match'].eligibilityStatus, 'eligible');
  assert.equal(scores['opp-match'].matchedSkills.length, 3); // TypeScript, React + SQL from verified activity!
  assert.ok(scores['opp-match'].matchScore >= 75);
  assert.equal(scores['opp-ineligible'].eligibilityStatus, 'ineligible');
  assert.ok(scores['opp-ineligible'].matchScore < scores['opp-match'].matchScore);
  pass('Opportunity ranking matches verified activity skills, CGPA eligibility, and deadline urgency');

  // 2. Duplicate Activity Submission Detector
  const dupExact = detectDuplicateActivity(verifiedActivities, {
    title: 'PostgreSQL Workshop',
    category: 'Workshops',
    organizer: 'ACM',
    start_date: '2026-11-10',
  });
  assert.equal(dupExact.isDuplicate, true);
  assert.equal(dupExact.similarity, 1);

  const dupFuzzy = detectDuplicateActivity(verifiedActivities, {
    title: 'Workshop on PostgreSQL',
    category: 'Workshops',
    organizer: 'ACM Chapter',
    start_date: '2026-11-12',
  });
  assert.equal(dupFuzzy.isDuplicate, true);

  const nonDup = detectDuplicateActivity(verifiedActivities, {
    title: 'National Cyber Security CTF',
    category: 'Hackathon',
    organizer: 'CERT',
    start_date: '2026-11-25',
  });
  assert.equal(nonDup.isDuplicate, false);
  pass('Duplicate activity detector catches exact & fuzzy duplicates within window');

  // 3. Task Prioritizer & 75% Attendance Deficit Calculator
  const tasks = prioritizeStudentTasks({
    subjects: [
      {
        id: 'sub-low',
        user_id: 'stu-test',
        code: 'CS301',
        name: 'Operating Systems',
        semester: 5,
        credits: 4,
        instructor: 'Prof. Rao',
        attended_classes: 13,
        total_classes: 20, // 65% -> needs ceil((15 - 13) / 0.25) = 8 consecutive classes
        verified_by_faculty: true,
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        user_id: 'stu-test',
        subject_id: 'sub-low',
        subject_code: 'CS301',
        title: 'Scheduler Lab',
        due_date: '2026-12-09',
        status: 'pending',
      },
    ],
    opportunities,
    applications: [
      { id: 'app-1', opportunity_id: 'opp-match', user_id: 'stu-test', status: 'bookmarked', updated_at: '2026-12-02' },
    ],
    projects: [],
    now: fixedNow,
  });
  assert.ok(tasks.length === 3);
  assert.equal(tasks[0].category, 'attendance_risk');
  assert.ok(tasks[0].subtitle.includes('8 class(es)'));
  pass('Task prioritizer ranks attendance deficit (<75%), urgent assignments, and closing bookmarks');

  // 4. Achievement Summary from Strictly Verified Records Only
  const mockUser = db.getProfileByEmail('crew@example.com')!;
  const summary = synthesizeAchievementSummary({
    profile: mockUser,
    studentProfile,
    activities: [
      ...verifiedActivities,
      {
        ...verifiedActivities[0],
        id: 'a-pending',
        title: 'Unverified Claim',
        verification_status: 'pending',
      },
    ],
    certificates: [],
    projects: [],
    memberships: [],
    clubs: [],
  });
  assert.equal(summary.verifiedActivitiesCount, 1);
  assert.ok(summary.highlights[0].includes('1 campus activity'));
  pass('Achievement summary excludes unverified claims and computes deterministic readiness');

  // 5. Low-Participation Event Detection
  const baseEv = db.getEvents()[0];
  const lowInsights = detectLowParticipationEvents(
    [
      {
        ...baseEv,
        id: 'ev-low-reg',
        event_code: 'TEST-LOW-1',
        title: 'Low Signups Workshop',
        status: 'scheduled',
        expected_participants: 100,
        actual_registrations: 15,
        actual_participants: 0,
        start_date: '2026-12-10T10:00:00Z',
      },
      {
        ...baseEv,
        id: 'ev-dropoff',
        event_code: 'TEST-DROP-2',
        title: 'High Dropoff Seminar',
        status: 'completed',
        expected_participants: 100,
        actual_registrations: 80,
        actual_participants: 20, // 25% attendance rate
        start_date: '2026-12-01T10:00:00Z',
      },
    ],
    fixedNow
  );
  assert.equal(lowInsights.length, 2);
  assert.equal(lowInsights[0].severity, 'high');
  pass('Low-participation & high-dropoff event detector identifies at-risk events');

  // 6. Cross-Module Flow: Duplicate Activity Block + QR Check-In Syncs Verified Activity + Live Analytics Update
  const stu = db.createUserProfile({
    full_name: 'Karan Mehta',
    email: `karan.${Date.now()}@coep.edu.in`,
    password_hash: hashPassword('KaranPass123!'),
    role: 'student',
    institution_id: 'col-2',
  });
  campusRepo.createActivity(stu.id, {
    title: 'Cloud Architecture Bootcamp',
    description: 'Two-day hands-on cloud lab',
    category: 'Workshops',
    organizer: 'Cloud Club',
    start_date: '2026-12-05',
    participation_type: 'participant',
    skills_gained: ['Docker'],
    relevant_links: [],
    evidence: [],
    visibility: 'public',
  });
  assert.throws(() => {
    campusRepo.createActivity(stu.id, {
      title: 'Bootcamp on Cloud Architecture',
      description: 'Duplicate entry test',
      category: 'Workshops',
      organizer: 'Cloud Club',
      start_date: '2026-12-06',
      participation_type: 'participant',
      skills_gained: ['Docker'],
      relevant_links: [],
      evidence: [],
      visibility: 'public',
    });
  }, DuplicateActivityError);

  const org = db.getProfileByEmail('organizer@example.com')!;
  const syncEv = db.createEvent(
    {
      title: `Sync Flow Test Event ${Date.now()}`,
      event_type_id: 'type-8',
      objective: 'Verify QR check-in portfolio sync',
      description: 'End-to-end attendance sync verification event',
      mode: 'offline',
      start_date: '2026-12-22T10:00:00Z',
      end_date: '2026-12-22T12:00:00Z',
      platform: 'Other',
      expected_participants: 50,
    },
    org.id
  );
  const reg = campusRepo.registerForEvent({
    eventId: syncEv.id,
    userId: stu.id,
    name: stu.full_name,
    email: stu.email,
  })!;
  campusRepo.checkInByQrToken(syncEv.id, reg.registration.qr_token, org.id);
  const syncedActivities = campusRepo.getActivities({ userId: stu.id, verificationStatus: 'approved' });
  assert.ok(syncedActivities.some((a) => a.title === syncEv.title));
  const monthlyStats = db.getMonthlyPerformance();
  assert.ok(monthlyStats.length >= 1);
  pass('QR check-in auto-syncs verified activity to student portfolio and blocks duplicate submissions');

  console.log('\n================================================================');
  console.log(`  ALL ${passed} INTELLIGENCE & DATA-FLOW SUITES PASSED!`);
  console.log('================================================================\n');
}

runIntelligenceAndDataFlowTests().catch((err) => {
  console.error('Intelligence test failed:', err);
  process.exit(1);
});

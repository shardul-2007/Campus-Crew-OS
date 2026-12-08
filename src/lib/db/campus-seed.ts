import {
  Institution,
  Department,
  StudentAcademicProfile,
  StudentActivity,
  CampusClub,
  ClubMembership,
  ClubAnnouncement,
  ClubDiscussion,
  Opportunity,
  OpportunityApplication,
  Hackathon,
  HackathonTeam,
  HackathonSubmission,
  CampusProject,
  AcademicSubject,
  AcademicAssignment,
  TimetableSlot,
  AcademicResource,
  PlacementDrive,
  CampusEventRegistration,
  CertificateVerificationLog,
  NotificationPreference,
} from '@/types/campus';
import { INITIAL_COLLEGES } from './mock-data';
import { Profile } from '@/types/database';
import { hashPassword } from '@/lib/auth/crypto';

export function buildInitialInstitutions(): Institution[] {
  return INITIAL_COLLEGES.map((col, idx) => ({
    id: col.id,
    name: col.name,
    slug: col.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    code: `INST-${String(idx + 1).padStart(3, '0')}`,
    city: col.city,
    state: col.state,
    country: col.country,
    website: col.website,
    is_active: col.is_active,
    is_verified: true,
    created_at: col.created_at,
  }));
}

export function buildInitialDepartments(institutions: Institution[]): Department[] {
  const depts: Department[] = [];
  const templates = [
    { name: 'Computer Engineering & IT', code: 'CSE', hod: 'Dr. R. Kulkarni' },
    { name: 'Artificial Intelligence & Data Science', code: 'AIDS', hod: 'Dr. S. Deshmukh' },
    { name: 'Electronics & Telecommunication', code: 'ENTC', hod: 'Dr. A. Menon' },
    { name: 'Mechanical & Robotics', code: 'MECH', hod: 'Dr. V. Joshi' },
  ];
  institutions.slice(0, 6).forEach((inst) => {
    templates.forEach((t) => {
      depts.push({
        id: `dept-${inst.id}-${t.code.toLowerCase()}`,
        institution_id: inst.id,
        name: t.name,
        code: t.code,
        hod_name: t.hod,
        created_at: '2026-01-01T00:00:00Z',
      });
    });
  });
  return depts;
}

export function buildAdditionalRoleProfiles(): Profile[] {
  const defaultDemoPassHash = hashPassword('DemoPass123!');
  return [
    {
      id: 'user-faculty-1',
      crew_code: 'FAC-0001',
      handle: 'dr-meera-kulkarni',
      full_name: 'Dr. Meera Kulkarni',
      email: 'faculty@example.com',
      password_hash: defaultDemoPassHash,
      college_id: 'col-2',
      college_name: 'College of Engineering, Pune (COEP)',
      institution_id: 'col-2',
      institution_name: 'College of Engineering, Pune (COEP)',
      department_id: 'dept-col-2-cse',
      department_name: 'Computer Engineering & IT',
      course: 'Associate Professor, CSE',
      city: 'Pune',
      state: 'Maharashtra',
      bio: 'Faculty mentor overseeing undergraduate research, capstone projects, and activity verification.',
      role: 'faculty',
      is_active: true,
      email_verified: true,
      created_at: '2026-01-05T00:00:00Z',
      updated_at: '2026-11-01T00:00:00Z',
    },
    {
      id: 'user-club-1',
      crew_code: 'CLUB-0001',
      handle: 'rohan-kapoor',
      full_name: 'Rohan Kapoor',
      email: 'club@example.com',
      password_hash: defaultDemoPassHash,
      college_id: 'col-2',
      college_name: 'College of Engineering, Pune (COEP)',
      institution_id: 'col-2',
      institution_name: 'College of Engineering, Pune (COEP)',
      department_id: 'dept-col-2-cse',
      department_name: 'Computer Engineering & IT',
      course: 'B.Tech Computer Engineering',
      graduation_year: 2027,
      city: 'Pune',
      state: 'Maharashtra',
      bio: 'President of COEP Software & Open Source Guild. Coordinating peer study circles, hacknights, and club events.',
      role: 'club_admin',
      is_active: true,
      email_verified: true,
      created_at: '2026-01-12T00:00:00Z',
      updated_at: '2026-11-01T00:00:00Z',
    },
    {
      id: 'user-org-1',
      crew_code: 'ORG-0001',
      handle: 'tanya-verma',
      full_name: 'Tanya Verma',
      email: 'organizer@example.com',
      password_hash: defaultDemoPassHash,
      college_id: 'col-1',
      college_name: 'Indian Institute of Technology, Bombay',
      institution_id: 'col-1',
      institution_name: 'Indian Institute of Technology, Bombay',
      department_id: 'dept-col-1-cse',
      department_name: 'Computer Engineering & IT',
      course: 'M.Tech Systems',
      graduation_year: 2027,
      city: 'Mumbai',
      state: 'Maharashtra',
      bio: 'Lead Tech Fest & Inter-College Hackathon Coordinator managing registrations, check-ins, and judging.',
      role: 'event_organizer',
      is_active: true,
      email_verified: true,
      created_at: '2026-01-14T00:00:00Z',
      updated_at: '2026-11-01T00:00:00Z',
    },
    {
      id: 'user-place-1',
      crew_code: 'PLC-0001',
      handle: 'vikram-desai',
      full_name: 'Vikram Desai',
      email: 'placement@example.com',
      password_hash: defaultDemoPassHash,
      college_id: 'col-2',
      college_name: 'College of Engineering, Pune (COEP)',
      institution_id: 'col-2',
      institution_name: 'College of Engineering, Pune (COEP)',
      course: 'Training & Placement Officer',
      city: 'Pune',
      state: 'Maharashtra',
      bio: 'Placement Cell Officer managing campus recruitment drives, eligibility verification, and internship tracking.',
      role: 'placement_cell',
      is_active: true,
      email_verified: true,
      created_at: '2026-01-03T00:00:00Z',
      updated_at: '2026-11-01T00:00:00Z',
    },
  ];
}

export function buildInitialStudentProfiles(): StudentAcademicProfile[] {
  return [
    {
      user_id: 'user-crew-1',
      handle: 'shardul-parihar',
      enrollment_no: '112403042',
      department_id: 'dept-col-2-cse',
      department_name: 'Computer Engineering & IT',
      academic_year: '3rd Year',
      semester: 5,
      graduation_year: 2027,
      cgpa: 8.94,
      headline: 'Full-Stack Engineer & Campus Tech Lead | Building AI Systems & Developer Tools',
      bio: 'Computer Engineering undergraduate building distributed web applications, AI tools, and open-source campus software.',
      skills: ['TypeScript', 'Next.js', 'React', 'PostgreSQL', 'Python', 'Node.js', 'Tailwind CSS', 'Docker'],
      interests: ['Full-Stack Architecture', 'AI Agents', 'Open Source', 'Hackathons', 'Systems Engineering'],
      github_url: 'https://github.com/shardul-2007',
      linkedin_url: 'https://www.linkedin.com/in/shardul-parihar/',
      portfolio_url: 'https://shardul-2007.github.io/my-portfolio/',
      resume_url: '',
      is_public: true,
      show_email: false,
      show_cgpa: false,
      updated_at: '2026-11-15T10:00:00Z',
    },
    {
      user_id: 'user-crew-2',
      handle: 'aarav-gupta',
      enrollment_no: '112403018',
      department_id: 'dept-col-1-cse',
      department_name: 'Computer Engineering & IT',
      academic_year: '3rd Year',
      semester: 5,
      graduation_year: 2027,
      cgpa: 8.65,
      headline: 'Backend & Cloud Systems Enthusiast',
      bio: 'Focused on backend microservices, Rust, and competitive programming.',
      skills: ['Go', 'Rust', 'PostgreSQL', 'Kubernetes', 'TypeScript'],
      interests: ['Distributed Systems', 'Competitive Programming', 'Cloud Native'],
      github_url: 'https://github.com/aarav-gupta',
      is_public: true,
      show_email: false,
      show_cgpa: false,
      updated_at: '2026-11-10T10:00:00Z',
    },
  ];
}

export function buildInitialActivities(): StudentActivity[] {
  return [
    {
      id: 'act-1',
      user_id: 'user-crew-1',
      user_name: 'Shardul Parihar',
      institution_id: 'col-2',
      title: 'Smart Campus Energy Optimizer — National Hackathon Finalist',
      description: 'Built an IoT + Next.js energy telemetry dashboard across 48 hours with a 4-member student team.',
      category: 'Hackathons',
      organizer: 'COEP MindSpark Innovation Cell',
      start_date: '2026-09-12',
      end_date: '2026-09-14',
      participation_type: 'winner',
      position: '2nd Runner-Up (Top 3 of 120 Teams)',
      skills_gained: ['Next.js', 'PostgreSQL', 'IoT MQTT', 'Team Leadership'],
      relevant_links: ['https://github.com/shardul-2007'],
      evidence: [
        {
          id: 'evd-1',
          file_name: 'mindspark-finalist-cert.pdf',
          file_url: '/certificates',
          file_type: 'application/pdf',
          uploaded_at: '2026-09-16T10:00:00Z',
        },
      ],
      visibility: 'public',
      verification_status: 'approved',
      verified_by_id: 'user-faculty-1',
      verified_by_name: 'Dr. Meera Kulkarni',
      verification_notes: 'Verified against event organizer roster and project demo.',
      verified_at: '2026-09-18T09:00:00Z',
      created_at: '2026-09-16T10:00:00Z',
      updated_at: '2026-09-18T09:00:00Z',
    },
    {
      id: 'act-2',
      user_id: 'user-crew-1',
      user_name: 'Shardul Parihar',
      institution_id: 'col-2',
      title: 'Open-Source Accessibility Audit & PRs for UI Library',
      description: 'Contributed 6 merged pull requests improving keyboard navigation and WCAG AA contrast compliance.',
      category: 'Open-Source Contributions',
      organizer: 'Campus Open Source Collective',
      start_date: '2026-08-01',
      end_date: '2026-10-10',
      participation_type: 'contributor',
      position: 'Top 10 Contributor',
      skills_gained: ['TypeScript', 'ARIA Accessibility', 'Unit Testing'],
      relevant_links: ['https://github.com/shardul-2007'],
      evidence: [],
      visibility: 'public',
      verification_status: 'approved',
      verified_by_id: 'user-faculty-1',
      verified_by_name: 'Dr. Meera Kulkarni',
      verified_at: '2026-10-12T11:30:00Z',
      created_at: '2026-10-10T15:00:00Z',
      updated_at: '2026-10-12T11:30:00Z',
    },
    {
      id: 'act-3',
      user_id: 'user-crew-1',
      user_name: 'Shardul Parihar',
      institution_id: 'col-2',
      title: 'Rural Digital Literacy Weekend Workshop',
      description: 'Volunteered 24 hours teaching foundational spreadsheet and web safety skills to high-school students.',
      category: 'Social Impact Initiatives',
      organizer: 'COEP NSS Chapter',
      start_date: '2026-11-02',
      end_date: '2026-11-03',
      participation_type: 'volunteer',
      position: 'Student Mentor',
      skills_gained: ['Public Speaking', 'Mentorship', 'Community Outreach'],
      relevant_links: [],
      evidence: [],
      visibility: 'public',
      verification_status: 'pending',
      created_at: '2026-11-04T12:00:00Z',
      updated_at: '2026-11-04T12:00:00Z',
    },
  ];
}

export function buildInitialClubs(): CampusClub[] {
  return [
    {
      id: 'club-1',
      institution_id: 'col-2',
      institution_name: 'College of Engineering, Pune (COEP)',
      name: 'COEP Software & Open Source Guild',
      slug: 'coep-software-open-source-guild',
      category: 'Open Source',
      description: 'Student-led software engineering collective hosting weekly code reviews, open-source sprints, and system design sessions.',
      status: 'approved',
      lead_user_id: 'user-club-1',
      lead_user_name: 'Rohan Kapoor',
      faculty_advisor_id: 'user-faculty-1',
      faculty_advisor_name: 'Dr. Meera Kulkarni',
      member_count: 3,
      created_at: '2026-01-20T00:00:00Z',
    },
    {
      id: 'club-2',
      institution_id: 'col-2',
      institution_name: 'College of Engineering, Pune (COEP)',
      name: 'Bhau Entrepreneurship & Venture Cell',
      slug: 'coep-ecell',
      category: 'Entrepreneurship',
      description: 'Campus startup incubator, pitch deck clinics, founder fireside chats, and prototype funding readiness.',
      status: 'approved',
      lead_user_id: 'user-crew-1',
      lead_user_name: 'Shardul Parihar',
      faculty_advisor_id: 'user-faculty-1',
      faculty_advisor_name: 'Dr. Meera Kulkarni',
      member_count: 2,
      created_at: '2026-02-10T00:00:00Z',
    },
    {
      id: 'club-3',
      institution_id: 'col-1',
      institution_name: 'Indian Institute of Technology, Bombay',
      name: 'Systems & Competitive Coding Society',
      slug: 'iitb-systems-coding',
      category: 'Coding',
      description: 'Inter-departmental algorithms, distributed systems, and competitive programming peer group.',
      status: 'approved',
      lead_user_id: 'user-org-1',
      lead_user_name: 'Tanya Verma',
      member_count: 1,
      created_at: '2026-02-15T00:00:00Z',
    },
  ];
}

export function buildInitialClubMemberships(): ClubMembership[] {
  return [
    {
      id: 'cm-1',
      club_id: 'club-1',
      user_id: 'user-club-1',
      user_name: 'Rohan Kapoor',
      user_email: 'club@example.com',
      role: 'president',
      status: 'approved',
      joined_at: '2026-01-20T00:00:00Z',
    },
    {
      id: 'cm-2',
      club_id: 'club-1',
      user_id: 'user-crew-1',
      user_name: 'Shardul Parihar',
      user_email: 'crew@example.com',
      role: 'coordinator',
      status: 'approved',
      joined_at: '2026-02-01T00:00:00Z',
    },
    {
      id: 'cm-3',
      club_id: 'club-2',
      user_id: 'user-crew-1',
      user_name: 'Shardul Parihar',
      user_email: 'crew@example.com',
      role: 'vice_president',
      status: 'approved',
      joined_at: '2026-02-10T00:00:00Z',
    },
  ];
}

export function buildInitialClubAnnouncements(): ClubAnnouncement[] {
  return [
    {
      id: 'cann-1',
      club_id: 'club-1',
      author_id: 'user-club-1',
      author_name: 'Rohan Kapoor',
      title: 'Winter Open-Source Contribution Sprint Kickoff',
      content: 'Join us this Friday at 5:30 PM in Academic Complex Room 302 for repository onboarding and issue triage.',
      created_at: '2026-12-01T09:00:00Z',
    },
  ];
}

export function buildInitialClubDiscussions(): ClubDiscussion[] {
  return [
    {
      id: 'cdisc-1',
      club_id: 'club-1',
      author_id: 'user-crew-1',
      author_name: 'Shardul Parihar',
      title: 'Looking for UI/UX & Backend teammates for Campus Hack 2026',
      body: 'Planning to build an accessible timetable & transit assistant for multi-campus commuters. Drop your stack below!',
      replies: [
        {
          id: 'cdrep-1',
          author_id: 'user-club-1',
          author_name: 'Rohan Kapoor',
          body: 'Happy to help review the API schema and PostgreSQL indexing strategy.',
          created_at: '2026-12-02T14:15:00Z',
        },
      ],
      created_at: '2026-12-02T11:00:00Z',
    },
  ];
}

export function buildInitialOpportunities(): Opportunity[] {
  return [
    {
      id: 'opp-1',
      title: 'Software Engineering Intern — Web Platform (Sample Listing)',
      organization: 'Acme Cloud Systems (Sample)',
      category: 'Internship',
      description: 'Sample opportunity entry demonstrating internship tracking, eligibility filtering, and application status management.',
      eligibility: 'B.Tech / B.E. 3rd or Final Year (CS / IT / Related)',
      required_skills: ['TypeScript', 'React', 'SQL', 'REST APIs'],
      location: 'Pune / Bengaluru',
      work_mode: 'hybrid',
      compensation: 'Sample Stipend Listed by Placement Cell',
      deadline: '2027-01-20',
      official_url: 'https://example.org/careers/swe-intern-sample',
      verification_status: 'verified',
      source: 'Sample Campus Placement Feed',
      institution_id: 'col-2',
      posted_by_id: 'user-place-1',
      is_sample_data: true,
      posted_at: '2026-12-01T08:00:00Z',
    },
    {
      id: 'opp-2',
      title: 'Undergraduate Research Fellowship — Applied AI Systems (Sample)',
      organization: 'National Academic Research Lab (Sample)',
      category: 'Fellowship',
      description: 'Sample summer research fellowship listing for undergraduate students working on machine learning & systems.',
      eligibility: '2nd & 3rd Year Undergraduates with documented project portfolio',
      required_skills: ['Python', 'PyTorch', 'Technical Writing'],
      location: 'Hyderabad',
      work_mode: 'onsite',
      compensation: 'Sample Fellowship Grant',
      deadline: '2027-02-15',
      official_url: 'https://example.org/fellowships/ai-sample',
      verification_status: 'verified',
      source: 'Sample Faculty Curated Opportunity',
      institution_id: 'col-2',
      posted_by_id: 'user-faculty-1',
      is_sample_data: true,
      posted_at: '2026-12-03T10:00:00Z',
    },
    {
      id: 'opp-3',
      title: 'Open-Source Summer Contributor Track (Sample)',
      organization: 'Open Web Foundation (Sample)',
      category: 'Open-Source Program',
      description: 'Sample open-source mentorship program connecting student contributors with maintainers.',
      eligibility: 'All college students globally',
      required_skills: ['Git', 'TypeScript', 'Testing'],
      location: 'Remote',
      work_mode: 'remote',
      compensation: 'Sample Mentorship Stipend',
      deadline: '2027-03-01',
      official_url: 'https://example.org/opensource/summer-sample',
      verification_status: 'community',
      source: 'Sample Community Opportunity',
      is_sample_data: true,
      posted_at: '2026-12-04T12:00:00Z',
    },
  ];
}

export function buildInitialApplications(): OpportunityApplication[] {
  return [
    {
      id: 'app-1',
      opportunity_id: 'opp-1',
      user_id: 'user-crew-1',
      status: 'applied',
      notes: 'Submitted updated portfolio & project links.',
      updated_at: '2026-12-05T09:00:00Z',
    },
  ];
}

export function buildInitialHackathons(): Hackathon[] {
  return [
    {
      id: 'hack-1',
      institution_id: 'col-2',
      title: 'Campus BuildFest 2026 — Inter-College Innovation Challenge',
      organizer: 'COEP Software & Open Source Guild + Partner Colleges',
      scope: 'inter_college',
      description: 'Build practical software solutions for campus sustainability, student productivity, accessibility, and civic tech.',
      themes: ['Campus Sustainability', 'EdTech & Accessibility', 'Developer Tools', 'FinTech for Students'],
      prize_pool: 'INR 1,50,000 + Cloud Credits & Mentorship',
      min_team_size: 1,
      max_team_size: 4,
      registration_deadline: '2027-01-10',
      submission_deadline: '2027-01-18',
      status: 'open',
      is_sample_data: true,
      created_by_id: 'user-org-1',
      created_at: '2026-11-20T00:00:00Z',
    },
  ];
}

export function buildInitialHackathonTeams(): HackathonTeam[] {
  return [
    {
      id: 'ht-1',
      hackathon_id: 'hack-1',
      name: 'Binary Builders',
      invite_code: 'BIN-2026',
      leader_id: 'user-crew-1',
      leader_name: 'Shardul Parihar',
      looking_for: ['UI/UX Designer', 'ML Engineer'],
      members: [
        { user_id: 'user-crew-1', user_name: 'Shardul Parihar', role: 'Team Lead / Full-Stack', status: 'accepted' },
        { user_id: 'user-crew-2', user_name: 'Aarav Gupta', role: 'Backend & Infra', status: 'accepted' },
      ],
      created_at: '2026-12-01T10:00:00Z',
    },
  ];
}

export function buildInitialHackathonSubmissions(): HackathonSubmission[] {
  return [
    {
      id: 'hs-1',
      hackathon_id: 'hack-1',
      team_id: 'ht-1',
      team_name: 'Binary Builders',
      project_title: 'TransitPulse Campus',
      tagline: 'Real-time accessible shuttle & accessibility routing for multi-building universities',
      description: 'Helps students navigate accessible routes, shuttle ETAs, and study room occupancy.',
      tech_stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
      github_url: 'https://github.com/shardul-2007/Campus-Crew-OS',
      demo_url: 'https://campus-crew-os.vercel.app',
      evaluations: [
        {
          id: 'eval-1',
          judge_id: 'user-faculty-1',
          judge_name: 'Dr. Meera Kulkarni',
          innovation: 9,
          execution: 9,
          impact: 10,
          presentation: 8,
          feedback: 'Strong accessibility focus and clean architectural separation.',
          evaluated_at: '2026-12-06T15:00:00Z',
        },
      ],
      average_score: 36,
      rank: 1,
      submitted_at: '2026-12-05T18:00:00Z',
    },
  ];
}

export function buildInitialProjects(): CampusProject[] {
  return [
    {
      id: 'proj-1',
      owner_id: 'user-crew-1',
      owner_name: 'Shardul Parihar',
      institution_id: 'col-2',
      title: 'Campus Crew OS',
      summary: 'Unified student & campus operating system connecting academics, clubs, hackathons, placements, and verified credentials.',
      description: 'Built with Next.js 14 App Router, TypeScript, Tailwind CSS, PostgreSQL/Prisma, and role-based access control across 7 institutional roles.',
      tech_stack: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
      team_members: ['Shardul Parihar', 'Aarav Gupta'],
      github_url: 'https://github.com/shardul-2007/Campus-Crew-OS',
      live_url: 'https://campus-crew-os.vercel.app',
      status: 'showcased',
      is_public: true,
      milestones: [
        { id: 'ms-1', title: 'RBAC & Multi-Institution Database Schema', is_completed: true },
        { id: 'ms-2', title: 'Student Activity Hub & Verification Flow', is_completed: true },
        { id: 'ms-3', title: 'Public Portfolio & QR Certificate Verifier', is_completed: true },
      ],
      faculty_review: 'Approved for Department Showcase — Strong engineering structure and practical campus utility.',
      reviewed_by_name: 'Dr. Meera Kulkarni',
      created_at: '2026-10-01T00:00:00Z',
      updated_at: '2026-12-05T00:00:00Z',
    },
  ];
}

export function buildInitialSubjects(): AcademicSubject[] {
  return [
    {
      id: 'sub-1',
      user_id: 'user-crew-1',
      institution_id: 'col-2',
      code: 'CS301',
      name: 'Operating Systems & Concurrency',
      semester: 5,
      credits: 4,
      instructor: 'Dr. Meera Kulkarni',
      attended_classes: 28,
      total_classes: 32,
      internal_marks: 43,
      max_marks: 50,
      grade: 'A+',
      verified_by_faculty: true,
    },
    {
      id: 'sub-2',
      user_id: 'user-crew-1',
      institution_id: 'col-2',
      code: 'CS303',
      name: 'Database Management Systems',
      semester: 5,
      credits: 4,
      instructor: 'Prof. S. Deshmukh',
      attended_classes: 25,
      total_classes: 30,
      internal_marks: 40,
      max_marks: 50,
      grade: 'A',
      verified_by_faculty: true,
    },
    {
      id: 'sub-3',
      user_id: 'user-crew-1',
      institution_id: 'col-2',
      code: 'CS305',
      name: 'Computer Networks & Security',
      semester: 5,
      credits: 3,
      instructor: 'Dr. A. Menon',
      attended_classes: 20,
      total_classes: 28,
      internal_marks: undefined,
      max_marks: 50,
      verified_by_faculty: false,
    },
  ];
}

export function buildInitialAssignments(): AcademicAssignment[] {
  return [
    {
      id: 'asg-1',
      user_id: 'user-crew-1',
      subject_id: 'sub-1',
      subject_code: 'CS301',
      title: 'Implement CFS Thread Scheduler Simulation',
      due_date: '2026-12-15',
      status: 'in_progress',
      notes: 'Drafting priority queue benchmarks in C++',
    },
    {
      id: 'asg-2',
      user_id: 'user-crew-1',
      subject_id: 'sub-2',
      subject_code: 'CS303',
      title: 'B+ Tree Indexing & Query Execution Plan Report',
      due_date: '2026-12-12',
      status: 'submitted',
      score: '18/20',
    },
    {
      id: 'asg-3',
      user_id: 'user-crew-1',
      subject_id: 'sub-3',
      subject_code: 'CS305',
      title: 'TLS Handshake Packet Inspection Lab',
      due_date: '2026-12-19',
      status: 'pending',
    },
  ];
}

export function buildInitialTimetable(): TimetableSlot[] {
  return [
    { id: 'tt-1', user_id: 'user-crew-1', subject_code: 'CS301', subject_name: 'Operating Systems', day: 'Mon', start_time: '09:00', end_time: '10:00', room: 'AC-301' },
    { id: 'tt-2', user_id: 'user-crew-1', subject_code: 'CS303', subject_name: 'Database Systems', day: 'Mon', start_time: '11:00', end_time: '12:00', room: 'AC-204' },
    { id: 'tt-3', user_id: 'user-crew-1', subject_code: 'CS305', subject_name: 'Computer Networks', day: 'Tue', start_time: '10:00', end_time: '11:00', room: 'IT-102' },
    { id: 'tt-4', user_id: 'user-crew-1', subject_code: 'CS301', subject_name: 'OS Lab', day: 'Wed', start_time: '14:00', end_time: '16:00', room: 'SysLab-2' },
    { id: 'tt-5', user_id: 'user-crew-1', subject_code: 'CS303', subject_name: 'DBMS Lab', day: 'Thu', start_time: '14:00', end_time: '16:00', room: 'DBLab-1' },
  ];
}

export function buildInitialAcademicResources(): AcademicResource[] {
  return [
    {
      id: 'res-1',
      user_id: 'user-crew-1',
      subject_code: 'CS301',
      title: 'Deadlocks, Semaphores & Page Replacement Revision Notes',
      resource_type: 'notes',
      notes: 'Covers Banker algorithm, LRU vs Clock page replacement, and virtual memory.',
      created_at: '2026-11-28T10:00:00Z',
    },
  ];
}

export function buildInitialPlacementDrives(): PlacementDrive[] {
  return [
    {
      id: 'plc-1',
      institution_id: 'col-2',
      company_name: 'Acme Cloud Systems (Sample)',
      industry: 'Enterprise SaaS & Cloud',
      role_title: 'Associate Software Engineer',
      package_lpa: 'Sample Package Range (Posted by Placement Cell)',
      min_cgpa: 7.5,
      allowed_branches: ['CSE', 'AIDS', 'ENTC'],
      drive_date: '2027-01-25',
      deadline: '2027-01-15',
      status: 'open',
      is_sample_data: true,
      applicants: [
        { user_id: 'user-crew-1', user_name: 'Shardul Parihar', stage: 'shortlisted', applied_at: '2026-12-03T10:00:00Z' },
      ],
    },
    {
      id: 'plc-2',
      institution_id: 'col-2',
      company_name: 'DataForge Analytics (Sample)',
      industry: 'Data Engineering',
      role_title: 'Data Platform Intern',
      package_lpa: 'Sample Internship Stipend',
      min_cgpa: 7.0,
      allowed_branches: ['CSE', 'AIDS'],
      drive_date: '2027-02-04',
      deadline: '2027-01-22',
      status: 'open',
      is_sample_data: true,
      applicants: [],
    },
  ];
}

export function buildInitialEventRegistrations(): CampusEventRegistration[] {
  return [
    {
      id: 'ereg-1',
      event_id: 'ev-main-42',
      user_id: 'user-crew-1',
      participant_name: 'Shardul Parihar',
      participant_email: 'crew@example.com',
      status: 'attended',
      qr_token: 'QR-EV42-CREW1',
      checked_in_at: '2026-10-04T09:15:00Z',
      registered_at: '2026-09-28T10:00:00Z',
    },
  ];
}

export function buildInitialCertificateVerifications(): CertificateVerificationLog[] {
  return [];
}

export function buildInitialNotificationPreferences(): NotificationPreference[] {
  return [
    {
      user_id: 'user-crew-1',
      event_reminders: true,
      opportunity_deadlines: true,
      club_announcements: true,
      academic_alerts: true,
      placement_updates: true,
      email_digest: false,
    },
  ];
}

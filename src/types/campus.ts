// Universal Student & Campus Operating System Types

export const ACTIVITY_CATEGORIES = [
  'Academic Achievements',
  'Technical Events',
  'Non-Technical Events',
  'Hackathons',
  'Coding Competitions',
  'Project Exhibitions',
  'Workshops',
  'Seminars',
  'Webinars',
  'Technical Conferences',
  'Student Clubs',
  'Campus Ambassador Programs',
  'Student Partner Programs',
  'Volunteering',
  'Leadership Positions',
  'Internships',
  'Part-Time Jobs',
  'Open-Source Contributions',
  'Research Activities',
  'Publications',
  'Sports',
  'Cultural Activities',
  'Entrepreneurship',
  'Innovation Challenges',
  'Certifications',
  'Community Engagement',
  'Social Impact Initiatives',
  'Industrial Visits',
  'Industrial Training',
  'Professional Networking',
] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export type CampusRole =
  | 'student'
  | 'faculty'
  | 'club_admin'
  | 'event_organizer'
  | 'placement_cell'
  | 'college_admin'
  | 'super_admin';

export interface Institution {
  id: string;
  name: string;
  slug: string;
  code: string;
  city: string;
  state: string;
  country: string;
  website?: string;
  logo_url?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  institution_id: string;
  name: string;
  code: string;
  hod_name?: string;
  created_at: string;
}

export interface StudentAcademicProfile {
  user_id: string;
  handle: string;
  enrollment_no?: string;
  department_id?: string;
  department_name?: string;
  academic_year: string;
  semester: number;
  graduation_year: number;
  cgpa?: number;
  headline?: string;
  bio?: string;
  skills: string[];
  interests: string[];
  github_url?: string;
  linkedin_url?: string;
  portfolio_url?: string;
  resume_url?: string;
  is_public: boolean;
  show_email: boolean;
  show_cgpa: boolean;
  updated_at: string;
}

export interface ActivityEvidenceItem {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  uploaded_at: string;
}

export interface StudentActivity {
  id: string;
  user_id: string;
  user_name?: string;
  institution_id?: string;
  title: string;
  description: string;
  category: ActivityCategory;
  organizer: string;
  start_date: string;
  end_date?: string;
  participation_type: 'participant' | 'winner' | 'organizer' | 'speaker' | 'volunteer' | 'mentor' | 'contributor';
  position?: string;
  skills_gained: string[];
  relevant_links: string[];
  evidence: ActivityEvidenceItem[];
  visibility: 'public' | 'institution' | 'private';
  verification_status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  verified_by_id?: string;
  verified_by_name?: string;
  verification_notes?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}

export type ClubCategory =
  | 'Technical'
  | 'Cultural'
  | 'Entrepreneurship'
  | 'Coding'
  | 'Open Source'
  | 'Sports'
  | 'Student Chapter'
  | 'Department Association';

export interface CampusClub {
  id: string;
  institution_id: string;
  institution_name?: string;
  name: string;
  slug: string;
  category: ClubCategory;
  description: string;
  status: 'pending' | 'approved' | 'suspended';
  lead_user_id: string;
  lead_user_name?: string;
  faculty_advisor_id?: string;
  faculty_advisor_name?: string;
  member_count: number;
  created_at: string;
}

export interface ClubMembership {
  id: string;
  club_id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  role: 'president' | 'vice_president' | 'coordinator' | 'volunteer' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  joined_at: string;
}

export interface ClubAnnouncement {
  id: string;
  club_id: string;
  author_id: string;
  author_name: string;
  title: string;
  content: string;
  created_at: string;
}

export interface ClubDiscussion {
  id: string;
  club_id: string;
  author_id: string;
  author_name: string;
  title: string;
  body: string;
  replies: {
    id: string;
    author_id: string;
    author_name: string;
    body: string;
    created_at: string;
  }[];
  created_at: string;
}

export type OpportunityCategory =
  | 'Internship'
  | 'Full-Time Job'
  | 'Part-Time Job'
  | 'Freelance Project'
  | 'Hackathon'
  | 'Scholarship'
  | 'Fellowship'
  | 'Campus Ambassador'
  | 'Student Partner'
  | 'Research Opportunity'
  | 'Open-Source Program'
  | 'Competition'
  | 'Workshop'
  | 'Certification'
  | 'Entrepreneurship Program';

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  eligibility: string;
  required_skills: string[];
  location: string;
  work_mode: 'remote' | 'hybrid' | 'onsite';
  compensation?: string;
  deadline: string;
  official_url: string;
  verification_status: 'verified' | 'pending' | 'community';
  source: string;
  institution_id?: string;
  posted_by_id?: string;
  is_sample_data: boolean;
  posted_at: string;
}

export interface OpportunityApplication {
  id: string;
  opportunity_id: string;
  user_id: string;
  status: 'bookmarked' | 'applied' | 'shortlisted' | 'interview' | 'offered' | 'rejected';
  resume_url?: string;
  notes?: string;
  updated_at: string;
}

export interface Hackathon {
  id: string;
  institution_id?: string;
  title: string;
  organizer: string;
  scope: 'college' | 'inter_college' | 'national' | 'international';
  description: string;
  themes: string[];
  prize_pool?: string;
  min_team_size: number;
  max_team_size: number;
  registration_deadline: string;
  submission_deadline: string;
  status: 'open' | 'ongoing' | 'judging' | 'completed';
  is_sample_data: boolean;
  created_by_id: string;
  created_at: string;
}

export interface HackathonTeam {
  id: string;
  hackathon_id: string;
  name: string;
  invite_code: string;
  leader_id: string;
  leader_name: string;
  looking_for: string[];
  members: {
    user_id: string;
    user_name: string;
    role: string;
    status: 'accepted' | 'requested' | 'invited';
  }[];
  created_at: string;
}

export interface HackathonSubmission {
  id: string;
  hackathon_id: string;
  team_id: string;
  team_name: string;
  project_title: string;
  tagline: string;
  description: string;
  tech_stack: string[];
  github_url: string;
  demo_url?: string;
  presentation_url?: string;
  evaluations: {
    id: string;
    judge_id: string;
    judge_name: string;
    innovation: number;
    execution: number;
    impact: number;
    presentation: number;
    feedback: string;
    evaluated_at: string;
  }[];
  average_score: number;
  rank?: number;
  submitted_at: string;
}

export interface CampusProject {
  id: string;
  owner_id: string;
  owner_name: string;
  institution_id?: string;
  title: string;
  summary: string;
  description: string;
  tech_stack: string[];
  team_members: string[];
  github_url?: string;
  live_url?: string;
  docs_url?: string;
  status: 'planning' | 'in_progress' | 'completed' | 'showcased';
  is_public: boolean;
  milestones: {
    id: string;
    title: string;
    due_date?: string;
    is_completed: boolean;
  }[];
  faculty_review?: string;
  reviewed_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AcademicSubject {
  id: string;
  user_id: string;
  institution_id?: string;
  code: string;
  name: string;
  semester: number;
  credits: number;
  instructor: string;
  attended_classes: number;
  total_classes: number;
  internal_marks?: number;
  max_marks?: number;
  grade?: string;
  verified_by_faculty: boolean;
}

export interface AcademicAssignment {
  id: string;
  user_id: string;
  subject_id: string;
  subject_code: string;
  title: string;
  due_date: string;
  status: 'pending' | 'in_progress' | 'submitted' | 'graded';
  score?: string;
  notes?: string;
}

export interface TimetableSlot {
  id: string;
  user_id: string;
  subject_code: string;
  subject_name: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  start_time: string;
  end_time: string;
  room: string;
}

export interface AcademicResource {
  id: string;
  user_id: string;
  subject_code: string;
  title: string;
  resource_type: 'notes' | 'slides' | 'paper' | 'syllabus' | 'study_plan';
  url?: string;
  notes?: string;
  created_at: string;
}

export interface PlacementDrive {
  id: string;
  institution_id: string;
  company_name: string;
  industry: string;
  role_title: string;
  package_lpa?: string;
  min_cgpa: number;
  allowed_branches: string[];
  drive_date: string;
  deadline: string;
  status: 'open' | 'interviewing' | 'completed';
  is_sample_data: boolean;
  applicants: {
    user_id: string;
    user_name: string;
    stage: 'applied' | 'shortlisted' | 'aptitude' | 'technical' | 'hr' | 'selected' | 'rejected';
    applied_at: string;
  }[];
}

export interface CampusEventRegistration {
  id: string;
  event_id: string;
  user_id?: string;
  participant_name: string;
  participant_email: string;
  team_name?: string;
  status: 'confirmed' | 'waitlisted' | 'cancelled' | 'attended';
  qr_token: string;
  checked_in_at?: string;
  registered_at: string;
}

export interface CertificateVerificationLog {
  id: string;
  certificate_id: string;
  verified_at: string;
  verifier_note?: string;
}

export interface NotificationPreference {
  user_id: string;
  event_reminders: boolean;
  opportunity_deadlines: boolean;
  club_announcements: boolean;
  academic_alerts: boolean;
  placement_updates: boolean;
  email_digest: boolean;
}

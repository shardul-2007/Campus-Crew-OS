import { db } from './store';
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
import { Certificate } from '@/types/database';
import { detectDuplicateActivity } from '@/lib/intelligence/engine';

export class DuplicateActivityError extends Error {
  status = 409;
  matchedActivityId?: string;
  similarity: number;
  constructor(message: string, similarity: number, matchedActivityId?: string) {
    super(message);
    this.name = 'DuplicateActivityError';
    this.similarity = similarity;
    this.matchedActivityId = matchedActivityId;
  }
}

export const campusRepo = {
  // --- INSTITUTIONS & DEPARTMENTS ---
  getInstitutions(): Institution[] {
    return [...db.getRawDb().institutions];
  },

  createInstitution(input: Omit<Institution, 'id' | 'slug' | 'created_at' | 'is_active' | 'is_verified'>): Institution {
    const raw = db.getRawDb();
    const inst: Institution = {
      id: `inst-${Date.now()}`,
      slug: input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      ...input,
      is_active: true,
      is_verified: true,
      created_at: new Date().toISOString(),
    };
    raw.institutions.push(inst);
    raw.colleges.push({
      id: inst.id,
      name: inst.name,
      city: inst.city,
      state: inst.state,
      country: inst.country,
      website: inst.website,
      is_active: true,
      created_at: inst.created_at,
      updated_at: inst.created_at,
    });
    db.commitDb();
    return inst;
  },

  getDepartments(institutionId?: string): Department[] {
    const depts = db.getRawDb().departments;
    return institutionId ? depts.filter((d) => d.institution_id === institutionId) : [...depts];
  },

  createDepartment(input: Omit<Department, 'id' | 'created_at'>): Department {
    const raw = db.getRawDb();
    const dept: Department = {
      id: `dept-${Date.now()}`,
      ...input,
      created_at: new Date().toISOString(),
    };
    raw.departments.push(dept);
    db.commitDb();
    return dept;
  },

  // --- STUDENT PROFILES & PUBLIC PORTFOLIOS ---
  getStudentProfile(userId: string): StudentAcademicProfile | undefined {
    return db.getRawDb().studentProfiles.find((s) => s.user_id === userId);
  },

  upsertStudentProfile(userId: string, updates: Partial<StudentAcademicProfile>): StudentAcademicProfile {
    const raw = db.getRawDb();
    const idx = raw.studentProfiles.findIndex((s) => s.user_id === userId);
    const user = db.getProfileById(userId);
    const now = new Date().toISOString();

    if (idx === -1) {
      const created: StudentAcademicProfile = {
        user_id: userId,
        handle: user?.handle || userId,
        academic_year: updates.academic_year || '3rd Year',
        semester: updates.semester || 5,
        graduation_year: updates.graduation_year || 2027,
        skills: updates.skills || [],
        interests: updates.interests || [],
        is_public: updates.is_public ?? true,
        show_email: updates.show_email ?? false,
        show_cgpa: updates.show_cgpa ?? false,
        ...updates,
        updated_at: now,
      };
      raw.studentProfiles.push(created);
      db.commitDb();
      return created;
    }

    raw.studentProfiles[idx] = {
      ...raw.studentProfiles[idx],
      ...updates,
      updated_at: now,
    };
    db.commitDb();
    return raw.studentProfiles[idx];
  },

  // --- ACTIVITIES HUB (30 CATEGORIES) ---
  getActivities(filters?: {
    userId?: string;
    category?: string;
    verificationStatus?: string;
    visibility?: string;
    q?: string;
  }): StudentActivity[] {
    let list = [...db.getRawDb().activities];
    if (filters?.userId) list = list.filter((a) => a.user_id === filters.userId);
    if (filters?.category && filters.category !== 'all') list = list.filter((a) => a.category === filters.category);
    if (filters?.verificationStatus && filters.verificationStatus !== 'all') {
      list = list.filter((a) => a.verification_status === filters.verificationStatus);
    }
    if (filters?.visibility) list = list.filter((a) => a.visibility === filters.visibility);
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.organizer.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.skills_gained.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list.sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
  },

  createActivity(
    userId: string,
    input: Omit<StudentActivity, 'id' | 'user_id' | 'user_name' | 'institution_id' | 'verification_status' | 'created_at' | 'updated_at'>,
    options?: { allowDuplicate?: boolean; autoApprove?: boolean; verifierName?: string }
  ): StudentActivity {
    const raw = db.getRawDb();
    const userActivities = raw.activities.filter((a) => a.user_id === userId);
    if (!options?.allowDuplicate) {
      const dupCheck = detectDuplicateActivity(userActivities, input);
      if (dupCheck.isDuplicate) {
        throw new DuplicateActivityError(
          dupCheck.reason || 'Potential duplicate activity detected.',
          dupCheck.similarity,
          dupCheck.matchedActivity?.id
        );
      }
    }

    const user = db.getProfileById(userId);
    const now = new Date().toISOString();
    const activity: StudentActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      user_id: userId,
      user_name: user?.full_name || 'Student',
      institution_id: user?.institution_id || user?.college_id,
      ...input,
      verification_status: options?.autoApprove ? 'approved' : 'pending',
      verified_by_name: options?.verifierName,
      verified_at: options?.autoApprove ? now : undefined,
      created_at: now,
      updated_at: now,
    };
    raw.activities.unshift(activity);
    db.logAudit(userId, 'Created Activity', 'activity', activity.id, null, { title: activity.title, category: activity.category });
    db.commitDb();
    return activity;
  },

  verifyActivity(
    activityId: string,
    reviewerId: string,
    decision: 'approved' | 'rejected' | 'changes_requested',
    notes?: string
  ): StudentActivity | null {
    const raw = db.getRawDb();
    const act = raw.activities.find((a) => a.id === activityId);
    if (!act) return null;
    const reviewer = db.getProfileById(reviewerId);
    act.verification_status = decision;
    act.verified_by_id = reviewerId;
    act.verified_by_name = reviewer?.full_name || 'Faculty Reviewer';
    act.verification_notes = notes;
    act.verified_at = new Date().toISOString();
    act.updated_at = act.verified_at;

    db.createNotification({
      user_id: act.user_id,
      type: 'activity_verification',
      title: `Activity ${decision.replace('_', ' ')}: ${act.title}`,
      message: notes || `Your activity in ${act.category} was marked as ${decision} by ${act.verified_by_name}.`,
      entity_type: 'activity',
      entity_id: act.id,
    });
    db.logAudit(reviewerId, `Activity ${decision}`, 'activity', act.id, null, { decision, notes });
    db.commitDb();
    return act;
  },

  deleteActivity(activityId: string, userId: string): boolean {
    const raw = db.getRawDb();
    const idx = raw.activities.findIndex((a) => a.id === activityId && a.user_id === userId);
    if (idx === -1) return false;
    raw.activities.splice(idx, 1);
    db.commitDb();
    return true;
  },

  // --- EVENT REGISTRATIONS & QR CHECK-IN ---
  getEventRegistrations(eventId: string): CampusEventRegistration[] {
    return db.getRawDb().eventRegistrations.filter((r) => r.event_id === eventId);
  },

  registerForEvent(input: {
    eventId: string;
    userId?: string;
    name: string;
    email: string;
    teamName?: string;
  }): { registration: CampusEventRegistration; waitlisted: boolean } | null {
    const raw = db.getRawDb();
    const ev = db.getEventById(input.eventId);
    if (!ev) return null;

    const existing = raw.eventRegistrations.find(
      (r) => r.event_id === input.eventId && r.participant_email.toLowerCase() === input.email.toLowerCase() && r.status !== 'cancelled'
    );
    if (existing) {
      return { registration: existing, waitlisted: existing.status === 'waitlisted' };
    }

    const activeCount = raw.eventRegistrations.filter((r) => r.event_id === input.eventId && r.status === 'confirmed').length;
    const isWaitlisted = ev.expected_participants > 0 && activeCount >= ev.expected_participants;
    const reg: CampusEventRegistration = {
      id: `ereg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      event_id: input.eventId,
      user_id: input.userId,
      participant_name: input.name,
      participant_email: input.email.toLowerCase(),
      team_name: input.teamName,
      status: isWaitlisted ? 'waitlisted' : 'confirmed',
      qr_token: `QR-${ev.event_code}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      registered_at: new Date().toISOString(),
    };
    raw.eventRegistrations.push(reg);
    ev.actual_registrations = (ev.actual_registrations || 0) + 1;
    if (input.userId) {
      db.createNotification({
        user_id: input.userId,
        type: 'registration_confirmed',
        title: isWaitlisted ? `Waitlisted: ${ev.title}` : `Registration Confirmed: ${ev.title}`,
        message: `QR Check-In Token: ${reg.qr_token}`,
        entity_type: 'event',
        entity_id: ev.id,
      });
    }
    db.commitDb();
    return { registration: reg, waitlisted: isWaitlisted };
  },

  checkInByQrToken(eventId: string, qrToken: string, actorId: string): CampusEventRegistration | null {
    const raw = db.getRawDb();
    const reg = raw.eventRegistrations.find((r) => r.event_id === eventId && r.qr_token === qrToken);
    if (!reg) return null;
    if (reg.status !== 'attended') {
      reg.status = 'attended';
      reg.checked_in_at = new Date().toISOString();
      const ev = db.getEventById(eventId);
      if (ev) {
        ev.actual_participants = (ev.actual_participants || 0) + 1;
        // Sync verified attendance directly into the student's activity portfolio
        if (reg.user_id) {
          const actor = db.getProfileById(actorId);
          try {
            this.createActivity(
              reg.user_id,
              {
                title: ev.title,
                description: ev.description || `Checked in via QR pass (${qrToken}) for ${ev.title}.`,
                category: ev.event_type_name?.toLowerCase().includes('hackathon') ? 'Hackathons' : 'Workshops',
                organizer: ev.college_name || 'Campus Crew Chapter',
                start_date: ev.start_date.slice(0, 10),
                participation_type: 'participant',
                skills_gained: [ev.platform || 'Campus Event'],
                relevant_links: ev.event_url ? [ev.event_url] : [],
                evidence: [],
                visibility: 'public',
              },
              { autoApprove: true, verifierName: actor?.full_name || 'Event Check-In' }
            );
          } catch (e) {
            if (!(e instanceof DuplicateActivityError)) throw e;
          }
        }
      }
      db.logAudit(actorId, 'QR Attendance Check-In', 'event_registration', reg.id, null, { qrToken });
      db.commitDb();
    }
    return reg;
  },

  // --- CLUBS & COMMUNITIES ---
  getClubs(filters?: { institutionId?: string; category?: string; status?: string }): CampusClub[] {
    let list = [...db.getRawDb().clubs];
    if (filters?.institutionId && filters.institutionId !== 'all') {
      list = list.filter((c) => c.institution_id === filters.institutionId);
    }
    if (filters?.category && filters.category !== 'all') {
      list = list.filter((c) => c.category === filters.category);
    }
    if (filters?.status && filters.status !== 'all') {
      list = list.filter((c) => c.status === filters.status);
    }
    return list;
  },

  getClubBySlugOrId(idOrSlug: string): CampusClub | undefined {
    return db.getRawDb().clubs.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
  },

  createClub(userId: string, input: { name: string; category: CampusClub['category']; description: string; institution_id: string }, autoApprove = false): CampusClub {
    const raw = db.getRawDb();
    const user = db.getProfileById(userId);
    const inst = raw.institutions.find((i) => i.id === input.institution_id);
    const slug = `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
    const club: CampusClub = {
      id: `club-${Date.now()}`,
      institution_id: input.institution_id,
      institution_name: inst?.name || 'Partner Institution',
      name: input.name,
      slug,
      category: input.category,
      description: input.description,
      status: autoApprove ? 'approved' : 'pending',
      lead_user_id: userId,
      lead_user_name: user?.full_name || 'Club Lead',
      member_count: 1,
      created_at: new Date().toISOString(),
    };
    raw.clubs.unshift(club);
    raw.clubMemberships.push({
      id: `cm-${Date.now()}`,
      club_id: club.id,
      user_id: userId,
      user_name: user?.full_name,
      user_email: user?.email,
      role: 'president',
      status: 'approved',
      joined_at: club.created_at,
    });
    db.logAudit(userId, 'Created Club', 'club', club.id, null, { name: club.name, status: club.status });
    db.commitDb();
    return club;
  },

  approveClub(clubId: string, adminId: string): CampusClub | null {
    const raw = db.getRawDb();
    const club = raw.clubs.find((c) => c.id === clubId);
    if (!club) return null;
    club.status = 'approved';
    db.createNotification({
      user_id: club.lead_user_id,
      type: 'club_approved',
      title: `Club Approved: ${club.name}`,
      message: 'Your student club is now live on the Campus Crew OS community directory.',
      entity_type: 'club',
      entity_id: club.id,
    });
    db.logAudit(adminId, 'Approved Club', 'club', club.id);
    db.commitDb();
    return club;
  },

  getClubMemberships(clubId?: string, userId?: string): ClubMembership[] {
    let list = [...db.getRawDb().clubMemberships];
    if (clubId) list = list.filter((m) => m.club_id === clubId);
    if (userId) list = list.filter((m) => m.user_id === userId);
    return list;
  },

  applyClubMembership(clubId: string, userId: string, role: ClubMembership['role'] = 'member'): ClubMembership | null {
    const raw = db.getRawDb();
    const club = raw.clubs.find((c) => c.id === clubId);
    if (!club) return null;
    const existing = raw.clubMemberships.find((m) => m.club_id === clubId && m.user_id === userId);
    if (existing) return existing;
    const user = db.getProfileById(userId);
    const membership: ClubMembership = {
      id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      club_id: clubId,
      user_id: userId,
      user_name: user?.full_name,
      user_email: user?.email,
      role,
      status: 'pending',
      joined_at: new Date().toISOString(),
    };
    raw.clubMemberships.push(membership);
    db.commitDb();
    return membership;
  },

  updateClubMembershipStatus(membershipId: string, status: 'approved' | 'rejected', actorId: string): ClubMembership | null {
    const raw = db.getRawDb();
    const m = raw.clubMemberships.find((item) => item.id === membershipId);
    if (!m) return null;
    const wasApproved = m.status === 'approved';
    m.status = status;
    const club = raw.clubs.find((c) => c.id === m.club_id);
    if (club) {
      if (!wasApproved && status === 'approved') club.member_count += 1;
      if (wasApproved && status === 'rejected') club.member_count = Math.max(0, club.member_count - 1);
    }
    db.createNotification({
      user_id: m.user_id,
      type: 'club_membership',
      title: `Club Membership ${status}: ${club?.name || 'Club'}`,
      message: `Your membership status has been updated to ${status}.`,
      entity_type: 'club',
      entity_id: m.club_id,
    });
    db.logAudit(actorId, `Club Membership ${status}`, 'club_membership', m.id);
    db.commitDb();
    return m;
  },

  getClubAnnouncements(clubId: string): ClubAnnouncement[] {
    return db.getRawDb().clubAnnouncements.filter((a) => a.club_id === clubId);
  },

  createClubAnnouncement(clubId: string, authorId: string, title: string, content: string): ClubAnnouncement {
    const raw = db.getRawDb();
    const author = db.getProfileById(authorId);
    const ann: ClubAnnouncement = {
      id: `cann-${Date.now()}`,
      club_id: clubId,
      author_id: authorId,
      author_name: author?.full_name || 'Club Admin',
      title,
      content,
      created_at: new Date().toISOString(),
    };
    raw.clubAnnouncements.unshift(ann);
    db.commitDb();
    return ann;
  },

  getClubDiscussions(clubId: string): ClubDiscussion[] {
    return db.getRawDb().clubDiscussions.filter((d) => d.club_id === clubId);
  },

  createClubDiscussion(clubId: string, authorId: string, title: string, body: string): ClubDiscussion {
    const raw = db.getRawDb();
    const author = db.getProfileById(authorId);
    const disc: ClubDiscussion = {
      id: `cdisc-${Date.now()}`,
      club_id: clubId,
      author_id: authorId,
      author_name: author?.full_name || 'Member',
      title,
      body,
      replies: [],
      created_at: new Date().toISOString(),
    };
    raw.clubDiscussions.unshift(disc);
    db.commitDb();
    return disc;
  },

  // --- OPPORTUNITIES & APPLICATIONS ---
  getOpportunities(filters?: { category?: string; workMode?: string; q?: string }): Opportunity[] {
    let list = [...db.getRawDb().opportunities];
    if (filters?.category && filters.category !== 'all') list = list.filter((o) => o.category === filters.category);
    if (filters?.workMode && filters.workMode !== 'all') list = list.filter((o) => o.work_mode === filters.workMode);
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.organization.toLowerCase().includes(q) ||
          o.required_skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list.sort((a, b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime());
  },

  createOpportunity(userId: string, input: Omit<Opportunity, 'id' | 'posted_at' | 'posted_by_id'>): Opportunity {
    const raw = db.getRawDb();
    const opp: Opportunity = {
      id: `opp-${Date.now()}`,
      ...input,
      posted_by_id: userId,
      posted_at: new Date().toISOString(),
    };
    raw.opportunities.unshift(opp);
    db.logAudit(userId, 'Published Opportunity', 'opportunity', opp.id, null, { title: opp.title, organization: opp.organization });
    db.commitDb();
    return opp;
  },

  getUserApplications(userId: string): OpportunityApplication[] {
    return db.getRawDb().applications.filter((a) => a.user_id === userId);
  },

  upsertApplication(userId: string, opportunityId: string, status: OpportunityApplication['status'], notes?: string): OpportunityApplication {
    const raw = db.getRawDb();
    const idx = raw.applications.findIndex((a) => a.user_id === userId && a.opportunity_id === opportunityId);
    const now = new Date().toISOString();
    if (idx === -1) {
      const created: OpportunityApplication = {
        id: `app-${Date.now()}`,
        opportunity_id: opportunityId,
        user_id: userId,
        status,
        notes,
        updated_at: now,
      };
      raw.applications.push(created);
      db.commitDb();
      return created;
    }
    raw.applications[idx] = { ...raw.applications[idx], status, notes: notes ?? raw.applications[idx].notes, updated_at: now };
    db.commitDb();
    return raw.applications[idx];
  },

  // --- HACKATHONS, TEAMS & JUDGING ---
  getHackathons(): Hackathon[] {
    return [...db.getRawDb().hackathons];
  },

  getHackathonById(id: string): Hackathon | undefined {
    return db.getRawDb().hackathons.find((h) => h.id === id);
  },

  createHackathon(userId: string, input: Omit<Hackathon, 'id' | 'created_by_id' | 'created_at'>): Hackathon {
    const raw = db.getRawDb();
    const h: Hackathon = {
      id: `hack-${Date.now()}`,
      ...input,
      created_by_id: userId,
      created_at: new Date().toISOString(),
    };
    raw.hackathons.unshift(h);
    db.commitDb();
    return h;
  },

  getHackathonTeams(hackathonId: string): HackathonTeam[] {
    return db.getRawDb().hackathonTeams.filter((t) => t.hackathon_id === hackathonId);
  },

  createHackathonTeam(hackathonId: string, leaderId: string, name: string, lookingFor: string[]): HackathonTeam {
    const raw = db.getRawDb();
    const leader = db.getProfileById(leaderId);
    const team: HackathonTeam = {
      id: `ht-${Date.now()}`,
      hackathon_id: hackathonId,
      name,
      invite_code: `TEAM-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      leader_id: leaderId,
      leader_name: leader?.full_name || 'Team Leader',
      looking_for: lookingFor,
      members: [
        {
          user_id: leaderId,
          user_name: leader?.full_name || 'Team Leader',
          role: 'Team Lead',
          status: 'accepted',
        },
      ],
      created_at: new Date().toISOString(),
    };
    raw.hackathonTeams.push(team);
    db.commitDb();
    return team;
  },

  joinHackathonTeam(teamIdOrCode: string, userId: string, role = 'Developer'): HackathonTeam | null {
    const raw = db.getRawDb();
    const team = raw.hackathonTeams.find((t) => t.id === teamIdOrCode || t.invite_code === teamIdOrCode);
    if (!team) return null;
    if (!team.members.some((m) => m.user_id === userId)) {
      const user = db.getProfileById(userId);
      team.members.push({
        user_id: userId,
        user_name: user?.full_name || 'Member',
        role,
        status: 'accepted',
      });
      db.commitDb();
    }
    return team;
  },

  getHackathonSubmissions(hackathonId: string): HackathonSubmission[] {
    return db
      .getRawDb()
      .hackathonSubmissions.filter((s) => s.hackathon_id === hackathonId)
      .sort((a, b) => b.average_score - a.average_score);
  },

  submitHackathonProject(input: {
    hackathon_id: string;
    team_id: string;
    project_title: string;
    tagline: string;
    description: string;
    tech_stack: string[];
    github_url: string;
    demo_url?: string;
    presentation_url?: string;
  }): HackathonSubmission | null {
    const raw = db.getRawDb();
    const team = raw.hackathonTeams.find((t) => t.id === input.team_id);
    if (!team) return null;
    const sub: HackathonSubmission = {
      id: `hs-${Date.now()}`,
      ...input,
      team_name: team.name,
      evaluations: [],
      average_score: 0,
      submitted_at: new Date().toISOString(),
    };
    const existingIdx = raw.hackathonSubmissions.findIndex((s) => s.team_id === input.team_id);
    if (existingIdx >= 0) {
      raw.hackathonSubmissions[existingIdx] = { ...sub, evaluations: raw.hackathonSubmissions[existingIdx].evaluations, average_score: raw.hackathonSubmissions[existingIdx].average_score };
    } else {
      raw.hackathonSubmissions.push(sub);
    }
    db.commitDb();
    return sub;
  },

  evaluateHackathonSubmission(
    submissionId: string,
    judgeId: string,
    scores: { innovation: number; execution: number; impact: number; presentation: number; feedback: string }
  ): HackathonSubmission | null {
    const raw = db.getRawDb();
    const sub = raw.hackathonSubmissions.find((s) => s.id === submissionId);
    if (!sub) return null;
    const judge = db.getProfileById(judgeId);
    sub.evaluations.push({
      id: `eval-${Date.now()}`,
      judge_id: judgeId,
      judge_name: judge?.full_name || 'Judge',
      ...scores,
      evaluated_at: new Date().toISOString(),
    });
    const totals = sub.evaluations.map((e) => e.innovation + e.execution + e.impact + e.presentation);
    sub.average_score = Number((totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(1));

    // Recompute ranks for hackathon
    const siblings = raw.hackathonSubmissions
      .filter((s) => s.hackathon_id === sub.hackathon_id)
      .sort((a, b) => b.average_score - a.average_score);
    siblings.forEach((s, i) => {
      s.rank = i + 1;
    });

    // Notify participating team members of evaluated score & standing
    const team = raw.hackathonTeams.find((t) => t.id === sub.team_id);
    if (team) {
      team.members.forEach((m) => {
        db.createNotification({
          user_id: m.user_id,
          type: 'hackathon_evaluation',
          title: `Hackathon Evaluated: ${sub.project_title}`,
          message: `Score: ${sub.average_score}/40 (Current Rank #${sub.rank || 1}). Feedback: ${scores.feedback}`,
          entity_type: 'hackathon',
          entity_id: sub.hackathon_id,
        });
      });
    }

    db.logAudit(judgeId, 'Evaluated Hackathon Submission', 'hackathon_submission', sub.id, null, { average_score: sub.average_score });
    db.commitDb();
    return sub;
  },

  // --- PROJECTS WORKSPACE ---
  getProjects(filters?: { ownerId?: string; isPublic?: boolean }): CampusProject[] {
    let list = [...db.getRawDb().projects];
    if (filters?.ownerId) list = list.filter((p) => p.owner_id === filters.ownerId);
    if (filters?.isPublic !== undefined) list = list.filter((p) => p.is_public === filters.isPublic);
    return list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  },

  createProject(
    ownerId: string,
    input: Omit<CampusProject, 'id' | 'owner_id' | 'owner_name' | 'created_at' | 'updated_at'>
  ): CampusProject {
    const raw = db.getRawDb();
    const owner = db.getProfileById(ownerId);
    const now = new Date().toISOString();
    const proj: CampusProject = {
      id: `proj-${Date.now()}`,
      owner_id: ownerId,
      owner_name: owner?.full_name || 'Student',
      institution_id: owner?.institution_id || owner?.college_id,
      ...input,
      created_at: now,
      updated_at: now,
    };
    raw.projects.unshift(proj);
    db.commitDb();
    return proj;
  },

  toggleProjectMilestone(projectId: string, milestoneId: string, userId: string): CampusProject | null {
    const raw = db.getRawDb();
    const proj = raw.projects.find((p) => p.id === projectId && p.owner_id === userId);
    if (!proj) return null;
    const ms = proj.milestones.find((m) => m.id === milestoneId);
    if (ms) ms.is_completed = !ms.is_completed;
    proj.updated_at = new Date().toISOString();
    db.commitDb();
    return proj;
  },

  reviewProject(projectId: string, reviewerId: string, review: string): CampusProject | null {
    const raw = db.getRawDb();
    const proj = raw.projects.find((p) => p.id === projectId);
    if (!proj) return null;
    const reviewer = db.getProfileById(reviewerId);
    proj.faculty_review = review;
    proj.reviewed_by_name = reviewer?.full_name || 'Faculty Mentor';
    proj.updated_at = new Date().toISOString();
    db.commitDb();
    return proj;
  },

  // --- CERTIFICATES & PUBLIC VERIFICATION ---
  getCertificateByIdOrCode(idOrCode: string): Certificate | undefined {
    return db
      .getRawDb()
      .certificates.find(
        (c) => c.id === idOrCode || c.certificate_code?.toLowerCase() === idOrCode.toLowerCase()
      );
  },

  issueUniversalCertificate(input: {
    userId?: string;
    eventId?: string;
    recipientName: string;
    recipientEmail?: string;
    title: string;
    issuerName: string;
    certificateType: Certificate['certificate_type'];
  }): Certificate {
    const raw = db.getRawDb();
    // Prevent duplicate certificate for same recipient + title + type
    const existing = raw.certificates.find(
      (c) =>
        c.status !== 'revoked' &&
        c.recipient_name.toLowerCase() === input.recipientName.toLowerCase() &&
        (c.title || c.event_title || '').toLowerCase() === input.title.toLowerCase() &&
        c.certificate_type === input.certificateType
    );
    if (existing) return existing;

    const code = `CC-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const cert: Certificate = {
      id: `cert-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      certificate_code: code,
      user_id: input.userId,
      event_id: input.eventId || 'universal',
      event_title: input.title,
      title: input.title,
      issuer_name: input.issuerName,
      recipient_name: input.recipientName,
      recipient_email: input.recipientEmail,
      certificate_type: input.certificateType,
      certificate_url: `/certificates/verify/${code}`,
      generated_at: new Date().toISOString(),
      status: 'issued',
    };
    raw.certificates.unshift(cert);
    if (input.userId) {
      db.createNotification({
        user_id: input.userId,
        type: 'certificate_issued',
        title: `Certificate Issued: ${input.title}`,
        message: `Certificate ID: ${code}. Verify publicly at /certificates/verify/${code}.`,
        entity_type: 'certificate',
        entity_id: cert.id,
      });
    }
    db.commitDb();
    return cert;
  },

  verifyCertificatePublic(idOrCode: string, note?: string): { certificate: Certificate; history: CertificateVerificationLog[] } | null {
    const raw = db.getRawDb();
    const cert = this.getCertificateByIdOrCode(idOrCode);
    if (!cert) return null;
    raw.certificateVerifications.unshift({
      id: `cver-${Date.now()}`,
      certificate_id: cert.id,
      verified_at: new Date().toISOString(),
      verifier_note: note || 'Public verification lookup',
    });
    db.commitDb();
    return {
      certificate: cert,
      history: raw.certificateVerifications.filter((v) => v.certificate_id === cert.id).slice(0, 10),
    };
  },

  revokeCertificate(idOrCode: string, actorId: string, reason: string): Certificate | null {
    const cert = this.getCertificateByIdOrCode(idOrCode);
    if (!cert) return null;
    cert.status = 'revoked';
    cert.revoked_reason = reason;
    db.logAudit(actorId, 'Revoked Certificate', 'certificate', cert.id, null, { reason });
    db.commitDb();
    return cert;
  },

  // --- ACADEMIC MANAGEMENT ---
  getSubjects(userId: string): AcademicSubject[] {
    return db.getRawDb().subjects.filter((s) => s.user_id === userId);
  },

  createSubject(userId: string, input: Omit<AcademicSubject, 'id' | 'user_id' | 'verified_by_faculty'>): AcademicSubject {
    const raw = db.getRawDb();
    const sub: AcademicSubject = {
      id: `sub-${Date.now()}`,
      user_id: userId,
      ...input,
      verified_by_faculty: false,
    };
    raw.subjects.push(sub);
    db.commitDb();
    return sub;
  },

  updateSubjectAttendance(subjectId: string, userId: string, attendedDelta: number, totalDelta: number): AcademicSubject | null {
    const raw = db.getRawDb();
    const sub = raw.subjects.find((s) => s.id === subjectId && s.user_id === userId);
    if (!sub) return null;
    sub.attended_classes = Math.max(0, sub.attended_classes + attendedDelta);
    sub.total_classes = Math.max(sub.attended_classes, sub.total_classes + totalDelta);
    db.commitDb();
    return sub;
  },

  getAssignments(userId: string): AcademicAssignment[] {
    return db.getRawDb().assignments.filter((a) => a.user_id === userId);
  },

  createAssignment(userId: string, input: Omit<AcademicAssignment, 'id' | 'user_id'>): AcademicAssignment {
    const raw = db.getRawDb();
    const asg: AcademicAssignment = { id: `asg-${Date.now()}`, user_id: userId, ...input };
    raw.assignments.push(asg);
    db.commitDb();
    return asg;
  },

  updateAssignmentStatus(assignmentId: string, userId: string, status: AcademicAssignment['status']): AcademicAssignment | null {
    const raw = db.getRawDb();
    const asg = raw.assignments.find((a) => a.id === assignmentId && a.user_id === userId);
    if (!asg) return null;
    asg.status = status;
    db.commitDb();
    return asg;
  },

  getTimetable(userId: string): TimetableSlot[] {
    return db.getRawDb().timetable.filter((t) => t.user_id === userId);
  },

  createTimetableSlot(userId: string, input: Omit<TimetableSlot, 'id' | 'user_id'>): TimetableSlot {
    const raw = db.getRawDb();
    const slot: TimetableSlot = { id: `tt-${Date.now()}`, user_id: userId, ...input };
    raw.timetable.push(slot);
    db.commitDb();
    return slot;
  },

  getAcademicResources(userId: string): AcademicResource[] {
    return db.getRawDb().academicResources.filter((r) => r.user_id === userId);
  },

  createAcademicResource(userId: string, input: Omit<AcademicResource, 'id' | 'user_id' | 'created_at'>): AcademicResource {
    const raw = db.getRawDb();
    const res: AcademicResource = {
      id: `res-${Date.now()}`,
      user_id: userId,
      ...input,
      created_at: new Date().toISOString(),
    };
    raw.academicResources.unshift(res);
    db.commitDb();
    return res;
  },

  // --- PLACEMENTS & CAREER ---
  getPlacementDrives(institutionId?: string): PlacementDrive[] {
    const list = db.getRawDb().placementDrives;
    return institutionId ? list.filter((p) => p.institution_id === institutionId) : [...list];
  },

  createPlacementDrive(userId: string, input: Omit<PlacementDrive, 'id' | 'applicants'>): PlacementDrive {
    const raw = db.getRawDb();
    const drive: PlacementDrive = {
      id: `plc-${Date.now()}`,
      ...input,
      applicants: [],
    };
    raw.placementDrives.unshift(drive);
    db.logAudit(userId, 'Created Placement Drive', 'placement_drive', drive.id, null, { company: drive.company_name, role: drive.role_title });
    db.commitDb();
    return drive;
  },

  applyToPlacementDrive(driveId: string, userId: string): PlacementDrive | null {
    const raw = db.getRawDb();
    const drive = raw.placementDrives.find((d) => d.id === driveId);
    if (!drive) return null;
    if (!drive.applicants.some((a) => a.user_id === userId)) {
      const user = db.getProfileById(userId);
      drive.applicants.push({
        user_id: userId,
        user_name: user?.full_name || 'Student',
        stage: 'applied',
        applied_at: new Date().toISOString(),
      });
      db.commitDb();
    }
    return drive;
  },

  // --- NOTIFICATION PREFERENCES ---
  getNotificationPreferences(userId: string): NotificationPreference {
    const raw = db.getRawDb();
    const existing = raw.notificationPreferences.find((p) => p.user_id === userId);
    if (existing) return existing;
    return {
      user_id: userId,
      event_reminders: true,
      opportunity_deadlines: true,
      club_announcements: true,
      academic_alerts: true,
      placement_updates: true,
      email_digest: false,
    };
  },

  updateNotificationPreferences(userId: string, updates: Partial<NotificationPreference>): NotificationPreference {
    const raw = db.getRawDb();
    const idx = raw.notificationPreferences.findIndex((p) => p.user_id === userId);
    const merged: NotificationPreference = {
      ...this.getNotificationPreferences(userId),
      ...updates,
      user_id: userId,
    };
    if (idx === -1) raw.notificationPreferences.push(merged);
    else raw.notificationPreferences[idx] = merged;
    db.commitDb();
    return merged;
  },
};

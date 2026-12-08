'use client';

import React, { useState } from 'react';
import { CampusClub, ClubAnnouncement, ClubDiscussion, ClubMembership } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Users2, Plus, Megaphone, MessageSquare, CheckCircle2, ShieldCheck } from 'lucide-react';

interface Props {
  initialClubs: CampusClub[];
  myMemberships: ClubMembership[];
  canApproveClubs: boolean;
  canManageClubs: boolean;
  institutionId: string;
}

export function CommunitiesWorkspace({
  initialClubs,
  myMemberships,
  canApproveClubs,
  canManageClubs,
  institutionId,
}: Props) {
  const [clubs, setClubs] = useState<CampusClub[]>(initialClubs);
  const [memberships, setMemberships] = useState<ClubMembership[]>(myMemberships);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedClub, setSelectedClub] = useState<CampusClub | null>(initialClubs[0] || null);
  const [clubDetails, setClubDetails] = useState<{
    memberships: ClubMembership[];
    announcements: ClubAnnouncement[];
    discussions: ClubDiscussion[];
  } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CampusClub['category']>('Technical');
  const [description, setDescription] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [discTitle, setDiscTitle] = useState('');
  const [discBody, setDiscBody] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadClubDetails = async (club: CampusClub) => {
    setSelectedClub(club);
    const resp = await fetch(`/api/campus/clubs?clubId=${encodeURIComponent(club.id)}`);
    const json = await resp.json();
    if (json.success) {
      setClubDetails(json.data);
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    const resp = await fetch('/api/campus/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_club', name, category, description, institution_id: institutionId }),
    });
    const json = await resp.json();
    if (json.success) {
      setClubs((prev) => [json.data, ...prev]);
      setShowCreate(false);
      setName('');
      setDescription('');
      notify(json.data.status === 'approved' ? 'Club created and published!' : 'Club submitted for college admin approval.');
    }
  };

  const handleJoin = async (clubId: string) => {
    const resp = await fetch('/api/campus/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'apply_membership', clubId }),
    });
    const json = await resp.json();
    if (json.success) {
      setMemberships((prev) => [...prev, json.data]);
      notify('Membership application submitted!');
    }
  };

  const handleApproveClub = async (clubId: string) => {
    const resp = await fetch('/api/campus/clubs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve_club', clubId }),
    });
    const json = await resp.json();
    if (json.success) {
      setClubs((prev) => prev.map((c) => (c.id === clubId ? json.data : c)));
      notify('Club approved!');
    }
  };

  const handleReviewMember = async (membershipId: string, status: 'approved' | 'rejected') => {
    const resp = await fetch('/api/campus/clubs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'review_membership', membershipId, status }),
    });
    const json = await resp.json();
    if (json.success && selectedClub) {
      loadClubDetails(selectedClub);
      notify(`Member ${status}.`);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub) return;
    const resp = await fetch('/api/campus/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'announce', clubId: selectedClub.id, title: annTitle, content: annContent }),
    });
    const json = await resp.json();
    if (json.success) {
      setAnnTitle('');
      setAnnContent('');
      loadClubDetails(selectedClub);
      notify('Club announcement posted!');
    } else {
      notify(json.error || 'Cannot post announcement');
    }
  };

  const handlePostDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub) return;
    const resp = await fetch('/api/campus/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'discuss', clubId: selectedClub.id, title: discTitle, body: discBody }),
    });
    const json = await resp.json();
    if (json.success) {
      setDiscTitle('');
      setDiscBody('');
      loadClubDetails(selectedClub);
      notify('Discussion thread started!');
    }
  };

  const filteredClubs = clubs.filter((c) => categoryFilter === 'all' || c.category === categoryFilter);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl">
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Clubs &amp; Student Communities</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Discover technical, cultural, entrepreneurship, open-source, and sports chapters across institutions.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
          <Plus className="w-4 h-4 mr-1" /> Register Club
        </Button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateClub} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-emerald-500">Propose a Student Club / Chapter</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Club Name" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
              {['Technical', 'Cultural', 'Entrepreneurship', 'Coding', 'Open Source', 'Sports', 'Student Chapter', 'Department Association'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mission, focus areas, and weekly activities..." className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Submit Club</Button>
          </div>
        </form>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {['all', 'Technical', 'Coding', 'Open Source', 'Entrepreneurship', 'Cultural', 'Sports'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium border ${
              categoryFilter === cat
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
            }`}
          >
            {cat === 'all' ? 'All Communities' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clubs List */}
        <div className="space-y-3">
          {filteredClubs.map((club) => {
            const myMem = memberships.find((m) => m.club_id === club.id);
            return (
              <div
                key={club.id}
                onClick={() => loadClubDetails(club)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedClub?.id === club.id
                    ? 'bg-emerald-500/10 border-emerald-500/50'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-500">{club.category}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${club.status === 'approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-300'}`}>
                    {club.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{club.name}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">{club.institution_name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">{club.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Users2 className="w-3.5 h-3.5" /> {club.member_count} members
                  </span>
                  <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {club.status === 'pending' && canApproveClubs && (
                      <Button size="sm" variant="primary" onClick={() => handleApproveClub(club.id)}>Approve</Button>
                    )}
                    {myMem ? (
                      <span className="text-[11px] font-mono text-emerald-500 px-2 py-0.5 rounded bg-emerald-500/10">
                        {myMem.status === 'approved' ? `Joined (${myMem.role})` : 'Applied'}
                      </span>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleJoin(club.id)}>Join Club</Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Club Workspace */}
        <div className="lg:col-span-2">
          {selectedClub ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-emerald-500 font-bold">{selectedClub.category}</span>
                  <Button size="sm" variant="outline" onClick={() => loadClubDetails(selectedClub)}>
                    Load Club Activity &amp; Discussions
                  </Button>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">{selectedClub.name}</h2>
                <p className="text-xs text-slate-500 mt-1">{selectedClub.description}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Lead: <strong>{selectedClub.lead_user_name}</strong>
                  {selectedClub.faculty_advisor_name ? ` • Faculty Advisor: ${selectedClub.faculty_advisor_name}` : ''}
                </p>
              </div>

              {clubDetails ? (
                <div className="space-y-6">
                  {/* Announcements */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-emerald-500" /> Club Announcements ({clubDetails.announcements.length})
                    </h3>
                    {canManageClubs && (
                      <form onSubmit={handlePostAnnouncement} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs" />
                        <input required value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Announcement details..." className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs" />
                        <Button type="submit" size="sm" variant="primary">Post Update</Button>
                      </form>
                    )}
                    {clubDetails.announcements.map((a) => (
                      <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                        <p className="text-slate-500 mt-0.5">{a.content}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">By {a.author_name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Discussions */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-cyan-500" /> Community Discussions ({clubDetails.discussions.length})
                    </h3>
                    <form onSubmit={handlePostDiscussion} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input required value={discTitle} onChange={(e) => setDiscTitle(e.target.value)} placeholder="Topic title" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs" />
                      <input required value={discBody} onChange={(e) => setDiscBody(e.target.value)} placeholder="Ask or share with members..." className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs" />
                      <Button type="submit" size="sm" variant="outline">Start Thread</Button>
                    </form>
                    {clubDetails.discussions.map((d) => (
                      <div key={d.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">{d.title}</div>
                        <p className="text-slate-500 mt-0.5">{d.body}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">Started by {d.author_name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Roster & Membership Approvals */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-400" /> Members &amp; Volunteers ({clubDetails.memberships.length})
                    </h3>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {clubDetails.memberships.map((m) => (
                        <div key={m.id} className="py-2 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-white">{m.user_name || m.user_id}</span>
                            <span className="ml-2 text-[10px] font-mono text-slate-400 uppercase">{m.role}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${m.status === 'approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-300'}`}>
                              {m.status}
                            </span>
                            {m.status === 'pending' && canManageClubs && (
                              <>
                                <Button size="sm" variant="primary" onClick={() => handleReviewMember(m.id, 'approved')}>Accept</Button>
                                <Button size="sm" variant="ghost" onClick={() => handleReviewMember(m.id, 'rejected')}>Decline</Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-500">
                  Click &ldquo;Load Club Activity &amp; Discussions&rdquo; or select a club card to inspect announcements, discussions, and membership rosters.
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

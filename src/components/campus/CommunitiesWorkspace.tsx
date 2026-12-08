'use client';

import React, { useState } from 'react';
import { CampusClub, ClubAnnouncement, ClubDiscussion, ClubMembership } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users2, Plus } from 'lucide-react';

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
    if (json.success) setClubDetails(json.data);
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
      notify(json.data.status === 'approved' ? 'Club created.' : 'Club submitted for approval.');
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
      notify('Membership application submitted.');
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
      notify('Club approved.');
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
      notify('Announcement published.');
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
      notify('Discussion posted.');
    }
  };

  const filteredClubs = clubs.filter((c) => categoryFilter === 'all' || c.category === categoryFilter);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-main)] px-4 py-2.5 rounded-md text-xs font-medium shadow-md">
          {toast}
        </div>
      )}

      <PageHeader
        title="Communities & Clubs"
        description="Browse student chapters, apply for membership, publish club announcements, and collaborate with peers."
        actions={
          <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
            <Plus className="w-3.5 h-3.5" /> Register club
          </Button>
        }
      />

      {showCreate && (
        <Card className="p-5">
          <form onSubmit={handleCreateClub} className="space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Propose a student club</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Club name" className="ui-input" />
              <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="ui-input">
                {['Technical', 'Cultural', 'Entrepreneurship', 'Coding', 'Open Source', 'Sports', 'Student Chapter', 'Department Association'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mission and weekly activities..." className="ui-textarea" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm">Submit club</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-wrap gap-1.5">
        {['all', 'Technical', 'Coding', 'Open Source', 'Entrepreneurship', 'Cultural', 'Sports'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
              categoryFilter === cat
                ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-transparent'
                : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {cat === 'all' ? 'All communities' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2.5">
          {filteredClubs.map((club) => {
            const myMem = memberships.find((m) => m.club_id === club.id);
            const active = selectedClub?.id === club.id;
            return (
              <div
                key={club.id}
                onClick={() => loadClubDetails(club)}
                className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-medium text-[var(--accent)]">{club.category}</span>
                  <Badge variant={club.status === 'approved' ? 'success' : 'warning'} size="sm">{club.status}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">{club.name}</h3>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{club.institution_name}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-2 line-clamp-2">{club.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] inline-flex items-center gap-1">
                    <Users2 className="w-3.5 h-3.5" /> {club.member_count}
                  </span>
                  <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {club.status === 'pending' && canApproveClubs && (
                      <Button size="sm" variant="primary" onClick={() => handleApproveClub(club.id)}>Approve</Button>
                    )}
                    {myMem ? (
                      <Badge variant="default" size="sm">{myMem.status === 'approved' ? myMem.role : 'Applied'}</Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleJoin(club.id)}>Join</Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          {selectedClub && (
            <Card>
              <CardHeader>
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">{selectedClub.category}</p>
                  <CardTitle className="text-base mt-0.5">{selectedClub.name}</CardTitle>
                </div>
                <Button size="sm" variant="outline" onClick={() => loadClubDetails(selectedClub)}>
                  Load activity
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-xs text-[var(--text-secondary)] space-y-1">
                  <p>{selectedClub.description}</p>
                  <p>Lead: <strong className="text-[var(--text-main)]">{selectedClub.lead_user_name}</strong></p>
                </div>

                {clubDetails ? (
                  <div className="space-y-6">
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Announcements ({clubDetails.announcements.length})
                      </h3>
                      {canManageClubs && (
                        <form onSubmit={handlePostAnnouncement} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Title" className="ui-input text-xs" />
                          <input required value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Details..." className="ui-input text-xs" />
                          <Button type="submit" size="sm" variant="primary">Post update</Button>
                        </form>
                      )}
                      {clubDetails.announcements.map((a) => (
                        <div key={a.id} className="p-3 rounded-md bg-[var(--bg-page)] border border-[var(--border)] text-xs">
                          <p className="font-semibold text-[var(--text-main)]">{a.title}</p>
                          <p className="text-[var(--text-secondary)] mt-0.5">{a.content}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-1">By {a.author_name}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Discussions ({clubDetails.discussions.length})
                      </h3>
                      <form onSubmit={handlePostDiscussion} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input required value={discTitle} onChange={(e) => setDiscTitle(e.target.value)} placeholder="Topic" className="ui-input text-xs" />
                        <input required value={discBody} onChange={(e) => setDiscBody(e.target.value)} placeholder="Message..." className="ui-input text-xs" />
                        <Button type="submit" size="sm" variant="outline">Start thread</Button>
                      </form>
                      {clubDetails.discussions.map((d) => (
                        <div key={d.id} className="p-3 rounded-md bg-[var(--bg-page)] border border-[var(--border)] text-xs">
                          <p className="font-semibold text-[var(--text-main)]">{d.title}</p>
                          <p className="text-[var(--text-secondary)] mt-0.5">{d.body}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-1">Started by {d.author_name}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Members ({clubDetails.memberships.length})
                      </h3>
                      <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-md">
                        {clubDetails.memberships.map((m) => (
                          <div key={m.id} className="px-3 py-2 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-medium text-[var(--text-main)]">{m.user_name || m.user_id}</span>
                              <span className="ml-2 text-[11px] text-[var(--text-secondary)] capitalize">{m.role}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={m.status === 'approved' ? 'success' : 'warning'} size="sm">{m.status}</Badge>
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
                  <p className="text-xs text-[var(--text-secondary)]">
                    Select &ldquo;Load activity&rdquo; to inspect club announcements, discussions, and member roster.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

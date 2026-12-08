'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Share2, Edit3, Check } from 'lucide-react';

interface Props {
  isOwner: boolean;
  portfolioUrl: string;
  exportPayload: any;
  initialProfile: {
    headline?: string;
    bio?: string;
    skills: string[];
    interests: string[];
    github_url?: string;
    linkedin_url?: string;
    is_public: boolean;
  };
}

export function PortfolioClientActions({ isOwner, portfolioUrl, exportPayload, initialProfile }: Props) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [headline, setHeadline] = useState(initialProfile.headline || '');
  const [bio, setBio] = useState(initialProfile.bio || '');
  const [skillsText, setSkillsText] = useState(initialProfile.skills.join(', '));
  const [github, setGithub] = useState(initialProfile.github_url || '');
  const [linkedin, setLinkedin] = useState(initialProfile.linkedin_url || '');
  const [isPublic, setIsPublic] = useState(initialProfile.is_public);
  const [saving, setSaving] = useState(false);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin + portfolioUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus-crew-portfolio-${exportPayload.handle || 'student'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch('/api/campus/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline,
          bio,
          skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
          github_url: github,
          linkedin_url: linkedin,
          is_public: isPublic,
        }),
      });
      if (r.ok) {
        setEditing(false);
        window.location.reload();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={handleShare}>
          {copied ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 mr-1" />}
          {copied ? 'Link Copied' : 'Share Portfolio'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Download className="w-3.5 h-3.5 mr-1" /> Print / Save PDF Resume
        </Button>
        <Button size="sm" variant="outline" onClick={handleDownloadJson}>
          Export Portfolio JSON
        </Button>
        {isOwner && (
          <Button size="sm" variant="primary" onClick={() => setEditing(!editing)}>
            <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit Profile &amp; Privacy
          </Button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-emerald-500/40 space-y-3 text-xs">
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Professional Headline" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800" />
          <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800" />
          <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma-separated)" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="GitHub URL" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800" />
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="LinkedIn URL" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800" />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-emerald-500" />
            <span>Make portfolio publicly discoverable</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button type="submit" size="sm" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</Button>
          </div>
        </form>
      )}
    </div>
  );
}

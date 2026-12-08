'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
          {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Share2 className="w-3.5 h-3.5" />}
          {copied ? 'Link copied' : 'Share portfolio'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Download className="w-3.5 h-3.5" /> Print / Save PDF
        </Button>
        <Button size="sm" variant="outline" onClick={handleDownloadJson}>
          Export JSON
        </Button>
        {isOwner && (
          <Button size="sm" variant="primary" onClick={() => setEditing(!editing)}>
            <Edit3 className="w-3.5 h-3.5" /> Edit profile
          </Button>
        )}
      </div>

      {editing && (
        <Card className="p-4">
          <form onSubmit={handleSave} className="space-y-3 text-xs">
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Professional headline" className="ui-input" />
            <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" className="ui-textarea" />
            <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma-separated)" className="ui-input" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="GitHub URL" className="ui-input" />
              <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="LinkedIn URL" className="ui-input" />
            </div>
            <label className="flex items-center gap-2 text-[var(--text-main)]">
              <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-[var(--primary)]" />
              <span>Make portfolio publicly discoverable</span>
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              <Button type="submit" size="sm" variant="primary" isLoading={saving}>Save</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}

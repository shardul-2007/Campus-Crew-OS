'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Calendar, Users, Building, Bell, ArrowRight, Loader2 } from 'lucide-react';

interface SearchResult {
  type: 'event' | 'crew' | 'college' | 'announcement';
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        if (json.success) {
          setResults(json.results || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (url: string) => {
    setOpen(false);
    setQuery('');
    router.push(url);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global workspace search"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/50"
    >
      <div className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden">
        <div className="flex items-center px-3.5 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
          <input
            type="text"
            autoFocus
            aria-label="Search events, members, colleges, announcements"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, members, colleges, announcements..."
            className="w-full py-3 px-3 bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)] text-sm focus:outline-none border-0"
          />
          {loading && <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin mr-2" />}
          <button
            type="button"
            aria-label="Close search dialog"
            onClick={() => setOpen(false)}
            className="text-[11px] font-mono px-1.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--text-secondary)] rounded border border-[var(--border)]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5 divide-y divide-[var(--border)]">
          {results.length > 0 ? (
            results.map((item) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(item.url)}
                className="w-full flex items-center justify-between p-2.5 rounded-md text-left hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded bg-[var(--bg-page)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)]">
                    {item.type === 'event' && <Calendar className="w-3.5 h-3.5" />}
                    {item.type === 'crew' && <Users className="w-3.5 h-3.5" />}
                    {item.type === 'college' && <Building className="w-3.5 h-3.5" />}
                    {item.type === 'announcement' && <Bell className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-main)]">{item.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
              </button>
            ))
          ) : query.trim() ? (
            !loading && (
              <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
                No matching results found for &quot;{query}&quot;.
              </div>
            )
          ) : (
            <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
              Type to search across events, students, colleges, and announcements.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

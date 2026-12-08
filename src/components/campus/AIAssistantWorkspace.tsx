'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Send } from 'lucide-react';

export function AIAssistantWorkspace() {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; mode?: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setPrompt('');
    setLoading(true);
    try {
      const r = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text }),
      });
      const j = await r.json();
      if (j.success) {
        setMessages((prev) => [...prev, { role: 'assistant', text: j.data.reply, mode: j.data.mode }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: j.error || 'Assistant unavailable.' }]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Campus Assistant"
        description="Context-aware assistant scoped strictly to your authorized records. Works with optional external LLMs or built-in campus context mode."
      />

      <div className="flex flex-wrap gap-2">
        {[
          'Summarize my verified achievements for my resume',
          'Recommend opportunities matching my skills',
          'Review my pending academic assignments & roadmap',
          'Show upcoming campus events and clubs',
        ].map((q) => (
          <button
            key={q}
            onClick={() => sendPrompt(q)}
            className="px-3 py-1.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs text-[var(--text-main)] text-left"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="p-4 space-y-4 min-h-[320px] flex flex-col justify-between">
        <div className="space-y-3 overflow-y-auto max-h-[420px]">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
              Select a prompt above or enter a question below.
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-md text-xs whitespace-pre-wrap leading-relaxed border ${
                  m.role === 'user'
                    ? 'bg-[var(--info-bg)] border-[var(--info-border)] ml-8 text-[var(--text-main)]'
                    : 'bg-[var(--bg-page)] border-[var(--border)] mr-8 text-[var(--text-main)]'
                }`}
              >
                <div className="flex justify-between mb-1 text-[11px] font-mono text-[var(--text-secondary)]">
                  <span>{m.role === 'user' ? 'You' : 'Assistant'}</span>
                  {m.mode && <span>{m.mode}</span>}
                </div>
                {m.text}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(prompt);
          }}
          className="flex gap-2 pt-3 border-t border-[var(--border)]"
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about activities, eligibility, resume summary, or academics..."
            className="ui-input text-xs flex-1"
          />
          <Button type="submit" size="sm" variant="primary" isLoading={loading}>
            <Send className="w-3.5 h-3.5" /> Ask
          </Button>
        </form>
      </Card>
    </div>
  );
}

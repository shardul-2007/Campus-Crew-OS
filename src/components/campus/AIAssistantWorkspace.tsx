'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Send, Bot } from 'lucide-react';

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
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-emerald-500" />
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">AI Campus Assistant</h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Optional configurable LLM assistant grounded strictly in your authorized Campus Crew OS records (rate-limited, zero restricted data exposure, works offline with built-in context advisor).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            'Summarize my verified achievements for my resume',
            'Recommend opportunities matching my skills',
            'Review my pending academic assignments & roadmap',
            'Show upcoming campus events and clubs',
          ].map((q) => (
            <button
              key={q}
              onClick={() => sendPrompt(q)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-xs text-left"
            >
              <Sparkles className="w-3 h-3 inline mr-1 text-emerald-500" />
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 min-h-[300px] flex flex-col justify-between">
        <div className="space-y-3 overflow-y-auto max-h-[420px]">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400">
              Select a quick prompt above or ask a question below.
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emerald-500/15 border border-emerald-500/30 ml-8'
                    : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 mr-8'
                }`}
              >
                <div className="flex justify-between mb-1 text-[10px] font-mono uppercase text-slate-400">
                  <span>{m.role === 'user' ? 'You' : 'Campus Assistant'}</span>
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
          className="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-800"
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about activities, eligibility, resume bullets, or academic planning..."
            className="flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs"
          />
          <Button type="submit" size="sm" variant="primary" disabled={loading}>
            <Send className="w-3.5 h-3.5 mr-1" /> {loading ? 'Thinking...' : 'Ask'}
          </Button>
        </form>
      </div>
    </div>
  );
}

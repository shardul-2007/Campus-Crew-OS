'use client';

import React, { useState } from 'react';
import { AcademicSubject, AcademicAssignment, TimetableSlot, AcademicResource } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Plus, Clock } from 'lucide-react';

interface Props {
  initialSubjects: AcademicSubject[];
  initialAssignments: AcademicAssignment[];
  initialTimetable: TimetableSlot[];
  initialResources: AcademicResource[];
}

export function AcademicsWorkspace({
  initialSubjects,
  initialAssignments,
  initialTimetable,
  initialResources,
}: Props) {
  const [subjects, setSubjects] = useState<AcademicSubject[]>(initialSubjects);
  const [assignments, setAssignments] = useState<AcademicAssignment[]>(initialAssignments);
  const [timetable] = useState<TimetableSlot[]>(initialTimetable);
  const [resources, setResources] = useState<AcademicResource[]>(initialResources);
  const [tab, setTab] = useState<'subjects' | 'assignments' | 'timetable' | 'resources'>('subjects');

  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDue, setAsgDue] = useState('2026-12-20');
  const [resTitle, setResTitle] = useState('');
  const [resNotes, setResNotes] = useState('');

  const handleMarkAttendance = async (subjectId: string, present: boolean) => {
    const r = await fetch('/api/campus/academics', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_attendance', subjectId, present }),
    });
    const j = await r.json();
    if (j.success) setSubjects((prev) => prev.map((s) => (s.id === subjectId ? j.data : s)));
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/academics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_subject', code: subCode, name: subName }),
    });
    const j = await r.json();
    if (j.success) {
      setSubjects((prev) => [...prev, j.data]);
      setSubCode('');
      setSubName('');
    }
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const subj = subjects[0];
    const r = await fetch('/api/campus/academics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_assignment',
        subject_id: subj?.id || 'general',
        subject_code: subj?.code || 'GEN',
        title: asgTitle,
        due_date: asgDue,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setAssignments((prev) => [...prev, j.data]);
      setAsgTitle('');
    }
  };

  const handleToggleAssignment = async (assignmentId: string, status: AcademicAssignment['status']) => {
    const r = await fetch('/api/campus/academics', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_assignment', assignmentId, status }),
    });
    const j = await r.json();
    if (j.success) setAssignments((prev) => prev.map((a) => (a.id === assignmentId ? j.data : a)));
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/academics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_resource', title: resTitle, notes: resNotes, subject_code: subjects[0]?.code || 'GENERAL' }),
    });
    const j = await r.json();
    if (j.success) {
      setResources((prev) => [j.data, ...prev]);
      setResTitle('');
      setResNotes('');
    }
  };

  const avgAttendance =
    subjects.length > 0
      ? Math.round(
          subjects.reduce((acc, s) => acc + (s.total_classes > 0 ? (s.attended_classes / s.total_classes) * 100 : 100), 0) /
            subjects.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academics"
        description="Manage subjects, class attendance, assignments, weekly timetable, and study resources."
        actions={
          <div className="inline-flex bg-[var(--bg-subtle)] p-0.5 rounded-md border border-[var(--border)] text-xs">
            {(['subjects', 'assignments', 'timetable', 'resources'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-2.5 py-1 rounded font-medium capitalize ${
                  tab === t ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Active subjects</p>
          <p className="text-xl font-semibold text-[var(--text-main)] mt-1 tabular-nums">{subjects.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Average attendance</p>
          <p className="text-xl font-semibold text-[var(--success)] mt-1 tabular-nums">{avgAttendance}%</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Pending assignments</p>
          <p className="text-xl font-semibold text-[var(--warning)] mt-1 tabular-nums">
            {assignments.filter((a) => a.status === 'pending' || a.status === 'in_progress').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Study resources</p>
          <p className="text-xl font-semibold text-[var(--text-main)] mt-1 tabular-nums">{resources.length}</p>
        </Card>
      </div>

      {tab === 'subjects' && (
        <div className="space-y-4">
          <Card className="p-3">
            <form onSubmit={handleAddSubject} className="flex flex-col sm:flex-row gap-2 text-xs">
              <input required value={subCode} onChange={(e) => setSubCode(e.target.value)} placeholder="Course code (e.g. CS401)" className="ui-input sm:w-44 font-mono text-xs" />
              <input required value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Subject name" className="ui-input flex-1 text-xs" />
              <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Add subject</Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((s) => {
              const pct = s.total_classes > 0 ? Math.round((s.attended_classes / s.total_classes) * 100) : 100;
              return (
                <Card key={s.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[var(--accent)]">{s.code}</span>
                    <span className="text-[var(--text-secondary)]">Sem {s.semester} · {s.credits} credits</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-main)]">{s.name}</h3>
                    <p className="text-[var(--text-secondary)] mt-0.5">{s.instructor}</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-[var(--text-secondary)]">Attendance ({s.attended_classes}/{s.total_classes})</span>
                      <span className={pct >= 75 ? 'text-[var(--success)] font-semibold' : 'text-[var(--danger)] font-semibold'}>{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                      <div className={`h-full ${pct >= 75 ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => handleMarkAttendance(s.id, true)}>+ Present</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleMarkAttendance(s.id, false)}>+ Absent</Button>
                    </div>
                    {s.verified_by_faculty && s.internal_marks !== undefined && (
                      <Badge variant="success" size="sm">{s.internal_marks}/{s.max_marks} ({s.grade})</Badge>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-4">
          <Card className="p-3">
            <form onSubmit={handleAddAssignment} className="flex flex-col sm:flex-row gap-2 text-xs">
              <input required value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Assignment title..." className="ui-input flex-1 text-xs" />
              <input type="date" value={asgDue} onChange={(e) => setAsgDue(e.target.value)} className="ui-input sm:w-40 text-xs" />
              <Button type="submit" size="sm" variant="primary">Add assignment</Button>
            </form>
          </Card>

          <Card className="divide-y divide-[var(--border)]">
            {assignments.map((a) => (
              <div key={a.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono font-semibold text-[var(--accent)] mr-2">{a.subject_code}</span>
                  <span className="font-medium text-[var(--text-main)]">{a.title}</span>
                  <p className="text-[var(--text-secondary)] mt-0.5 inline-flex items-center gap-1 ml-2">
                    <Clock className="w-3 h-3" /> Due {a.due_date}
                  </p>
                </div>
                <select
                  value={a.status}
                  onChange={(e) => handleToggleAssignment(a.id, e.target.value as any)}
                  className="h-8 px-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] font-mono text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="submitted">Submitted</option>
                  <option value="graded">Graded</option>
                </select>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {timetable.map((slot) => (
            <Card key={slot.id} className="p-4 text-xs space-y-1">
              <div className="flex justify-between font-mono text-[var(--accent)] font-medium">
                <span>{slot.day}</span>
                <span>{slot.start_time} – {slot.end_time}</span>
              </div>
              <p className="font-semibold text-sm text-[var(--text-main)]">{slot.subject_name}</p>
              <p className="text-[var(--text-secondary)]">{slot.subject_code} · Room {slot.room}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <Card className="p-4">
            <form onSubmit={handleAddResource} className="space-y-2.5 text-xs">
              <input required value={resTitle} onChange={(e) => setResTitle(e.target.value)} placeholder="Study note or resource title" className="ui-input text-xs" />
              <textarea rows={2} value={resNotes} onChange={(e) => setResNotes(e.target.value)} placeholder="Summary or revision notes..." className="ui-textarea text-xs" />
              <Button type="submit" size="sm" variant="primary">Save note</Button>
            </form>
          </Card>

          <Card className="divide-y divide-[var(--border)]">
            {resources.map((r) => (
              <div key={r.id} className="p-4 text-xs">
                <Badge variant="outline" size="sm">{r.subject_code} · {r.resource_type}</Badge>
                <h4 className="font-semibold text-sm text-[var(--text-main)] mt-1">{r.title}</h4>
                {r.notes && <p className="text-[var(--text-secondary)] mt-0.5">{r.notes}</p>}
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}

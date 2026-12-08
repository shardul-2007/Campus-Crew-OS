'use client';

import React, { useState } from 'react';
import { AcademicSubject, AcademicAssignment, TimetableSlot, AcademicResource } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { GraduationCap, Plus, Calendar, BookOpen, CheckCircle2, Clock } from 'lucide-react';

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
  const [timetable, setTimetable] = useState<TimetableSlot[]>(initialTimetable);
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
    if (j.success) {
      setSubjects((prev) => prev.map((s) => (s.id === subjectId ? j.data : s)));
    }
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
    if (j.success) {
      setAssignments((prev) => prev.map((a) => (a.id === assignmentId ? j.data : a)));
    }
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
          (subjects.reduce((acc, s) => acc + (s.total_classes > 0 ? (s.attended_classes / s.total_classes) * 100 : 100), 0) /
            subjects.length)
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Academic Workspace</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Semester subjects, attendance tracker, assignments, weekly timetable, and study resources. Official marks show only when faculty-verified.
          </p>
        </div>

        <div className="flex bg-slate-200 dark:bg-slate-900 p-1 rounded-lg border border-slate-300 dark:border-slate-800 text-xs overflow-x-auto">
          {(['subjects', 'assignments', 'timetable', 'resources'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1 rounded-md font-semibold capitalize ${
                tab === t ? 'bg-emerald-500 text-black' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-slate-400">Active Subjects</span>
          <div className="text-2xl font-black font-mono mt-1">{subjects.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-emerald-500">Avg Attendance</span>
          <div className="text-2xl font-black font-mono text-emerald-500 mt-1">{avgAttendance}%</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-amber-500">Pending Assignments</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">
            {assignments.filter((a) => a.status === 'pending' || a.status === 'in_progress').length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-cyan-500">Study Resources</span>
          <div className="text-2xl font-black font-mono text-cyan-500 mt-1">{resources.length}</div>
        </div>
      </div>

      {tab === 'subjects' && (
        <div className="space-y-4">
          <form onSubmit={handleAddSubject} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2 text-xs">
            <input required value={subCode} onChange={(e) => setSubCode(e.target.value)} placeholder="Course Code (e.g. CS401)" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 font-mono" />
            <input required value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Subject Name" className="flex-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5 mr-1" /> Add Subject</Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((s) => {
              const pct = s.total_classes > 0 ? Math.round((s.attended_classes / s.total_classes) * 100) : 100;
              return (
                <div key={s.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-500">{s.code}</span>
                    <span className="text-slate-400">Sem {s.semester} • {s.credits} Cr</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{s.name}</h3>
                  <p className="text-slate-500">{s.instructor}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between font-mono">
                      <span>Attendance: {s.attended_classes}/{s.total_classes}</span>
                      <span className={pct >= 75 ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${pct >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => handleMarkAttendance(s.id, true)}>+ Present</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleMarkAttendance(s.id, false)}>+ Absent</Button>
                    </div>
                    {s.verified_by_faculty && s.internal_marks !== undefined && (
                      <span className="font-mono text-emerald-500 font-bold">
                        {s.internal_marks}/{s.max_marks} ({s.grade})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-4">
          <form onSubmit={handleAddAssignment} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2 text-xs">
            <input required value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Assignment title..." className="flex-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="date" value={asgDue} onChange={(e) => setAsgDue(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <Button type="submit" size="sm" variant="primary">Add Assignment</Button>
          </form>

          <div className="space-y-2.5">
            {assignments.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono text-emerald-500 font-bold mr-2">{a.subject_code}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{a.title}</span>
                  <p className="text-slate-400 mt-0.5 flex items-center gap-1"><Clock className="w-3 h-3" /> Due: {a.due_date}</p>
                </div>
                <select
                  value={a.status}
                  onChange={(e) => handleToggleAssignment(a.id, e.target.value as any)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="submitted">Submitted</option>
                  <option value="graded">Graded</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {timetable.map((slot) => (
            <div key={slot.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <div className="flex justify-between font-mono text-emerald-500 font-bold">
                <span>{slot.day}</span>
                <span>{slot.start_time} - {slot.end_time}</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-sm">{slot.subject_name}</div>
              <div className="text-slate-400">{slot.subject_code} • Room {slot.room}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <form onSubmit={handleAddResource} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <input required value={resTitle} onChange={(e) => setResTitle(e.target.value)} placeholder="Study Note / Resource Title" className="w-full px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <textarea rows={2} value={resNotes} onChange={(e) => setResNotes(e.target.value)} placeholder="Key summary or revision points..." className="w-full px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <Button type="submit" size="sm" variant="primary">Save Note</Button>
          </form>

          <div className="space-y-2.5">
            {resources.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-mono text-[10px] text-emerald-500 font-bold uppercase">{r.subject_code} • {r.resource_type}</span>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{r.title}</h4>
                {r.notes && <p className="text-slate-500 mt-1">{r.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

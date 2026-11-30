'use client';
import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

type Q = { text: string; options: string[]; correct: number };
type L = { title: string; content: string; quiz: Q[] };
const blankL = (): L => ({ title: '', content: '', quiz: [] });
const inp = 'w-full border rounded-lg px-3 py-2 bg-background text-sm';

export default function CreateCoursePage() {
  const [title, setTitle] = useState('');
  const [short, setShort] = useState('');
  const [category, setCategory] = useState('General');
  const [level, setLevel] = useState('ALL_LEVELS');
  const [lessons, setLessons] = useState<L[]>([blankL()]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upL = (i: number, patch: Partial<L>) => setLessons(lessons.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  const upQ = (i: number, qi: number, patch: Partial<Q>) => upL(i, { quiz: lessons[i].quiz.map((q, k) => (k === qi ? { ...q, ...patch } : q)) });

  async function publish() {
    setBusy(true); setErr('');
    const r = await fetch('/api/instructor/courses', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, shortDescription: short, description: short, category, level, isFree: true, lessons }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(d.error || 'Could not publish'); return; }
    window.location.href = '/instructor';
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-display font-bold">Create course</h1>
        <div className="space-y-3">
          <input className={inp} placeholder="Course title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className={inp} rows={3} placeholder="Short description" value={short} onChange={(e) => setShort(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input className={inp} placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
            <select className={inp} value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="ALL_LEVELS">All levels</option><option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option>
            </select>
          </div>
          <p className="text-xs text-muted-foreground">Courses are free for now. Paid courses need payments set up.</p>
        </div>

        <h2 className="font-semibold">Lessons</h2>
        {lessons.map((l, i) => (
          <div key={i} className="border rounded-xl p-4 space-y-3">
            <div className="flex gap-2">
              <input className={inp} placeholder={`Lesson ${i + 1} title`} value={l.title} onChange={(e) => upL(i, { title: e.target.value })} />
              {lessons.length > 1 && <button onClick={() => setLessons(lessons.filter((_, k) => k !== i))} className="text-xs text-red-500 px-2">Remove</button>}
            </div>
            <textarea className={inp} rows={5} placeholder="Lesson text" value={l.content} onChange={(e) => upL(i, { content: e.target.value })} />
            {l.quiz.map((q, qi) => (
              <div key={qi} className="border rounded-lg p-3 space-y-2">
                <input className={inp} placeholder="Question" value={q.text} onChange={(e) => upQ(i, qi, { text: e.target.value })} />
                {q.options.map((o, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input type="radio" name={`c-${i}-${qi}`} checked={q.correct === oi} onChange={() => upQ(i, qi, { correct: oi })} />
                    <input className={inp} placeholder={`Option ${oi + 1}`} value={o} onChange={(e) => upQ(i, qi, { options: q.options.map((x, k) => (k === oi ? e.target.value : x)) })} />
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">Select the circle next to the correct option.</p>
              </div>
            ))}
            <button onClick={() => upL(i, { quiz: [...l.quiz, { text: '', options: ['', '', '', ''], correct: 0 }] })} className="text-sm text-primary">+ Add quiz question</button>
          </div>
        ))}
        <button onClick={() => setLessons([...lessons, blankL()])} className="text-sm text-primary">+ Add lesson</button>
        {err && <p className="text-sm text-red-500">{err}</p>}
        <div><button onClick={publish} disabled={busy} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground disabled:opacity-60">{busy ? 'Publishing…' : 'Publish course'}</button></div>
      </div>
    </DashboardLayout>
  );
}

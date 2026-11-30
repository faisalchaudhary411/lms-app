'use client';
import { useState } from 'react';
import Link from 'next/link';

type Lesson = { id: string; title: string; content: string | null; quiz: null | { id: string; passingScore: number; questions: { id: string; text: string; options: { id: string; text: string }[] }[] } };

export function LearnClient({ slug, title, lessons, doneInit }: { slug: string; title: string; lessons: Lesson[]; doneInit: string[] }) {
  const [idx, setIdx] = useState(Math.max(0, lessons.findIndex((l) => !doneInit.includes(l.id))));
  const [done, setDone] = useState<string[]>(doneInit);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [res, setRes] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const lesson = lessons[idx];
  const pct = lessons.length ? Math.round((done.length / lessons.length) * 100) : 0;

  async function complete() {
    setBusy(true);
    const r = await fetch('/api/lessons/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lessonId: lesson.id, position: 0, isCompleted: true }) });
    setBusy(false);
    if (r.ok) { setDone((d) => (d.includes(lesson.id) ? d : [...d, lesson.id])); setRes(null); if (idx < lessons.length - 1) setIdx(idx + 1); }
  }
  async function submitQuiz() {
    if (!lesson.quiz) return;
    setBusy(true);
    const r = await fetch('/api/quizzes/attempt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quizId: lesson.quiz.id, timeTaken: 0, answers: lesson.quiz.questions.map((q) => ({ questionId: q.id, answer: ans[q.id] || '' })) }) });
    setBusy(false);
    setRes(await r.json());
  }
  const quizOk = !lesson.quiz || res?.isPassed;

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      <aside className="lg:col-span-1 border rounded-xl p-4 h-fit">
        <p className="font-semibold text-sm mb-1">{title}</p>
        <div className="h-2 bg-secondary rounded-full mb-1"><div className="h-2 bg-primary rounded-full" style={{ width: pct + '%' }} /></div>
        <p className="text-xs text-muted-foreground mb-3">{pct}% complete</p>
        <ol className="space-y-1">
          {lessons.map((l, i) => (
            <li key={l.id}><button onClick={() => { setIdx(i); setRes(null); }} className={`w-full text-left text-sm px-2 py-1.5 rounded ${i === idx ? 'bg-primary/10 text-primary' : ''}`}>{done.includes(l.id) ? '✓ ' : ''}{l.title}</button></li>
          ))}
        </ol>
      </aside>
      <section className="lg:col-span-3 border rounded-xl p-5 space-y-4 min-w-0">
        <h1 className="text-2xl font-display font-bold">{lesson.title}</h1>
        <p className="leading-relaxed whitespace-pre-line">{lesson.content}</p>
        {lesson.quiz && (
          <div className="space-y-4 border-t pt-4">
            <h2 className="font-semibold">Quick quiz</h2>
            {lesson.quiz.questions.map((q) => (
              <div key={q.id}>
                <p className="text-sm font-medium mb-1">{q.text}</p>
                {q.options.map((o) => (
                  <label key={o.id} className="flex items-center gap-2 text-sm py-0.5"><input type="radio" name={q.id} checked={ans[q.id] === o.id} onChange={() => setAns({ ...ans, [q.id]: o.id })} />{o.text}</label>
                ))}
              </div>
            ))}
            <button onClick={submitQuiz} disabled={busy} className="px-4 py-2 rounded-lg border">Submit quiz</button>
            {res && (res.error ? <p className="text-sm text-red-500">{res.error}</p> : <p className={`text-sm ${res.isPassed ? 'text-emerald-600' : 'text-red-500'}`}>Score {res.score}% — {res.isPassed ? 'passed' : `need ${res.passingScore}% to pass, try again`}</p>)}
          </div>
        )}
        <button onClick={complete} disabled={busy || !quizOk} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground disabled:opacity-50">
          {done.includes(lesson.id) ? 'Next' : 'Mark complete'}
        </button>
        {pct === 100 && <p className="text-sm">Course complete! <Link href="/dashboard/certificates" className="text-primary underline">View your certificate</Link></p>}
      </section>
    </div>
  );
}

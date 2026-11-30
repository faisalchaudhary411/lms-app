import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { getStats } from '@/lib/stats';
export const metadata = { title: 'Analytics' };
export default async function P() {
  const { uid } = await authed();
  const s = await getStats(uid);
  const counts: Record<string, number> = {};
  const rows = await prisma.lessonProgress.findMany({ where: { userId: uid, isCompleted: true, completedAt: { gte: new Date(Date.now() - 14 * 86400000) } }, select: { completedAt: true } }).catch(() => []);
  rows.forEach((r: any) => { const k = r.completedAt.toISOString().slice(5, 10); counts[k] = (counts[k] || 0) + 1; });
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); return d.toISOString().slice(5, 10); });
  const max = Math.max(1, ...days.map((d) => counts[d] || 0));
  return (
    <Page title="Learning analytics">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4"><Tile l="Lessons done" v={s.lessons} /><Tile l="Courses done" v={s.completed} /><Tile l="Quizzes passed" v={`${s.passed}/${s.attempts}`} /><Tile l="Avg quiz score" v={s.attempts ? s.avgScore + '%' : '—'} /></div>
      <div><p className="text-sm font-medium mb-2">Lessons completed, last 14 days</p>
        <div className="flex items-end gap-1 h-32">{days.map((d) => <div key={d} className="flex-1 bg-primary/80 rounded-t" title={`${d}: ${counts[d] || 0}`} style={{ height: ((counts[d] || 0) / max) * 100 + '%', minHeight: 2 }} />)}</div>
      </div>
      <div><p className="text-sm font-medium mb-2">Progress by course</p>
        {s.enrollments.length ? s.enrollments.map((e: any) => (
          <div key={e.id} className="mb-3"><div className="flex justify-between text-sm"><span className="truncate">{e.course.title}</span><span>{Math.round(e.progress)}%</span></div><div className="h-2 bg-secondary rounded-full"><div className="h-2 bg-primary rounded-full" style={{ width: e.progress + '%' }} /></div></div>
        )) : <Empty>Enroll in a course to see progress here.</Empty>}
      </div>
    </Page>
  );
}

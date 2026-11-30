import { prisma } from '@/lib/prisma';

export async function getStats(userId: string) {
  const [progress, attempts, enrollments, certs] = await Promise.all([
    prisma.lessonProgress.findMany({ where: { userId, isCompleted: true }, select: { completedAt: true, lessonId: true } }),
    prisma.quizAttempt.findMany({ where: { userId }, select: { score: true, isPassed: true } }),
    prisma.enrollment.findMany({ where: { userId }, include: { course: { select: { title: true, slug: true } } } }),
    prisma.certificate.count({ where: { userId } }),
  ]);
  const days = new Set<string>(progress.filter((p) => p.completedAt).map((p) => p.completedAt!.toISOString().slice(0, 10)));
  const day = (d: Date) => d.toISOString().slice(0, 10);
  let current = 0;
  const cur = new Date();
  if (!days.has(day(cur))) cur.setDate(cur.getDate() - 1);
  while (days.has(day(cur))) { current++; cur.setDate(cur.getDate() - 1); }
  const sorted = Array.from(days).sort();
  let longest = 0, run = 0, prev: Date | null = null;
  for (const s of sorted) {
    const d = new Date(s);
    run = prev && (d.getTime() - prev.getTime()) / 86400000 === 1 ? run + 1 : 1;
    longest = Math.max(longest, run); prev = d;
  }
  const passed = attempts.filter((a) => a.isPassed).length;
  const avgScore = attempts.length ? Math.round(attempts.reduce((n, a) => n + a.score, 0) / attempts.length) : 0;
  return {
    lessons: progress.length, days, current, longest, attempts: attempts.length, passed, avgScore,
    enrolled: enrollments.length, completed: enrollments.filter((e) => e.isCompleted).length, certs, enrollments,
    xp: progress.length * 10 + passed * 25,
  };
}

export const BADGES = [
  { id: 'first', icon: '🌱', name: 'First Step', desc: 'Complete your first lesson', test: (s: any) => s.lessons >= 1, val: (s: any) => [s.lessons, 1] },
  { id: 'ten', icon: '📚', name: 'Bookworm', desc: 'Complete 10 lessons', test: (s: any) => s.lessons >= 10, val: (s: any) => [s.lessons, 10] },
  { id: 'quiz', icon: '🧠', name: 'Quiz Passer', desc: 'Pass a quiz', test: (s: any) => s.passed >= 1, val: (s: any) => [s.passed, 1] },
  { id: 'course', icon: '🏁', name: 'Finisher', desc: 'Complete a course', test: (s: any) => s.completed >= 1, val: (s: any) => [s.completed, 1] },
  { id: 'cert', icon: '🎓', name: 'Certified', desc: 'Earn a certificate', test: (s: any) => s.certs >= 1, val: (s: any) => [s.certs, 1] },
  { id: 'streak3', icon: '🔥', name: 'On Fire', desc: 'Learn 3 days in a row', test: (s: any) => s.longest >= 3, val: (s: any) => [s.longest, 3] },
  { id: 'multi', icon: '🧭', name: 'Explorer', desc: 'Enroll in 3 courses', test: (s: any) => s.enrolled >= 3, val: (s: any) => [s.enrolled, 3] },
];

import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export async function MyCoursesList({ userId }: { userId?: string }) {
  const list = userId ? await prisma.enrollment.findMany({ where: { userId }, orderBy: { lastAccessedAt: 'desc' }, include: { course: true } }).catch(() => []) : [];
  if (!list.length) return (
    <div className="border rounded-2xl p-10 text-center text-muted-foreground">
      You have not enrolled in any course yet. <Link href="/courses" className="text-primary underline">Browse courses</Link>
    </div>
  );
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {list.map((e) => (
        <Link key={e.id} href={`/learn/${e.course.slug}`} className="border rounded-xl p-4 hover:border-primary/40 transition-colors">
          <p className="font-semibold">{e.course.title}</p>
          <div className="h-2 bg-secondary rounded-full my-2"><div className="h-2 bg-primary rounded-full" style={{ width: e.progress + '%' }} /></div>
          <p className="text-xs text-muted-foreground">{Math.round(e.progress)}% complete{e.isCompleted ? ' · Completed' : ''}</p>
        </Link>
      ))}
    </div>
  );
}

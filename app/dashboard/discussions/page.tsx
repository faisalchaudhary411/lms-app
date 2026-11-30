import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { NewDiscussion } from '@/components/pages/Clients';
export const metadata = { title: 'Discussions' };
export default async function P() {
  const { uid } = await authed();
  const enr = await prisma.enrollment.findMany({ where: { userId: uid }, include: { course: { select: { id: true, title: true } } } }).catch(() => []);
  const ids = enr.map((e: any) => e.courseId);
  const list = ids.length ? await prisma.discussion.findMany({ where: { courseId: { in: ids } }, orderBy: { createdAt: 'desc' }, take: 50, include: { user: { select: { name: true } }, course: { select: { title: true } } } }) : [];
  return (
    <Page title="Discussions" sub="Questions and answers from your courses">
      {enr.length ? <NewDiscussion courses={enr.map((e: any) => e.course)} /> : <Empty>Enroll in a course to join its discussions. <Link href="/courses" className="text-primary underline">Browse courses</Link></Empty>}
      {list.map((d: any) => (
        <Link key={d.id} href={`/dashboard/discussions/${d.id}`} className="block border rounded-xl p-4 hover:border-primary/40">
          <p className="font-medium text-sm">{d.title}</p>
          <p className="text-xs text-muted-foreground">{d.course.title} · {d.user.name || 'Student'} · {d.replyCount} repl{d.replyCount === 1 ? 'y' : 'ies'}</p>
        </Link>
      ))}
    </Page>
  );
}

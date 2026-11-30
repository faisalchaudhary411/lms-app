import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { GroupForm, GroupJoin } from '@/components/pages/Clients';
export const metadata = { title: 'Study Groups' };
export default async function P() {
  const { uid } = await authed();
  const enr = await prisma.enrollment.findMany({ where: { userId: uid }, include: { course: { select: { id: true, title: true } } } }).catch(() => []);
  const ids = enr.map((e: any) => e.courseId);
  const groups = ids.length ? await prisma.studyGroup.findMany({ where: { courseId: { in: ids } }, include: { members: { where: { userId: uid }, select: { id: true } } } }) : [];
  const title: Record<string, string> = Object.fromEntries(enr.map((e: any) => [e.courseId, e.course.title]));
  return (
    <Page title="Study groups" sub="Learn together with others taking the same course">
      {enr.length ? <GroupForm courses={enr.map((e: any) => e.course)} /> : <Empty>Enroll in a course to create or join a study group.</Empty>}
      {groups.map((g: any) => (
        <div key={g.id} className="border rounded-xl p-4 flex items-center justify-between gap-3">
          <div><p className="font-medium text-sm">{g.name}</p><p className="text-xs text-muted-foreground">{title[g.courseId]} · {g.memberCount}/{g.maxMembers} members</p>{g.description && <p className="text-xs mt-1">{g.description}</p>}</div>
          <GroupJoin id={g.id} joined={g.members.length > 0} />
        </div>
      ))}
    </Page>
  );
}

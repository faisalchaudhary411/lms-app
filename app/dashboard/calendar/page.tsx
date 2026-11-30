import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Calendar' };
export default async function P() {
  const { uid } = await authed();
  const regs = await prisma.liveClassRegistration.findMany({ where: { userId: uid, liveClass: { scheduledAt: { gte: new Date() } } }, include: { liveClass: true }, orderBy: { liveClass: { scheduledAt: 'asc' } } }).catch(() => []);
  return (
    <Page title="Calendar" sub="Your upcoming live classes">
      {regs.length ? regs.map((r: any) => (
        <div key={r.id} className="border rounded-xl p-4 flex items-center justify-between gap-3">
          <div><p className="font-medium text-sm">{r.liveClass.title}</p><p className="text-xs text-muted-foreground">{r.liveClass.scheduledAt.toLocaleString()}</p></div>
          {r.liveClass.zoomJoinUrl && <a href={r.liveClass.zoomJoinUrl} target="_blank" rel="noreferrer" className="text-sm text-primary">Join</a>}
        </div>
      )) : <Empty>No upcoming classes. <Link href="/live" className="text-primary underline">See live classes</Link></Empty>}
    </Page>
  );
}

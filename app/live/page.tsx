import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
export const dynamic = 'force-dynamic';
const Wrap = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => (
  <div className="min-h-screen bg-background"><Navbar />
    <main className="pt-24 container mx-auto px-4 max-w-4xl pb-10 space-y-5">
      <div><h1 className="text-3xl font-display font-bold">{title}</h1>{sub && <p className="text-muted-foreground mt-1">{sub}</p>}</div>{children}
    </main><Footer /></div>
);
const Empty = ({ children }: { children: React.ReactNode }) => <div className="border rounded-2xl p-10 text-center text-muted-foreground text-sm">{children}</div>;
import { LiveForm, LiveRegister } from '@/components/pages/Clients';
export const metadata = { title: 'Live Classes' };
export default async function P() {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id as string | undefined;
  const role = (session?.user as any)?.role;
  const classes = await prisma.liveClass.findMany({ where: { scheduledAt: { gte: new Date(Date.now() - 3600000) }, status: { not: 'CANCELLED' } }, orderBy: { scheduledAt: 'asc' }, include: { course: { select: { title: true } }, registrations: uid ? { where: { userId: uid }, select: { id: true } } : false } }).catch(() => []);
  const mine = uid ? await prisma.course.findMany({ where: role === 'ADMIN' ? {} : { instructor: { userId: uid } }, select: { id: true, title: true } }) : [];
  return (
    <Wrap title="Live classes" sub="Upcoming sessions with instructors">
      {mine.length > 0 && (role === 'ADMIN' || role === 'INSTRUCTOR') && <LiveForm courses={mine} />}
      {classes.length ? classes.map((c: any) => {
        const reg = !!c.registrations?.length;
        return (
          <div key={c.id} className="border rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
            <div><p className="font-semibold">{c.title}</p><p className="text-xs text-muted-foreground">{c.course.title} · {c.scheduledAt.toLocaleString()} · {c.registeredCount} registered</p>{reg && c.zoomJoinUrl && <a href={c.zoomJoinUrl} target="_blank" rel="noreferrer" className="text-sm text-primary">Join link</a>}</div>
            <LiveRegister id={c.id} registered={reg} loggedIn={!!uid} />
          </div>
        );
      }) : <Empty>No live classes are scheduled right now.</Empty>}
    </Wrap>
  );
}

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
export const metadata = { title: 'Instructors' };
export default async function P() {
  const list = await prisma.instructorProfile.findMany({ where: { courses: { some: { status: 'PUBLISHED' } } }, include: { user: { select: { name: true } }, courses: { where: { status: 'PUBLISHED' }, select: { id: true, title: true, slug: true } } } }).catch(() => []);
  return (
    <Wrap title="Instructors" sub="People teaching on this platform">
      {list.length ? list.map((i: any) => (
        <div key={i.id} className="border rounded-xl p-4">
          <p className="font-semibold">{i.user.name || 'Instructor'}</p>{i.headline && <p className="text-sm text-muted-foreground">{i.headline}</p>}
          <div className="flex gap-2 flex-wrap mt-2">{i.courses.map((c: any) => <Link key={c.id} href={`/courses/${c.slug}`} className="text-xs px-2 py-1 border rounded-full hover:text-primary">{c.title}</Link>)}</div>
        </div>
      )) : <Empty>No instructors have published a course yet.</Empty>}
    </Wrap>
  );
}

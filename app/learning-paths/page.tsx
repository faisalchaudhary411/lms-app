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
export const metadata = { title: 'Learning Paths' };
export default async function P() {
  const paths = await prisma.learningPath.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { courses: true } } } }).catch(() => []);
  return (
    <Wrap title="Learning paths" sub="Groups of courses to take in order">
      {paths.length ? paths.map((p: any) => (
        <Link key={p.id} href={`/learning-paths/${p.slug}`} className="block border rounded-xl p-5 hover:border-primary/40">
          <p className="font-semibold">{p.title}</p><p className="text-sm text-muted-foreground">{p.description}</p><p className="text-xs mt-2">{p._count.courses} course{p._count.courses === 1 ? '' : 's'}</p>
        </Link>
      )) : <Empty>No learning paths have been created yet.</Empty>}
    </Wrap>
  );
}

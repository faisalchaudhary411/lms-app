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
import { notFound } from 'next/navigation';
export default async function P({ params }: { params: { slug: string } }) {
  const p = await prisma.learningPath.findUnique({ where: { slug: params.slug }, include: { courses: { orderBy: { order: 'asc' }, include: { course: true } } } });
  if (!p) notFound();
  return (
    <Wrap title={p.title} sub={p.description}>
      <ol className="space-y-3">
        {p.courses.map((pc: any, i: number) => (
          <li key={pc.id}><Link href={`/courses/${pc.course.slug}`} className="block border rounded-xl p-4 hover:border-primary/40"><span className="text-muted-foreground mr-2">{i + 1}.</span><span className="font-medium">{pc.course.title}</span></Link></li>
        ))}
      </ol>
    </Wrap>
  );
}

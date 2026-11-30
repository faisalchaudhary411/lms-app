import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CourseCard } from '@/components/course/CourseGrid';
import { prisma } from '@/lib/prisma';

export const metadata = { title: 'Browse Courses' };
export const dynamic = 'force-dynamic';

export default async function CoursesPage({ searchParams }: { searchParams: { q?: string; category?: string } }) {
  const { q, category } = searchParams;
  let courses: any[] = []; let cats: any[] = [];
  try {
    [courses, cats] = await Promise.all([
      prisma.course.findMany({
        where: {
          status: 'PUBLISHED',
          ...(q ? { OR: [{ title: { contains: q, mode: 'insensitive' } }, { shortDescription: { contains: q, mode: 'insensitive' } }] } : {}),
          ...(category ? { category: { slug: category } } : {}),
        },
        orderBy: { createdAt: 'desc' },
        include: { instructor: { include: { user: { select: { name: true } } } } },
      }),
      prisma.category.findMany({ where: { courses: { some: { status: 'PUBLISHED' } } } }),
    ]);
  } catch {}
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-7xl pb-10">
        <h1 className="text-2xl font-display font-bold mb-1">{q ? `Results for “${q}”` : 'Browse Courses'}</h1>
        <p className="text-sm text-muted-foreground mb-5">{courses.length} course{courses.length === 1 ? '' : 's'}</p>
        <form action="/courses" className="flex gap-2 mb-5">
          <input name="q" defaultValue={q} placeholder="Search courses" className="flex-1 min-w-0 border rounded-lg px-3 py-2 bg-background text-sm" />
          <button className="px-4 rounded-lg bg-primary text-primary-foreground text-sm">Search</button>
        </form>
        {cats.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-6">
            <Link href="/courses" className={`px-3 py-1 rounded-full border text-sm ${!category ? 'bg-primary text-primary-foreground' : ''}`}>All</Link>
            {cats.map((c) => (
              <Link key={c.id} href={`/courses?category=${c.slug}`} className={`px-3 py-1 rounded-full border text-sm ${category === c.slug ? 'bg-primary text-primary-foreground' : ''}`}>{c.name}</Link>
            ))}
          </div>
        )}
        {courses.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        ) : (
          <div className="border rounded-2xl p-10 text-center text-muted-foreground">No courses found.</div>
        )}
      </main>
      <Footer />
    </div>
  );
}

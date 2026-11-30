import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { CourseCard } from '@/components/course/CourseGrid';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export async function RealStats() {
  const [courses, learners, certs] = await safe(
    () => Promise.all([
      prisma.course.count({ where: { status: 'PUBLISHED' } }),
      prisma.user.count(),
      prisma.certificate.count(),
    ]),
    [0, 0, 0]
  );
  const items = [['Courses', courses], ['Learners', learners], ['Certificates issued', certs]] as const;
  return (
    <section className="py-10 border-y bg-card">
      <div className="container mx-auto px-4 max-w-4xl grid grid-cols-3 gap-4 text-center">
        {items.map(([label, v]) => (
          <div key={label}>
            <div className="text-3xl font-bold font-display">{v}</div>
            <div className="text-xs sm:text-sm text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export async function RealCategories() {
  const cats = await safe(() => prisma.category.findMany({ where: { courses: { some: { status: 'PUBLISHED' } } }, include: { _count: { select: { courses: true } } }, take: 8 }), [] as any[]);
  if (!cats.length) return null;
  return (
    <section className="py-16 bg-secondary/20">
      <div className="container mx-auto px-4 max-w-7xl">
        <h2 className="text-3xl font-display font-bold mb-8">Browse categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {cats.map((c: any) => (
            <Link key={c.id} href={`/courses?category=${c.slug}`} className="p-5 rounded-2xl border bg-card hover:border-primary/40 transition-colors">
              <div className="text-2xl mb-2">{c.icon}</div>
              <h3 className="font-display font-bold text-sm">{c.name}</h3>
              <p className="text-xs text-muted-foreground">{c._count.courses} course{c._count.courses === 1 ? '' : 's'}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function RealCourses() {
  const courses = await safe(() => prisma.course.findMany({ where: { status: 'PUBLISHED' }, orderBy: { createdAt: 'desc' }, take: 6, include: { instructor: { include: { user: { select: { name: true } } } } } }), [] as any[]);
  return (
    <section className="py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-3xl font-display font-bold">Latest courses</h2>
          <Link href="/courses" className="text-primary text-sm">View all</Link>
        </div>
        {courses.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c: any) => <CourseCard key={c.id} course={c} />)}
          </div>
        ) : (
          <div className="border rounded-2xl p-10 text-center text-muted-foreground">
            No courses have been published yet. Instructors can <Link href="/auth/register" className="text-primary underline">create an account</Link> and publish the first one.
          </div>
        )}
      </div>
    </section>
  );
}

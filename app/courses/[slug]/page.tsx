import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { EnrollButton } from '@/components/learn/EnrollButton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const c = await prisma.course.findUnique({ where: { slug: params.slug }, select: { title: true } }).catch(() => null);
  return { title: c?.title || 'Course' };
}

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: {
      category: true,
      instructor: { include: { user: { select: { name: true } } } },
      sections: { orderBy: { order: 'asc' }, include: { lessons: { orderBy: { order: 'asc' }, select: { id: true, title: true } } } },
    },
  });
  if (!course || course.status !== 'PUBLISHED') notFound();
  const session = await getServerSession(authOptions);
  const enrolled = session?.user?.id
    ? !!(await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.user.id, courseId: course.id } } }))
    : false;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-5xl pb-10">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            <div>
              <p className="text-xs text-muted-foreground mb-1">{course.category.name} · {course.level.replace('_', ' ')}</p>
              <h1 className="text-3xl font-display font-bold">{course.title}</h1>
              <p className="text-muted-foreground mt-2">{course.shortDescription || course.description}</p>
              <p className="text-sm text-muted-foreground mt-2">By {course.instructor.user.name || 'Instructor'} · {course.totalLessons} lessons · {course.totalStudents} student{course.totalStudents === 1 ? '' : 's'}</p>
            </div>
            {course.outcomes.length > 0 && (
              <div className="border rounded-xl p-5">
                <h2 className="font-semibold mb-2">What you will learn</h2>
                <ul className="list-disc pl-5 space-y-1 text-sm">{course.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
              </div>
            )}
            <div>
              <h2 className="font-semibold mb-2">Curriculum</h2>
              {course.sections.map((s) => (
                <div key={s.id} className="border rounded-xl p-4 mb-3">
                  <p className="font-medium mb-2">{s.title}</p>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">{s.lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ol>
                </div>
              ))}
            </div>
          </div>
          <aside>
            <div className="border rounded-2xl p-5 space-y-3 lg:sticky lg:top-24">
              <p className="text-2xl font-bold">{course.isFree ? 'Free' : `$${(course.discountPrice ?? course.price).toFixed(2)}`}</p>
              <EnrollButton courseId={course.id} slug={course.slug} enrolled={enrolled} loggedIn={!!session} isFree={course.isFree} />
              {course.hasCertificate && <p className="text-xs text-muted-foreground">Certificate on completion</p>}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DeleteCourseButton } from '@/components/instructor/DeleteCourseButton';

export const metadata = { title: 'Instructor Hub' };
export const dynamic = 'force-dynamic';

export default async function InstructorPage() {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  if (!uid) redirect('/auth/login');
  const profile = await prisma.instructorProfile.findUnique({ where: { userId: uid } });
  const courses = profile
    ? await prisma.course.findMany({
        where: { instructorId: profile.id },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { enrollments: true } }, enrollments: { where: { isCompleted: true }, select: { id: true } } },
      })
    : [];
  const students = courses.reduce((n, c) => n + c._count.enrollments, 0);
  const completions = courses.reduce((n, c) => n + c.enrollments.length, 0);
  const stats = [['Courses', courses.length], ['Enrollments', students], ['Completions', completions]] as const;
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-display font-bold">Instructor Hub</h1>
            <p className="text-muted-foreground mt-1 text-sm">Your courses and their real numbers.</p>
          </div>
          <Link href="/instructor/courses/create" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm whitespace-nowrap">+ Create course</Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {stats.map(([l, v]) => (
            <div key={l} className="border rounded-xl p-4 text-center"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>
          ))}
        </div>
        {courses.length ? (
          <div className="space-y-3">
            {courses.map((c) => (
              <div key={c.id} className="border rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/courses/${c.slug}`} className="font-semibold hover:text-primary block truncate">{c.title}</Link>
                  <p className="text-xs text-muted-foreground">{c.status} · {c.totalLessons} lessons · {c._count.enrollments} enrolled</p>
                </div>
                <DeleteCourseButton id={c.id} />
              </div>
            ))}
          </div>
        ) : (
          <div className="border rounded-2xl p-10 text-center text-muted-foreground">You have not created a course yet. Press “Create course” to publish your first one.</div>
        )}
      </div>
    </DashboardLayout>
  );
}

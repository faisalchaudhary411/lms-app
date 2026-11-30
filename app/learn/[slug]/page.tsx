import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/layout/Navbar';
import { LearnClient } from '@/components/learn/LearnClient';

export const dynamic = 'force-dynamic';

export default async function LearnPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/auth/login?callbackUrl=/learn/${params.slug}`);
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: { sections: { orderBy: { order: 'asc' }, include: { lessons: { orderBy: { order: 'asc' }, include: { quiz: { include: { questions: { orderBy: { order: 'asc' }, include: { options: true } } } } } } } } },
  });
  if (!course) notFound();
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.user.id, courseId: course.id } } });
  if (!enrollment) redirect(`/courses/${course.slug}`);
  const lessons = course.sections.flatMap((s) => s.lessons).map((l) => ({
    id: l.id, title: l.title, content: l.content,
    quiz: l.quiz ? { id: l.quiz.id, passingScore: l.quiz.passingScore, questions: l.quiz.questions.map((q) => ({ id: q.id, text: q.text, options: q.options.map((o) => ({ id: o.id, text: o.text })) })) } : null,
  }));
  if (!lessons.length) return <div className="pt-28 text-center">This course has no lessons yet.</div>;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-6xl pb-10">
        <LearnClient slug={course.slug} title={course.title} lessons={lessons} doneInit={enrollment.completedLessons} />
      </main>
    </div>
  );
}

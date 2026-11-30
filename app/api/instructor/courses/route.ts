// app/api/instructor/courses/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { z } from 'zod';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const profile = await prisma.instructorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: 'Not an instructor' }, { status: 403 });

  const courses = await prisma.course.findMany({
    where: { instructorId: profile.id },
    include: {
      category: { select: { name: true } },
      _count: { select: { enrollments: true, reviews: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json(courses);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    let profile = await prisma.instructorProfile.findUnique({ where: { userId: session.user.id } });
    if (!profile) {
      profile = await prisma.instructorProfile.create({ data: { userId: session.user.id } });
      await prisma.user.update({ where: { id: session.user.id }, data: { role: 'INSTRUCTOR' } });
    }

    const body = await req.json();
    const title = String(body.title || '').trim();
    const lessons: { title: string; content: string; quiz?: { text: string; options: string[]; correct: number }[] }[] =
      (body.lessons || []).filter((l: any) => l.title?.trim());
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    if (!lessons.length) return NextResponse.json({ error: 'Add at least one lesson' }, { status: 400 });

    const baseSlug = slugify(title) || 'course';
    const existing = await prisma.course.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now()}` : baseSlug;

    const catName = String(body.category || 'General').trim() || 'General';
    const catSlug = slugify(catName) || 'general';
    const category = await prisma.category.upsert({
      where: { slug: catSlug }, update: {}, create: { name: catName, slug: catSlug, icon: '📚' },
    });

    const isFree = body.isFree !== false;
    const course = await prisma.course.create({
      data: {
        title, slug,
        description: body.description || body.shortDescription || '',
        shortDescription: body.shortDescription || '',
        price: isFree ? 0 : parseFloat(body.price) || 0,
        isFree,
        level: body.level || 'ALL_LEVELS',
        outcomes: lessons.map((l) => l.title),
        totalLessons: lessons.length,
        durationMinutes: lessons.length * 10,
        categoryId: category.id,
        instructorId: profile.id,
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
    const section = await prisma.section.create({ data: { courseId: course.id, title: 'Lessons', order: 0 } });
    for (let j = 0; j < lessons.length; j++) {
      const l = lessons[j];
      const lesson = await prisma.lesson.create({
        data: { sectionId: section.id, title: l.title.trim(), content: l.content || '', type: 'READING', order: j, isPreview: j === 0 },
      });
      const qs = (l.quiz || []).filter((q) => q.text?.trim() && q.options?.filter((o) => o.trim()).length >= 2);
      if (qs.length) {
        const quiz = await prisma.quiz.create({ data: { lessonId: lesson.id, title: `${l.title} quiz`, passingScore: 60, maxAttempts: 10 } });
        for (let i = 0; i < qs.length; i++) {
          const q = await prisma.question.create({ data: { quizId: quiz.id, text: qs[i].text, order: i, correctAnswer: 'x' } });
          let correctId = '';
          const opts = qs[i].options.filter((o) => o.trim());
          for (let k = 0; k < opts.length; k++) {
            const o = await prisma.questionOption.create({ data: { questionId: q.id, text: opts[k], isCorrect: k === qs[i].correct } });
            if (k === qs[i].correct) correctId = o.id;
          }
          await prisma.question.update({ where: { id: q.id }, data: { correctAnswer: correctId || 'x' } });
        }
      }
    }
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}

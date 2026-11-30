import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { title, description, courseIds } = await req.json();
  if (!title || !courseIds?.length) return NextResponse.json({ error: 'Title and at least one course are required' }, { status: 400 });
  let slug = slugify(title) || 'path';
  if (await prisma.learningPath.findUnique({ where: { slug } })) slug += '-' + Date.now();
  const p = await prisma.learningPath.create({ data: { title, slug, description: description || title } });
  for (let i = 0; i < courseIds.length; i++) await prisma.learningPathCourse.create({ data: { learningPathId: p.id, courseId: courseIds[i], order: i } });
  return NextResponse.json(p, { status: 201 });
}

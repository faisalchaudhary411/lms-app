import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const me = (session?.user as any)?.id;
  if (!me || (session?.user as any).role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { action, id, value } = await req.json();
  try {
    if (action === 'setRole' && ['STUDENT', 'INSTRUCTOR', 'ADMIN'].includes(value)) {
      if (id === me) return NextResponse.json({ error: 'You cannot change your own role' }, { status: 400 });
      await prisma.user.update({ where: { id }, data: { role: value } });
    } else if (action === 'deleteUser') {
      if (id === me) return NextResponse.json({ error: 'You cannot delete yourself' }, { status: 400 });
      await prisma.user.delete({ where: { id } });
    } else if (action === 'setCourseStatus' && ['PUBLISHED', 'DRAFT'].includes(value)) {
      await prisma.course.update({ where: { id }, data: { status: value, publishedAt: value === 'PUBLISHED' ? new Date() : null } });
    } else if (action === 'deleteCourse') {
      await prisma.course.delete({ where: { id } });
    } else return NextResponse.json({ error: 'Bad request' }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Action failed (user may own courses; delete those first)' }, { status: 500 });
  }
}

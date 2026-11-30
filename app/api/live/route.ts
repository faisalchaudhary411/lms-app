import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  if (b.action === 'create') {
    const course = await prisma.course.findUnique({ where: { id: b.courseId }, include: { instructor: true } });
    if (!course || (course.instructor.userId !== uid && role !== 'ADMIN')) return NextResponse.json({ error: 'You can only schedule classes for your own courses' }, { status: 403 });
    if (!b.title || !b.scheduledAt) return NextResponse.json({ error: 'Title and time are required' }, { status: 400 });
    const lc = await prisma.liveClass.create({ data: { courseId: course.id, instructorId: course.instructorId, title: String(b.title), description: String(b.description || b.title), scheduledAt: new Date(b.scheduledAt), zoomJoinUrl: b.joinUrl || null } });
    return NextResponse.json(lc, { status: 201 });
  }
  const lc = await prisma.liveClass.findUnique({ where: { id: b.id } });
  if (!lc) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const ex = await prisma.liveClassRegistration.findUnique({ where: { liveClassId_userId: { liveClassId: lc.id, userId: uid } } });
  if (b.action === 'register' && !ex) {
    await prisma.liveClassRegistration.create({ data: { liveClassId: lc.id, userId: uid } });
    await prisma.liveClass.update({ where: { id: lc.id }, data: { registeredCount: { increment: 1 } } });
  } else if (b.action === 'unregister' && ex) {
    await prisma.liveClassRegistration.delete({ where: { id: ex.id } });
    await prisma.liveClass.update({ where: { id: lc.id }, data: { registeredCount: { decrement: 1 } } });
  }
  return NextResponse.json({ ok: true });
}

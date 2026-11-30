import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  if (b.action === 'create') {
    const enr = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: uid, courseId: b.courseId } } });
    if (!enr) return NextResponse.json({ error: 'Enroll in the course first' }, { status: 403 });
    const g = await prisma.studyGroup.create({ data: { courseId: b.courseId, name: String(b.name).slice(0, 80), description: String(b.description || ''), memberCount: 1 } });
    await prisma.studyGroupMember.create({ data: { groupId: g.id, userId: uid } });
    return NextResponse.json(g, { status: 201 });
  }
  const g = await prisma.studyGroup.findUnique({ where: { id: b.id } });
  if (!g) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (b.action === 'join') {
    if (g.memberCount >= g.maxMembers) return NextResponse.json({ error: 'Group is full' }, { status: 400 });
    const enr = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: uid, courseId: g.courseId } } });
    if (!enr) return NextResponse.json({ error: 'Enroll in the course first' }, { status: 403 });
    const ex = await prisma.studyGroupMember.findUnique({ where: { groupId_userId: { groupId: g.id, userId: uid } } });
    if (!ex) { await prisma.studyGroupMember.create({ data: { groupId: g.id, userId: uid } }); await prisma.studyGroup.update({ where: { id: g.id }, data: { memberCount: { increment: 1 } } }); }
  } else if (b.action === 'leave') {
    const ex = await prisma.studyGroupMember.findUnique({ where: { groupId_userId: { groupId: g.id, userId: uid } } });
    if (ex) { await prisma.studyGroupMember.delete({ where: { id: ex.id } }); await prisma.studyGroup.update({ where: { id: g.id }, data: { memberCount: { decrement: 1 } } }); }
  }
  return NextResponse.json({ ok: true });
}

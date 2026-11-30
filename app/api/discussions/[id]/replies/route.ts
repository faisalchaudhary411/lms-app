import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { content } = await req.json();
  if (!content || String(content).trim().length < 2) return NextResponse.json({ error: 'Reply is too short' }, { status: 400 });
  const d = await prisma.discussion.findUnique({ where: { id: params.id }, include: { course: { include: { instructor: true } } } });
  if (!d) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const isInstructor = d.course.instructor.userId === uid;
  await prisma.reply.create({ data: { discussionId: d.id, userId: uid, content: String(content), isInstructorReply: isInstructor } });
  await prisma.discussion.update({ where: { id: d.id }, data: { replyCount: { increment: 1 } } });
  if (d.userId !== uid) await prisma.notification.create({ data: { userId: d.userId, type: 'REPLY_TO_POST', title: 'New reply to your question', message: String(content).slice(0, 120), link: `/dashboard/discussions/${d.id}` } });
  return NextResponse.json({ ok: true }, { status: 201 });
}

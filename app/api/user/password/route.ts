import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { current, next } = await req.json();
  if (!next || String(next).length < 8) return NextResponse.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { id: uid } });
  if (!user?.password) return NextResponse.json({ error: 'This account signs in with Google/Apple and has no password' }, { status: 400 });
  if (!(await bcrypt.compare(String(current || ''), user.password))) return NextResponse.json({ error: 'Current password is wrong' }, { status: 400 });
  await prisma.user.update({ where: { id: uid }, data: { password: await bcrypt.hash(String(next), 12) } });
  return NextResponse.json({ ok: true });
}

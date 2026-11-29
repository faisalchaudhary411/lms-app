import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';
import { generateVerificationId } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['STUDENT', 'INSTRUCTOR']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = schema.parse(await req.json());
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: 'Email already registered' }, { status: 409 });

    const emailConfigured = !!process.env.EMAIL_PASSWORD;
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: await bcrypt.hash(password, 12),
        role: role === 'INSTRUCTOR' ? 'INSTRUCTOR' : 'STUDENT',
        emailVerified: emailConfigured ? null : new Date(),
      },
    });
    if (role === 'INSTRUCTOR') {
      await prisma.instructorProfile.create({ data: { userId: user.id } });
    }
    if (emailConfigured) {
      try {
        const token = generateVerificationId();
        await prisma.verificationToken.create({
          data: { identifier: email, token, expires: new Date(Date.now() + 86400000) },
        });
        await sendVerificationEmail(email, name, token);
      } catch (e) {
        console.error('Verification email failed:', e);
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Register error:', error);
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

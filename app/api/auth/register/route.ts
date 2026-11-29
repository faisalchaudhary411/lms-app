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
});

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = schema.parse(await req.json());

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const emailConfigured = !!process.env.EMAIL_PASSWORD;
    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        emailVerified: emailConfigured ? null : new Date(),
      },
    });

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
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { PasswordForm } from '@/components/pages/Clients';
export const metadata = { title: 'Security' };
export default async function P() {
  const { uid, session } = await authed();
  const u = await prisma.user.findUnique({ where: { id: uid }, select: { emailVerified: true, password: true, createdAt: true } });
  return (
    <Page title="Security" sub="Protect your account">
      <div className="border rounded-xl p-4 text-sm space-y-1">
        <p><b>Email:</b> {session.user?.email}</p>
        <p><b>Email verified:</b> {u?.emailVerified ? 'Yes' : 'Not required on this site'}</p>
        <p><b>Member since:</b> {u?.createdAt.toLocaleDateString()}</p>
      </div>
      {u?.password ? <PasswordForm /> : <Empty>Your account signs in with Google or Apple, so there is no password to change.</Empty>}
    </Page>
  );
}

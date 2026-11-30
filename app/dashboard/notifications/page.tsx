import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export const metadata = { title: 'Notifications' };
export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id;
  if (!uid) redirect('/auth/login');
  const items = await prisma.notification.findMany({ where: { userId: uid }, orderBy: { createdAt: 'desc' }, take: 50 }).catch(() => []);
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-display font-bold">Notifications</h1>
        {items.length ? (
          <div className="space-y-2">
            {items.map((n: any) => (
              <Link key={n.id} href={n.link || '#'} className="block border rounded-xl p-4 hover:border-primary/40">
                <p className="font-medium text-sm">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{n.createdAt.toLocaleString()}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border rounded-2xl p-10 text-center text-muted-foreground">No notifications yet.</div>
        )}
      </div>
    </DashboardLayout>
  );
}

import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MyCoursesList } from '@/components/dashboard/MyCoursesList';

export const metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/auth/login');
  const uid = session.user.id;
  const [enrolled, completed, certs] = await Promise.all([
    prisma.enrollment.count({ where: { userId: uid } }).catch(() => 0),
    prisma.enrollment.count({ where: { userId: uid, isCompleted: true } }).catch(() => 0),
    prisma.certificate.count({ where: { userId: uid } }).catch(() => 0),
  ]);
  const stats = [['Enrolled', enrolled], ['Completed', completed], ['Certificates', certs]] as const;
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-display font-bold">Welcome, {session.user.name?.split(' ')[0] || 'learner'}</h1>
          <p className="text-muted-foreground mt-1">Your learning at a glance.</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {stats.map(([l, v]) => (
            <div key={l} className="border rounded-xl p-4 text-center"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>
          ))}
        </div>
        <div>
          <div className="flex justify-between items-center mb-3"><h2 className="font-semibold">My courses</h2><Link href="/courses" className="text-sm text-primary">Browse more</Link></div>
          <MyCoursesList userId={uid} />
        </div>
      </div>
    </DashboardLayout>
  );
}

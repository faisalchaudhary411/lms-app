import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { AdminLayout } from '@/components/instructor/InstructorComponents';
import { UserActions, CourseActions } from '@/components/admin/AdminActions';
import { PathForm } from '@/components/pages/Clients';

export const metadata = { title: 'Admin Panel' };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/auth/login');
  if ((session.user as any).role !== 'ADMIN') redirect('/dashboard');
  const [users, courses, enrollments, certs, userList, courseList] = await Promise.all([
    prisma.user.count(), prisma.course.count(), prisma.enrollment.count(), prisma.certificate.count(),
    prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 50, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
    prisma.course.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { _count: { select: { enrollments: true } } } }),
  ]);
  const stats = [['Users', users], ['Courses', courses], ['Enrollments', enrollments], ['Certificates', certs]] as const;
  return (
    <AdminLayout>
      <div className="space-y-8">
        <h1 className="text-2xl font-display font-bold">Admin Panel</h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map(([l, v]) => (
            <div key={l} className="border rounded-xl p-4 text-center"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>
          ))}
        </div>
        <div className="flex gap-3 text-sm">
          <a href="/api/admin/seed" className="px-3 py-2 rounded-lg border">Add starter courses</a>
          <Link href="/instructor/courses/create" className="px-3 py-2 rounded-lg border">Create course</Link>
        </div>
        <section>
          <h2 className="font-semibold mb-3">Courses</h2>
          <div className="space-y-2">
            {courseList.map((c: any) => (
              <div key={c.id} className="border rounded-xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0"><Link href={`/courses/${c.slug}`} className="font-medium text-sm block truncate">{c.title}</Link><p className="text-xs text-muted-foreground">{c.status} · {c._count.enrollments} enrolled</p></div>
                <CourseActions id={c.id} status={c.status} />
              </div>
            ))}
            {!courseList.length && <p className="text-sm text-muted-foreground">No courses yet.</p>}
          </div>
        </section>
        <section>
          <h2 className="font-semibold mb-3">Learning paths</h2>
          <PathForm courses={courseList.map((c: any) => ({ id: c.id, title: c.title }))} />
        </section>
        <section>
          <h2 className="font-semibold mb-3">Users</h2>
          <div className="space-y-2">
            {userList.map((u: any) => (
              <div key={u.id} className="border rounded-xl p-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0"><p className="font-medium text-sm truncate">{u.name || '—'}</p><p className="text-xs text-muted-foreground truncate">{u.email}</p></div>
                {u.id === (session.user as any).id ? <span className="text-xs text-muted-foreground">You ({u.role})</span> : <UserActions id={u.id} role={u.role} />}
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

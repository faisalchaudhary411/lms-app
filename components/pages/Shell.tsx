import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export async function authed() {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as any)?.id as string | undefined;
  if (!uid) redirect('/auth/login');
  return { uid: uid as string, role: (session!.user as any).role as string, session: session! };
}
export function Page({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div><h1 className="text-2xl font-display font-bold">{title}</h1>{sub && <p className="text-muted-foreground text-sm mt-1">{sub}</p>}</div>
        {children}
      </div>
    </DashboardLayout>
  );
}
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="border rounded-2xl p-10 text-center text-muted-foreground text-sm">{children}</div>;
export const Tile = ({ l, v }: { l: string; v: any }) => <div className="border rounded-xl p-4 text-center"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>;

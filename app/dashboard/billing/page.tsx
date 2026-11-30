import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Billing' };
export default async function P() {
  const { uid } = await authed();
  const [user, orders] = await Promise.all([
    prisma.user.findUnique({ where: { id: uid }, select: { subscriptionPlan: true, subscriptionExpiry: true } }),
    prisma.order.findMany({ where: { userId: uid }, orderBy: { createdAt: 'desc' }, include: { items: true } }).catch(() => []),
  ]);
  return (
    <Page title="Billing" sub="Your plan and payment history">
      <div className="border rounded-xl p-4 flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Current plan</p><p className="font-semibold">{user?.subscriptionPlan || 'FREE'}</p></div><Link href="/pricing" className="text-sm text-primary">View plans</Link></div>
      <h2 className="font-semibold">Payment history</h2>
      {orders.length ? orders.map((o: any) => (
        <div key={o.id} className="border rounded-xl p-3 flex justify-between text-sm"><span>{o.createdAt.toLocaleDateString()} · {o.items.length} item(s) · {o.status}</span><span className="font-medium">${o.total.toFixed(2)}</span></div>
      )) : <Empty>No payments yet. All courses you have taken so far were free.</Empty>}
    </Page>
  );
}

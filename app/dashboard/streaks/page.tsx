import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { getStats } from '@/lib/stats';
export const metadata = { title: 'Streaks' };
export default async function P() {
  const { uid } = await authed();
  const s = await getStats(uid);
  const cells = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (27 - i)); return d.toISOString().slice(0, 10); });
  return (
    <Page title="Learning streak" sub="A day counts when you complete at least one lesson">
      <div className="grid grid-cols-3 gap-4"><Tile l="Current streak" v={s.current} /><Tile l="Longest streak" v={s.longest} /><Tile l="Active days" v={s.days.size} /></div>
      <div><p className="text-sm font-medium mb-2">Last 28 days</p>
        <div className="grid grid-cols-7 gap-1.5">{cells.map((c) => <div key={c} title={c} className={`aspect-square rounded ${s.days.has(c) ? 'bg-primary' : 'bg-secondary'}`} />)}</div>
      </div>
    </Page>
  );
}

import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { getStats, BADGES } from '@/lib/stats';
export const metadata = { title: 'Achievements' };
export default async function P() {
  const { uid } = await authed();
  const s = await getStats(uid);
  const earned = BADGES.filter((b) => b.test(s)).length;
  return (
    <Page title="Achievements" sub={`${earned} of ${BADGES.length} badges earned · ${s.xp} XP`}>
      <div className="grid sm:grid-cols-2 gap-3">
        {BADGES.map((b) => { const ok = b.test(s); const [v, t] = b.val(s); return (
          <div key={b.id} className={`border rounded-xl p-4 ${ok ? '' : 'opacity-60'}`}>
            <div className="text-2xl">{ok ? b.icon : '🔒'}</div>
            <p className="font-semibold text-sm mt-1">{b.name}</p>
            <p className="text-xs text-muted-foreground">{b.desc}</p>
            {!ok && <p className="text-xs mt-1">{Math.min(v, t)} / {t}</p>}
          </div>
        ); })}
      </div>
    </Page>
  );
}

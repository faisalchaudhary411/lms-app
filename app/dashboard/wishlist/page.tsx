import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { WishlistRemove } from '@/components/pages/Clients';
export const metadata = { title: 'Wishlist' };
export default async function P() {
  const { uid } = await authed();
  const items = await prisma.wishlist.findMany({ where: { userId: uid }, include: { course: true }, orderBy: { addedAt: 'desc' } }).catch(() => []);
  return (
    <Page title="Wishlist" sub="Courses you saved for later">
      {items.length ? items.map((w: any) => (
        <div key={w.id} className="border rounded-xl p-4 flex items-center justify-between gap-3">
          <Link href={`/courses/${w.course.slug}`} className="font-medium hover:text-primary truncate">{w.course.title}</Link>
          <WishlistRemove courseId={w.courseId} />
        </div>
      )) : <Empty>Nothing saved yet. Tap the heart on a course to save it. <Link href="/courses" className="text-primary underline">Browse courses</Link></Empty>}
    </Page>
  );
}

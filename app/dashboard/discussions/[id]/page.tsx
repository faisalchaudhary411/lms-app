import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { authed, Page, Empty, Tile } from '@/components/pages/Shell';
export const dynamic = 'force-dynamic';
import { notFound } from 'next/navigation';
import { ReplyForm } from '@/components/pages/Clients';
export const metadata = { title: 'Discussion' };
export default async function P({ params }: { params: { id: string } }) {
  await authed();
  const d = await prisma.discussion.findUnique({ where: { id: params.id }, include: { user: { select: { name: true } }, course: { select: { title: true } }, replies: { orderBy: { createdAt: 'asc' }, include: { user: { select: { name: true } } } } } });
  if (!d) notFound();
  return (
    <Page title={d.title} sub={`${d.course.title} · asked by ${d.user.name || 'Student'}`}>
      <p className="whitespace-pre-line">{d.content}</p>
      <h2 className="font-semibold">{d.replies.length} repl{d.replies.length === 1 ? 'y' : 'ies'}</h2>
      {d.replies.map((r: any) => <div key={r.id} className="border rounded-xl p-3 text-sm"><p className="text-xs text-muted-foreground mb-1">{r.user.name || 'Student'}{r.isInstructorReply ? ' · Instructor' : ''} · {r.createdAt.toLocaleDateString()}</p><p className="whitespace-pre-line">{r.content}</p></div>)}
      <ReplyForm id={d.id} />
      <Link href="/dashboard/discussions" className="text-sm text-primary">← All discussions</Link>
    </Page>
  );
}

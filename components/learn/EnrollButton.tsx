'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function EnrollButton({ courseId, slug, enrolled, loggedIn, isFree }: { courseId: string; slug: string; enrolled: boolean; loggedIn: boolean; isFree: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function go() {
    if (!loggedIn) { window.location.href = `/auth/login?callbackUrl=/courses/${slug}`; return; }
    if (enrolled) { router.push(`/learn/${slug}`); return; }
    setBusy(true); setErr('');
    const r = await fetch('/api/enrollments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ courseId }) });
    setBusy(false);
    if (r.ok) router.push(`/learn/${slug}`);
    else setErr(r.status === 403 ? 'Payments are not enabled yet for paid courses.' : 'Could not enroll. Try again.');
  }
  return (
    <div>
      <button onClick={go} disabled={busy} className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-60">
        {enrolled ? 'Continue learning' : busy ? 'Enrolling…' : isFree ? 'Enroll for free' : 'Enroll'}
      </button>
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
    </div>
  );
}

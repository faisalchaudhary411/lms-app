'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const inp = 'w-full border rounded-lg px-3 py-2 bg-background text-sm';
const btn = 'px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm disabled:opacity-60';

async function post(url: string, body: any, method = 'POST') {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { ok: r.ok, data: await r.json().catch(() => ({})) };
}

export function WishlistRemove({ courseId }: { courseId: string }) {
  const router = useRouter();
  return <button className="text-xs text-red-500" onClick={async () => { await post('/api/wishlist', { courseId }); router.refresh(); }}>Remove</button>;
}

export function NewDiscussion({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();
  const [courseId, setC] = useState(courses[0]?.id || ''); const [title, setT] = useState(''); const [content, setB] = useState('');
  const [err, setE] = useState(''); const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true); setE('');
    const r = await post('/api/discussions', { courseId, title, content });
    setBusy(false);
    if (!r.ok) return setE(r.data.error || 'Failed');
    setT(''); setB(''); router.refresh();
  }
  return (
    <div className="border rounded-xl p-4 space-y-2">
      <p className="font-medium text-sm">Ask a question</p>
      <select className={inp} value={courseId} onChange={(e) => setC(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <input className={inp} placeholder="Title (min 5 characters)" value={title} onChange={(e) => setT(e.target.value)} />
      <textarea className={inp} rows={3} placeholder="Details (min 10 characters)" value={content} onChange={(e) => setB(e.target.value)} />
      {err && <p className="text-xs text-red-500">{err}</p>}
      <button className={btn} disabled={busy} onClick={go}>Post</button>
    </div>
  );
}

export function ReplyForm({ id }: { id: string }) {
  const router = useRouter(); const [c, setC] = useState(''); const [err, setE] = useState('');
  return (
    <div className="space-y-2">
      <textarea className={inp} rows={3} placeholder="Write a reply" value={c} onChange={(e) => setC(e.target.value)} />
      {err && <p className="text-xs text-red-500">{err}</p>}
      <button className={btn} onClick={async () => { const r = await post(`/api/discussions/${id}/replies`, { content: c }); if (!r.ok) return setE(r.data.error || 'Failed'); setC(''); router.refresh(); }}>Reply</button>
    </div>
  );
}

export function PasswordForm() {
  const [cur, setCur] = useState(''); const [nw, setNw] = useState(''); const [msg, setMsg] = useState('');
  return (
    <div className="border rounded-xl p-4 space-y-2 max-w-md">
      <p className="font-medium text-sm">Change password</p>
      <input type="password" className={inp} placeholder="Current password" value={cur} onChange={(e) => setCur(e.target.value)} />
      <input type="password" className={inp} placeholder="New password (min 8 characters)" value={nw} onChange={(e) => setNw(e.target.value)} />
      {msg && <p className="text-xs">{msg}</p>}
      <button className={btn} onClick={async () => { const r = await post('/api/user/password', { current: cur, next: nw }); setMsg(r.ok ? 'Password changed.' : r.data.error || 'Failed'); if (r.ok) { setCur(''); setNw(''); } }}>Update password</button>
    </div>
  );
}

export function GroupForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter(); const [courseId, setC] = useState(courses[0]?.id || ''); const [name, setN] = useState(''); const [d, setD] = useState('');
  return (
    <div className="border rounded-xl p-4 space-y-2">
      <p className="font-medium text-sm">Start a study group</p>
      <select className={inp} value={courseId} onChange={(e) => setC(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <input className={inp} placeholder="Group name" value={name} onChange={(e) => setN(e.target.value)} />
      <input className={inp} placeholder="What will you study together?" value={d} onChange={(e) => setD(e.target.value)} />
      <button className={btn} onClick={async () => { if (!name.trim()) return; await post('/api/groups', { action: 'create', courseId, name, description: d }); setN(''); setD(''); router.refresh(); }}>Create group</button>
    </div>
  );
}
export function GroupJoin({ id, joined }: { id: string; joined: boolean }) {
  const router = useRouter();
  return <button className="text-sm text-primary" onClick={async () => { await post('/api/groups', { action: joined ? 'leave' : 'join', id }); router.refresh(); }}>{joined ? 'Leave' : 'Join'}</button>;
}

export function LiveForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter(); const [courseId, setC] = useState(courses[0]?.id || ''); const [title, setT] = useState(''); const [at, setAt] = useState(''); const [url, setU] = useState(''); const [msg, setM] = useState('');
  return (
    <div className="border rounded-xl p-4 space-y-2">
      <p className="font-medium text-sm">Schedule a live class</p>
      <select className={inp} value={courseId} onChange={(e) => setC(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <input className={inp} placeholder="Title" value={title} onChange={(e) => setT(e.target.value)} />
      <input type="datetime-local" className={inp} value={at} onChange={(e) => setAt(e.target.value)} />
      <input className={inp} placeholder="Join link (Zoom, Google Meet…)" value={url} onChange={(e) => setU(e.target.value)} />
      {msg && <p className="text-xs text-red-500">{msg}</p>}
      <button className={btn} onClick={async () => { const r = await post('/api/live', { action: 'create', courseId, title, scheduledAt: at, joinUrl: url }); if (!r.ok) return setM(r.data.error || 'Failed'); setT(''); setU(''); router.refresh(); }}>Schedule</button>
    </div>
  );
}
export function LiveRegister({ id, registered, loggedIn }: { id: string; registered: boolean; loggedIn: boolean }) {
  const router = useRouter();
  return <button className={btn} onClick={async () => { if (!loggedIn) { window.location.href = '/auth/login?callbackUrl=/live'; return; } await post('/api/live', { action: registered ? 'unregister' : 'register', id }); router.refresh(); }}>{registered ? 'Cancel registration' : 'Register'}</button>;
}

export function PathForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter(); const [title, setT] = useState(''); const [d, setD] = useState(''); const [sel, setSel] = useState<string[]>([]); const [msg, setM] = useState('');
  return (
    <div className="border rounded-xl p-4 space-y-2">
      <p className="font-medium text-sm">Create learning path</p>
      <input className={inp} placeholder="Title" value={title} onChange={(e) => setT(e.target.value)} />
      <input className={inp} placeholder="Description" value={d} onChange={(e) => setD(e.target.value)} />
      <div className="space-y-1 max-h-40 overflow-auto">{courses.map((c) => (
        <label key={c.id} className="flex gap-2 text-sm"><input type="checkbox" checked={sel.includes(c.id)} onChange={() => setSel(sel.includes(c.id) ? sel.filter((x) => x !== c.id) : [...sel, c.id])} />{c.title}</label>
      ))}</div>
      {msg && <p className="text-xs text-red-500">{msg}</p>}
      <button className={btn} onClick={async () => { const r = await post('/api/admin/paths', { title, description: d, courseIds: sel }); if (!r.ok) return setM(r.data.error || 'Failed'); setT(''); setD(''); setSel([]); router.refresh(); }}>Create path</button>
    </div>
  );
}

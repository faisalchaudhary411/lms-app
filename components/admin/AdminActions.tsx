'use client';
import { useRouter } from 'next/navigation';

async function call(body: any, router: any, confirmMsg?: string) {
  if (confirmMsg && !confirm(confirmMsg)) return;
  const r = await fetch('/api/admin/manage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) alert((await r.json().catch(() => ({}))).error || 'Failed');
  router.refresh();
}

export function UserActions({ id, role }: { id: string; role: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <select value={role} onChange={(e) => call({ action: 'setRole', id, value: e.target.value }, router)} className="border rounded px-1 py-0.5 text-xs bg-background">
        <option value="STUDENT">STUDENT</option><option value="INSTRUCTOR">INSTRUCTOR</option><option value="ADMIN">ADMIN</option>
      </select>
      <button onClick={() => call({ action: 'deleteUser', id }, router, 'Delete this user and their data?')} className="text-xs text-red-500">Delete</button>
    </div>
  );
}

export function CourseActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const next = status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
  return (
    <div className="flex items-center gap-3">
      <button onClick={() => call({ action: 'setCourseStatus', id, value: next }, router)} className="text-xs text-primary">{next === 'DRAFT' ? 'Unpublish' : 'Publish'}</button>
      <button onClick={() => call({ action: 'deleteCourse', id }, router, 'Delete this course?')} className="text-xs text-red-500">Delete</button>
    </div>
  );
}

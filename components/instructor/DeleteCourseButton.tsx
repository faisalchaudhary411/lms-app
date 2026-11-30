'use client';
import { useRouter } from 'next/navigation';

export function DeleteCourseButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm('Delete this course and its enrollments?')) return;
        await fetch(`/api/instructor/courses/${id}`, { method: 'DELETE' });
        router.refresh();
      }}
      className="text-xs text-red-500 hover:underline"
    >
      Delete
    </button>
  );
}

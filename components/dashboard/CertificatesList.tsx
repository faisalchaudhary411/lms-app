import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export async function CertificatesList() {
  const session = await getServerSession(authOptions);
  const certs = session?.user?.id ? await prisma.certificate.findMany({ where: { userId: session.user.id }, include: { course: true }, orderBy: { issuedAt: 'desc' } }).catch(() => []) : [];
  if (!certs.length) return <div className="border rounded-2xl p-10 text-center text-muted-foreground">No certificates yet. Finish every lesson of a course to earn one. <Link href="/courses" className="text-primary underline">Browse courses</Link></div>;
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {certs.map((c) => (
        <div key={c.id} className="border rounded-xl p-5">
          <p className="text-xs text-muted-foreground">Certificate of completion</p>
          <p className="font-semibold mt-1">{c.course.title}</p>
          <p className="text-xs text-muted-foreground mt-2">Issued {c.issuedAt.toLocaleDateString()} · ID {c.verificationId}</p>
        </div>
      ))}
    </div>
  );
}

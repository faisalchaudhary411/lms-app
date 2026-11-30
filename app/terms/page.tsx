import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Terms of Service' };

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-3xl pb-10 space-y-4">
        <h1 className="text-3xl font-display font-bold">Terms of Service</h1>
        <p className="text-muted-foreground leading-relaxed"> By using this site you agree to use it lawfully, keep your login private, and not copy or resell course content. Instructors are responsible for the content they publish. Certificates confirm completion of a course on this platform only. The service is provided as is.</p>
      </main>
      <Footer />
    </div>
  );
}

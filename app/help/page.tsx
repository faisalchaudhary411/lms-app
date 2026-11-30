import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Help Center' };

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-3xl pb-10 space-y-4">
        <h1 className="text-3xl font-display font-bold">Help Center</h1>
        <p className="text-muted-foreground leading-relaxed"> <b>Sign in problems:</b> make sure you use the email you registered with. <b>Enrolling:</b> open a course and press Enroll. <b>Certificates:</b> finish every lesson in a course to receive one. <b>Teaching:</b> register as an instructor, then open Instructor Hub.</p>
      </main>
      <Footer />
    </div>
  );
}

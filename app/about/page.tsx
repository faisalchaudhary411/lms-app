import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'About Us' };

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-3xl pb-10 space-y-4">
        <h1 className="text-3xl font-display font-bold">About Us</h1>
        <p className="text-muted-foreground leading-relaxed"> LearnForge is an online learning platform where instructors publish courses and students learn at their own pace, track progress and earn certificates of completion.</p>
        <p className="text-muted-foreground leading-relaxed"> Want to teach? Create an instructor account from the sign-up page.</p>
      </main>
      <Footer />
    </div>
  );
}

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Contact Us' };

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-3xl pb-10 space-y-4">
        <h1 className="text-3xl font-display font-bold">Contact Us</h1>
        <p className="text-muted-foreground leading-relaxed"> Questions or feedback? Email us at the support address configured by the site owner, or use the Help Center for common answers.</p>
      </main>
      <Footer />
    </div>
  );
}

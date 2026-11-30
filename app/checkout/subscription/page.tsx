import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Pro Subscription' };

export default function SubscriptionPage() {
  const ready = !!process.env.STRIPE_SECRET_KEY;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 container mx-auto px-4 max-w-xl pb-10 text-center space-y-4">
        <h1 className="text-3xl font-display font-bold">Pro subscription</h1>
        <p className="text-muted-foreground">
          {ready
            ? 'Online payments are enabled. Checkout will open here.'
            : 'Paid subscriptions are not open yet. In the meantime you can browse courses and learn for free.'}
        </p>
        <Link href="/courses" className="inline-block px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium">Browse courses</Link>
      </main>
      <Footer />
    </div>
  );
}

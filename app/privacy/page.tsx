import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Privacy Policy' };

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 container mx-auto px-4 max-w-3xl pb-10 space-y-4">
        <h1 className="text-3xl font-display font-bold">Privacy Policy</h1>
        <p className="text-muted-foreground leading-relaxed"> We store the account details you provide (name, email, encrypted password) and your learning progress so the service can work. We do not sell your data. Payments, if enabled, are processed by Stripe and we never see your card number. Contact us to request deletion of your account.</p>
      </main>
      <Footer />
    </div>
  );
}

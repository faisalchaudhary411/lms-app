import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PricingSection } from '@/components/layout/PricingSection';

export const metadata = { title: 'Pricing' };

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20"><PricingSection /></main>
      <Footer />
    </div>
  );
}

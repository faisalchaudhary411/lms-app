import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/layout/HeroSection';
import { PricingSection } from '@/components/layout/PricingSection';
import { Footer } from '@/components/layout/Footer';
import { RealStats, RealCategories, RealCourses } from '@/components/home/RealSections';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <RealStats />
        <RealCategories />
        <RealCourses />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}

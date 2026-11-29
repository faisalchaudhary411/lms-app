import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = { title: 'Categories' };

const CATS = [
  ['🌐', 'Web Development', 'web-development'], ['📊', 'Data Science', 'data-science'],
  ['🤖', 'AI & Machine Learning', 'ai-ml'], ['🎨', 'UI/UX Design', 'design'],
  ['💼', 'Business', 'business'], ['📸', 'Photography', 'photography'],
  ['🎵', 'Music', 'music'], ['📣', 'Marketing', 'marketing'],
  ['☁️', 'Cloud', 'cloud'], ['📱', 'Mobile', 'mobile'],
];

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-display font-bold mb-8">Browse Categories</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {CATS.map(([icon, name, slug]) => (
            <Link key={slug} href={`/courses?category=${slug}`} className="bg-card border rounded-2xl p-5 hover:border-primary/40 transition-colors">
              <div className="text-3xl mb-2">{icon}</div>
              <div className="font-semibold text-sm">{name}</div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

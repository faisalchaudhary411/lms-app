// ─────────────────────────────────────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────────────────────────────────────
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  const LINKS: Record<string, [string, string][]> = {
    Learn: [['Browse Courses', '/courses'], ['Categories', '/categories'], ['Learning Paths', '/learning-paths'], ['Pricing', '/pricing']],
    Teach: [['Become an Instructor', '/auth/register'], ['Instructor Hub', '/instructor']],
    Company: [['About Us', '/about'], ['Contact Us', '/contact']],
    Support: [['Help Center', '/help'], ['Privacy Policy', '/privacy'], ['Terms of Service', '/terms']],
  };
  return (
    <footer className="border-t bg-card mt-20">
      <div className="container mx-auto px-4 max-w-7xl py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold">Learn<span className="text-primary">Forge</span></span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Learn at your own pace.
            </p>
          </div>
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group}>
              <h4 className="font-semibold text-sm mb-3">{group}</h4>
              <ul className="space-y-2">
                {links.map(([link, href]) => (
                  <li key={link}>
                    <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} LearnForge. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/sitemap.xml" className="hover:text-foreground">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

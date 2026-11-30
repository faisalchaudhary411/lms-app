'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  LayoutDashboard, BookOpen, GraduationCap, Trophy, Heart,
  MessageSquare, Settings, ChevronLeft, ChevronRight, Menu, X,
  BarChart2, Calendar, Users, Flame, Bell, CreditCard, Shield, Zap
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Navbar } from './Navbar';

const SIDEBAR_ITEMS = [
  { group: 'Learning', items: [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Courses', href: '/dashboard/my-courses', icon: BookOpen },
      { label: 'Security', href: '/dashboard/security', icon: BookOpen },
      { label: 'Billing', href: '/dashboard/billing', icon: BookOpen },
      { label: 'Achievements', href: '/dashboard/achievements', icon: BookOpen },
      { label: 'Analytics', href: '/dashboard/analytics', icon: BookOpen },
      { label: 'Streaks', href: '/dashboard/streaks', icon: BookOpen },
      { label: 'Calendar', href: '/dashboard/calendar', icon: BookOpen },
      { label: 'Wishlist', href: '/dashboard/wishlist', icon: BookOpen },
      { label: 'Discussions', href: '/dashboard/discussions', icon: BookOpen },
      { label: 'Study Groups', href: '/dashboard/groups', icon: BookOpen },
    { label: 'Learning Paths', href: '/learning-paths', icon: Zap },
    { label: 'Live Classes', href: '/live', icon: Calendar },
  ]},
  { group: 'Progress', items: [
    { label: 'Certificates', href: '/dashboard/certificates', icon: GraduationCap },
  ]},
  { group: 'Community', items: [
  ]},
  { group: 'Account', items: [
    { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]},
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      {/* Mobile menu bar */}
      <div className="lg:hidden fixed top-16 left-0 right-0 z-30 h-11 border-b bg-background/95 backdrop-blur flex items-center px-4">
        <button
          onClick={() => { setCollapsed(false); setMobileOpen(true); }}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
        >
          <Menu className="w-4 h-4" /> Menu
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 top-16 z-30 bg-black/60"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex pt-16">
        <aside
          className={cn(
            'fixed left-0 top-16 bottom-0 z-40 flex flex-col border-r bg-card transition-all duration-300 ease-in-out w-72',
            collapsed ? 'lg:w-16' : 'lg:w-64',
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
        >
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary"
          >
            <X className="w-4 h-4" />
          </button>

          {!collapsed && (
            <div className="p-4 border-b">
              <div className="flex items-center gap-3 pr-8 lg:pr-0">
                <Avatar className="w-10 h-10 shrink-0">
                  <AvatarImage src={session?.user?.image || ''} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold text-sm">
                    {session?.user?.name?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{session?.user?.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="level-badge">Lvl 12</span>
                    <div className="w-12 h-1 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: '65%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <nav className="flex-1 overflow-y-auto py-4">
            {SIDEBAR_ITEMS.map((group) => (
              <div key={group.group} className="mb-4">
                {!collapsed && (
                  <p className="px-4 mb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {group.group}
                  </p>
                )}
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'sidebar-item-active text-primary'
                          : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50',
                        collapsed && 'lg:justify-center lg:px-0'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1">{item.label}</span>
                          {'badge' in item && item.badge && (
                            <Badge variant="secondary" className="text-[10px] h-4 min-w-4 bg-primary/10 text-primary">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="p-3 border-t hidden lg:block">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className={cn(
                'flex items-center gap-2 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors',
                collapsed && 'justify-center'
              )}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : (<><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>)}
            </button>
          </div>
        </aside>

        <main
          className={cn(
            'flex-1 min-w-0 transition-all duration-300 min-h-[calc(100vh-4rem)] pt-11 lg:pt-0',
            collapsed ? 'lg:ml-16' : 'lg:ml-64'
          )}
        >
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

import { ReactNode, useEffect, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileSearch, 
  Library, 
  BarChart3, 
  LogOut,
  Menu,
  X,
  GitCompare,
  Calendar,
  PenLine,
  Files,
  ClipboardList,
  Timer,
  Trophy,
  Award, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import shastraLabMark from '@/assets/shastralab-mark.png';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CreditsBadge } from '@/components/Credits';
import { ConsentGate } from '@/components/legal/ConsentGate';
import { LegalFooter } from '@/components/legal/LegalFooter';
import { features } from '@/config/features';

interface AppLayoutProps {
  children: ReactNode;
}

type NavItem = { path: string; label: string; icon: LucideIcon };
type NavGroup = { label?: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  { items: [{ path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    label: 'Practice',
    items: [
      { path: '/written-practice', label: 'Written Practice', icon: PenLine },
      { path: '/mock-test', label: 'Timed Mock Test', icon: Timer },
    ],
  },
  {
    label: 'Paper analysis',
    items: [
      { path: '/analyze', label: 'Analyze Paper', icon: FileSearch },
      { path: '/batch-analyze', label: 'Batch Analyze', icon: Files },
      { path: '/compare', label: 'Compare Papers', icon: GitCompare },
      { path: '/year-over-year', label: 'Year Trends', icon: Calendar },
    ],
  },
  {
    label: 'Progress',
    items: [
      { path: '/submission-history', label: 'My Progress', icon: ClipboardList },
      { path: '/achievements', label: 'Achievements', icon: Award },
      ...(features.leaderboard ? [{ path: '/leaderboard', label: 'Leaderboard', icon: Trophy }] : []),
      { path: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Library',
    items: [
      { path: '/syllabi', label: 'Syllabi', icon: BookOpen },
      { path: '/questions', label: 'Question Bank', icon: Library },
    ],
  },
];

const settingsItem: NavItem = { path: '/settings', label: 'Settings', icon: Settings };

export default function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const renderLink = (item: NavItem) => {
    const active = isActive(item.path);
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={() => setSidebarOpen(false)}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
          active
            ? 'bg-sidebar-accent text-sidebar-foreground'
            : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
        )}
      >
        {active && (
          <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-sidebar-primary" aria-hidden />
        )}
        <item.icon
          className={cn(
            'h-[18px] w-[18px] shrink-0 transition-colors',
            active ? 'text-sidebar-primary' : 'text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80'
          )}
        />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      <ConsentGate />
      {/* Mobile menu button */}
      <button
        className={cn(
          "lg:hidden fixed top-3 z-50 p-2 rounded-md bg-card border border-border shadow-sm transition-[left] duration-300",
          sidebarOpen ? "left-[17rem]" : "left-3"
        )}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="px-5 h-16 flex items-center border-b border-sidebar-border shrink-0">
            <Link to="/dashboard" aria-label="ShastraLab home" className="flex items-center gap-2.5">
              <img src={shastraLabMark} alt="" className="h-9 w-9 rounded-lg" />
              <span className="font-display text-lg font-semibold tracking-tight text-sidebar-foreground">ShastraLab</span>
            </Link>
          </div>

          {/* Navigation (scrolls on short screens; account block stays pinned) */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 [scrollbar-width:thin]" aria-label="Main">
            {navGroups.map((group, i) => (
              <div key={group.label ?? i} className="space-y-0.5">
                {group.label && (
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                    {group.label}
                  </p>
                )}
                {group.items.map(renderLink)}
              </div>
            ))}
          </nav>

          {/* Account */}
          <div className="shrink-0 border-t border-sidebar-border px-3 py-3 space-y-1">
            <CreditsBadge />
            {renderLink(settingsItem)}
            <div className="flex items-center gap-2 rounded-md px-3 py-1.5">
              <div className="h-7 w-7 shrink-0 rounded-full bg-sidebar-accent flex items-center justify-center">
                <span className="text-xs font-semibold text-sidebar-accent-foreground">
                  {user.email?.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="flex-1 min-w-0 truncate text-xs text-sidebar-foreground/70" title={user.email ?? undefined}>
                {user.email}
              </p>
              <ThemeToggle />
              <button
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1.5 text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
            <LegalFooter compact />
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-[1400px] px-4 pb-8 pt-16 sm:px-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

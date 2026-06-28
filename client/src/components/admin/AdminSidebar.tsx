'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Factory,
  MessageSquareQuote,
  Inbox,
  FileText,
  Settings,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Industries', href: '/admin/industries', icon: Factory },
  { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Enquiries', href: '/admin/enquiries', icon: Inbox },
  { label: 'Quote Requests', href: '/admin/quotes', icon: FileText },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { admin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="flex h-screen w-64 flex-shrink-0 flex-col border-r border-navy/10 bg-white dark:border-cream/10 dark:bg-navy-dark">
      <div className="flex h-20 items-center gap-2 border-b border-navy/10 px-6 dark:border-cream/10">
        <span className="flex h-8 w-8 items-center justify-center bg-gold font-display text-sm font-bold text-navy">
          JM
        </span>
        <span className="font-display text-sm font-semibold text-navy dark:text-cream">Admin Dashboard</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-6" aria-label="Admin navigation">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-navy text-cream dark:bg-gold dark:text-navy'
                      : 'text-ink/70 hover:bg-navy/5 dark:text-cream/70 dark:hover:bg-cream/5'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-navy/10 p-4 dark:border-cream/10">
        <div className="mb-3 flex items-center justify-between rounded bg-navy/5 px-3 py-2 dark:bg-cream/5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-navy dark:text-cream">{admin?.username}</p>
            <p className="text-xs capitalize text-ink/50 dark:text-cream/50">{admin?.role.replace('_', ' ')}</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded text-ink/60 hover:bg-navy/10 dark:text-cream/60 dark:hover:bg-cream/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Log Out
        </button>
      </div>
    </aside>
  );
}

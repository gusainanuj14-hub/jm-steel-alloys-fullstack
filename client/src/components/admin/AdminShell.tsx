'use client';

import { usePathname } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    return <div className="min-h-screen bg-cream dark:bg-navy-dark">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-cream dark:bg-navy-dark">
      <AdminSidebar />
      <div className="flex-1 overflow-y-auto">
        <main className="p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

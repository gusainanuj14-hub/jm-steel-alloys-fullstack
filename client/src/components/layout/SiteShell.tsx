'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

/**
 * The public storefront and the admin dashboard need entirely different
 * chrome (marketing header/footer vs. a sidebar shell). Since the admin
 * section lives under /admin in the same App Router tree, we branch here
 * rather than duplicating <html>/<body> across two root layouts.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}

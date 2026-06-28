'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, FolderTree, Factory, MessageSquareQuote, Inbox, FileText, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StatCard } from '@/components/admin/StatCard';
import { Badge } from '@/components/ui/Badge';
import { getDashboardStats } from '@/services/settingsService';
import { DashboardStats } from '@/types';

function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-navy dark:text-cream" />
      </div>
    );
  }

  if (!stats) {
    return <p className="text-sm text-ink/60 dark:text-cream/60">Unable to load dashboard statistics.</p>;
  }

  const chartData = [
    { name: 'Products', count: stats.totals.products },
    { name: 'Categories', count: stats.totals.categories },
    { name: 'Industries', count: stats.totals.industries },
    { name: 'Testimonials', count: stats.totals.testimonials },
  ];

  return (
    <>
      <AdminPageHeader title="Dashboard" description="Overview of your storefront content and customer activity." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Products" value={stats.totals.products} icon={Package} />
        <StatCard label="Categories" value={stats.totals.categories} icon={FolderTree} />
        <StatCard label="Industries" value={stats.totals.industries} icon={Factory} />
        <StatCard label="Testimonials" value={stats.totals.testimonials} icon={MessageSquareQuote} />
        <StatCard label="Total Enquiries" value={stats.totals.enquiries} icon={Inbox} accent />
        <StatCard label="New Enquiries" value={stats.totals.newEnquiries} icon={Inbox} accent />
        <StatCard label="Quote Requests" value={stats.totals.quoteRequests} icon={FileText} accent />
        <StatCard label="Pending Quotes" value={stats.totals.pendingQuotes} icon={FileText} accent />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10">
          <h2 className="font-display text-base font-semibold text-navy dark:text-cream">Content Overview</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,42,59,0.08)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#1B2A3B" />
                <YAxis tick={{ fontSize: 12 }} stroke="#1B2A3B" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#C8941A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-navy dark:text-cream">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-medium text-gold-dark hover:underline dark:text-gold-light">
              View all
            </Link>
          </div>
          <ul className="mt-4 flex flex-col divide-y divide-navy/10 dark:divide-cream/10">
            {stats.recent.enquiries.length === 0 && (
              <p className="py-6 text-center text-sm text-ink/50 dark:text-cream/50">No enquiries yet.</p>
            )}
            {stats.recent.enquiries.map((enq) => (
              <li key={enq._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy dark:text-cream">{enq.fullName}</p>
                  <p className="truncate text-xs text-ink/50 dark:text-cream/50">{enq.productInterested}</p>
                </div>
                <Badge variant={enq.status === 'new' ? 'gold' : 'neutral'}>{enq.status.replace('_', ' ')}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

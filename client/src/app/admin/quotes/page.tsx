'use client';

import { useState, useEffect, useCallback } from 'react';
import { Trash2, Download, Mail, Phone, MapPin } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import {
  getQuoteRequests,
  updateQuoteRequest,
  deleteQuoteRequest,
  exportQuoteRequestsCSV,
} from '@/services/enquiryService';
import { QuoteRequest, QuoteStatus } from '@/types';

const STATUS_OPTIONS: { label: string; value: QuoteStatus | '' }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Quoted', value: 'quoted' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Rejected', value: 'rejected' },
];

const STATUS_BADGE: Record<QuoteStatus, 'gold' | 'neutral' | 'success' | 'danger'> = {
  pending: 'gold',
  quoted: 'neutral',
  accepted: 'success',
  rejected: 'danger',
};

function QuotesContent() {
  const { showToast } = useToast();
  const { admin } = useAuth();
  const canDelete = admin?.role === 'super_admin' || admin?.role === 'admin';
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<QuoteStatus | ''>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<QuoteRequest | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getQuoteRequests({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: status || undefined,
      });
      setQuotes(result.data);
      setTotalPages(result.pagination.totalPages || 1);
      setTotal(result.pagination.total || 0);
    } catch {
      showToast('Failed to load quote requests', 'error');
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, status]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const handleStatusChange = async (id: string, newStatus: QuoteStatus) => {
    try {
      await updateQuoteRequest(id, newStatus);
      setQuotes((prev) => prev.map((q) => (q._id === id ? { ...q, status: newStatus } : q)));
      showToast('Status updated');
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteQuoteRequest(deleteTarget._id);
      showToast('Quote request deleted successfully');
      setDeleteTarget(null);
      load();
    } catch {
      showToast('Failed to delete quote request', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Quote Requests"
        description={`${total} total requests`}
        actions={
          <a href={exportQuoteRequestsCSV()} target="_blank" rel="noopener noreferrer">
            <Button variant="outline">
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </a>
        }
      />

      <div className="flex flex-col gap-4 border border-navy/10 bg-white p-4 dark:border-cream/10 dark:bg-navy-light/10 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input placeholder="Search by name, email, location…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="sm:w-56">
          <Select value={status} onChange={(e) => setStatus(e.target.value as QuoteStatus | '')} options={STATUS_OPTIONS} />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {isLoading ? (
          <p className="py-10 text-center text-sm text-ink/50 dark:text-cream/50">Loading…</p>
        ) : quotes.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink/50 dark:text-cream/50">No quote requests found.</p>
        ) : (
          quotes.map((q) => (
            <div key={q._id} className="border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-sm font-semibold text-navy dark:text-cream">{q.customerName}</p>
                  <p className="text-xs text-ink/50 dark:text-cream/50">
                    {q.company && `${q.company} · `}
                    {new Date(q.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={q.status}
                    onChange={(e) => handleStatusChange(q._id, e.target.value as QuoteStatus)}
                    options={STATUS_OPTIONS.filter((o) => o.value)}
                    className="!py-1.5 text-xs"
                  />
                  {canDelete && (
                    <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(q)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {q.products.map((p, idx) => (
                  <Badge key={idx} variant="neutral">
                    {p.productName} × {p.quantity}
                  </Badge>
                ))}
              </div>

              {q.remarks && <p className="mt-3 text-sm text-ink/80 dark:text-cream/80">{q.remarks}</p>}

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/60 dark:text-cream/60">
                <Badge variant={STATUS_BADGE[q.status]}>{q.status}</Badge>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {q.deliveryLocation}
                </span>
                <a href={`mailto:${q.email}`} className="flex items-center gap-1 hover:text-gold-dark dark:hover:text-gold-light">
                  <Mail className="h-3.5 w-3.5" /> {q.email}
                </a>
                <a href={`tel:${q.phone}`} className="flex items-center gap-1 hover:text-gold-dark dark:hover:text-gold-light">
                  <Phone className="h-3.5 w-3.5" /> {q.phone}
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="font-mono text-sm text-ink/70 dark:text-cream/70">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete this quote request?"
        description={`The quote request from "${deleteTarget?.customerName}" will be permanently removed.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default function AdminQuotesPage() {
  return (
    <ProtectedRoute>
      <QuotesContent />
    </ProtectedRoute>
  );
}

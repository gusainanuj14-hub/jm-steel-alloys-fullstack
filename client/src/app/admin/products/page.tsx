'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Download, Search } from 'lucide-react';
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
import { getProducts, deleteProduct, exportProductsCSV } from '@/services/productService';
import { getCategories } from '@/services/categoryService';
import { Product, Category } from '@/types';

const SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Oldest First', value: 'createdAt' },
  { label: 'Name (A–Z)', value: 'name' },
  { label: 'Name (Z–A)', value: '-name' },
];

function ProductsListContent() {
  const { showToast } = useToast();
  const { admin } = useAuth();
  const canDelete = admin?.role === 'super_admin' || admin?.role === 'admin';
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getProducts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        category: category || undefined,
        sort,
      });
      setProducts(result.data);
      setTotalPages(result.pagination.totalPages || 1);
      setTotal(result.pagination.total || 0);
    } catch {
      showToast('Failed to load products', 'error');
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, category, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget._id);
      showToast('Product deleted successfully');
      setDeleteTarget(null);
      loadProducts();
    } catch {
      showToast('Failed to delete product', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Products"
        description={`${total} product${total === 1 ? '' : 's'} in your catalog`}
        actions={
          <>
            <a href={exportProductsCSV()} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="md">
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </a>
            <Link href="/admin/products/new">
              <Button variant="primary" size="md">
                <Plus className="h-4 w-4" /> Add Product
              </Button>
            </Link>
          </>
        }
      />

      <div className="flex flex-col gap-4 border border-navy/10 bg-white p-4 dark:border-cream/10 dark:bg-navy-light/10 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            placeholder="Search by name, grade…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:w-56">
          <Select
            placeholder="All categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categories.map((c) => ({ label: c.name, value: c._id }))}
          />
        </div>
        <div className="sm:w-48">
          <Select value={sort} onChange={(e) => setSort(e.target.value)} options={SORT_OPTIONS} />
        </div>
      </div>

      <div className="mt-4 overflow-x-auto border border-navy/10 bg-white dark:border-cream/10 dark:bg-navy-light/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 bg-navy/[0.02] dark:border-cream/10 dark:bg-cream/[0.02]">
            <tr>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Product</th>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Category</th>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Grade</th>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Featured</th>
              <th className="px-4 py-3 text-right font-medium text-ink/60 dark:text-cream/60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 dark:divide-cream/10">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink/50 dark:text-cream/50">
                  Loading…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink/50 dark:text-cream/50">
                  <Search className="mx-auto mb-2 h-6 w-6 opacity-50" />
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3 font-medium text-navy dark:text-cream">{product.name}</td>
                  <td className="px-4 py-3 text-ink/70 dark:text-cream/70">
                    {typeof product.category === 'string' ? '—' : product.category?.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink/70 dark:text-cream/70">{product.grade}</td>
                  <td className="px-4 py-3">
                    {product.featured ? <Badge variant="gold">Yes</Badge> : <Badge variant="neutral">No</Badge>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/products/${product._id}/edit`}>
                        <Button variant="ghost" size="sm" aria-label={`Edit ${product.name}`}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => setDeleteTarget(product)}
                        className={canDelete ? '' : 'hidden'}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
        title="Delete this product?"
        description={`"${deleteTarget?.name}" will be permanently removed, including its images. This cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <ProtectedRoute>
      <ProductsListContent />
    </ProtectedRoute>
  );
}

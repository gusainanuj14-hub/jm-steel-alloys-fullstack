'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { ProductCard, ProductCardSkeleton } from '@/components/sections/ProductCard';
import { useDebounce } from '@/hooks/useDebounce';
import { getProducts } from '@/services/productService';
import { getCategories } from '@/services/categoryService';
import { Product, Category } from '@/types';

const SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Name (A–Z)', value: 'name' },
  { label: 'Name (Z–A)', value: '-name' },
];

export function ProductsExplorer() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getProducts({
        page,
        limit: 9,
        search: debouncedSearch || undefined,
        category: category || undefined,
        sort,
      });
      setProducts(result.data);
      setTotalPages(result.pagination.totalPages || 1);
    } catch {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, category, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort]);

  return (
    <Container className="py-16 lg:py-20">
      <div className="flex flex-col gap-4 border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Search products"
            placeholder="Search by name, grade, or keyword…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:w-56">
          <Select
            label="Category"
            placeholder="All categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categories.map((c) => ({ label: c.name, value: c._id }))}
          />
        </div>
        <div className="sm:w-48">
          <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} options={SORT_OPTIONS} />
        </div>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-dashed border-navy/20 p-16 text-center dark:border-cream/20">
            <Search className="h-8 w-8 text-navy/30 dark:text-cream/30" aria-hidden="true" />
            <p className="font-display text-lg font-semibold text-navy dark:text-cream">No products found</p>
            <p className="text-sm text-ink/60 dark:text-cream/60">
              Try a different search term, or clear the category filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="font-mono text-sm text-ink/70 dark:text-cream/70">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </Container>
  );
}

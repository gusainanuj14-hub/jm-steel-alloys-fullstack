'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ProductForm } from '@/components/admin/ProductForm';
import { getProductById } from '@/services/productService';
import { Product } from '@/types';

function EditProductContent() {
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProductById(id)
      .then(setProduct)
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-navy dark:text-cream" />
      </div>
    );
  }

  if (error || !product) {
    return <p className="text-sm text-red-600">Failed to load product. It may have been deleted.</p>;
  }

  return (
    <>
      <AdminPageHeader title="Edit Product" description={`Editing "${product.name}"`} />
      <ProductForm initialProduct={product} />
    </>
  );
}

export default function EditProductPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin', 'editor']}>
      <EditProductContent />
    </ProtectedRoute>
  );
}

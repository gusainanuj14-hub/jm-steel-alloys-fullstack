'use client';

import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin', 'editor']}>
      <AdminPageHeader title="Add Product" description="Create a new product listing for the storefront." />
      <ProductForm />
    </ProtectedRoute>
  );
}

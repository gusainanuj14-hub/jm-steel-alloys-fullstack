'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { CategoryModal } from '@/components/admin/CategoryModal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/services/categoryService';
import { Category } from '@/types';
import { CategoryFormValues } from '@/lib/validationSchemas';

function CategoriesContent() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setCategories(await getCategories());
    } catch {
      showToast('Failed to load categories', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (values: CategoryFormValues) => {
    setIsSaving(true);
    try {
      if (editTarget) {
        await updateCategory(editTarget._id, values);
        showToast('Category updated successfully');
      } else {
        await createCategory(values);
        showToast('Category created successfully');
      }
      setModalOpen(false);
      setEditTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save category', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCategory(deleteTarget._id);
      showToast('Category deleted successfully');
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete category', 'error');
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Categories"
        description={`${categories.length} categories`}
        actions={
          <Button onClick={() => { setEditTarget(null); setModalOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Category
          </Button>
        }
      />

      <div className="overflow-x-auto border border-navy/10 bg-white dark:border-cream/10 dark:bg-navy-light/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 bg-navy/[0.02] dark:border-cream/10 dark:bg-cream/[0.02]">
            <tr>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Name</th>
              <th className="px-4 py-3 font-medium text-ink/60 dark:text-cream/60">Description</th>
              <th className="px-4 py-3 text-right font-medium text-ink/60 dark:text-cream/60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 dark:divide-cream/10">
            {isLoading ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-ink/50 dark:text-cream/50">Loading…</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-ink/50 dark:text-cream/50">No categories yet.</td></tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="px-4 py-3 font-medium text-navy dark:text-cream">{cat.name}</td>
                  <td className="max-w-md truncate px-4 py-3 text-ink/70 dark:text-cream/70">{cat.description}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditTarget(cat); setModalOpen(true); }}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(cat)}>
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

      <CategoryModal
        isOpen={modalOpen}
        initial={editTarget}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete this category?"
        description={`"${deleteTarget?.name}" will be permanently removed. This is only possible if no products currently use this category — you'll see an error here if any do.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default function AdminCategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
      <CategoriesContent />
    </ProtectedRoute>
  );
}

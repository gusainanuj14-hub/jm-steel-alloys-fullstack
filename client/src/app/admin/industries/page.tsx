'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { IndustryModal } from '@/components/admin/IndustryModal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { getIndustries, createIndustry, updateIndustry, deleteIndustry } from '@/services/industryService';
import { Industry } from '@/types';
import { IndustryFormValues } from '@/lib/validationSchemas';

function IndustriesContent() {
  const { showToast } = useToast();
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Industry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Industry | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setIndustries(await getIndustries());
    } catch {
      showToast('Failed to load industries', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (values: IndustryFormValues, imageFile: File | null) => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('description', values.description);
      if (values.icon) formData.append('icon', values.icon);
      if (imageFile) formData.append('image', imageFile);

      if (editTarget) {
        await updateIndustry(editTarget._id, formData);
        showToast('Industry updated successfully');
      } else {
        await createIndustry(formData);
        showToast('Industry created successfully');
      }
      setModalOpen(false);
      setEditTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save industry', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteIndustry(deleteTarget._id);
      showToast('Industry deleted successfully');
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete industry', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Industries"
        description={`${industries.length} industries listed`}
        actions={
          <Button onClick={() => { setEditTarget(null); setModalOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Industry
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p className="text-sm text-ink/50 dark:text-cream/50">Loading…</p>
        ) : industries.length === 0 ? (
          <p className="text-sm text-ink/50 dark:text-cream/50">No industries yet.</p>
        ) : (
          industries.map((industry) => (
            <div key={industry._id} className="flex flex-col border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10">
              <span className="text-2xl">{industry.icon || '🏭'}</span>
              <h3 className="mt-3 font-display text-base font-semibold text-navy dark:text-cream">{industry.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-ink/70 dark:text-cream/70">{industry.description}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => { setEditTarget(industry); setModalOpen(true); }}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(industry)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <IndustryModal
        isOpen={modalOpen}
        initial={editTarget}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete this industry?"
        description={`"${deleteTarget?.name}" will be permanently removed from the storefront.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default function AdminIndustriesPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
      <IndustriesContent />
    </ProtectedRoute>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { TestimonialModal } from '@/components/admin/TestimonialModal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '@/services/testimonialService';
import { Testimonial } from '@/types';
import { TestimonialFormValues } from '@/lib/validationSchemas';

function TestimonialsContent() {
  const { showToast } = useToast();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Testimonial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setTestimonials(await getTestimonials(true));
    } catch {
      showToast('Failed to load testimonials', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (values: TestimonialFormValues, imageFile: File | null) => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) => formData.append(key, String(val)));
      if (imageFile) formData.append('image', imageFile);

      if (editTarget) {
        await updateTestimonial(editTarget._id, formData);
        showToast('Testimonial updated successfully');
      } else {
        await createTestimonial(formData);
        showToast('Testimonial created successfully');
      }
      setModalOpen(false);
      setEditTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save testimonial', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteTestimonial(deleteTarget._id);
      showToast('Testimonial deleted successfully');
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete testimonial', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Testimonials"
        description={`${testimonials.length} testimonials`}
        actions={
          <Button onClick={() => { setEditTarget(null); setModalOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Testimonial
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p className="text-sm text-ink/50 dark:text-cream/50">Loading…</p>
        ) : testimonials.length === 0 ? (
          <p className="text-sm text-ink/50 dark:text-cream/50">No testimonials yet.</p>
        ) : (
          testimonials.map((t) => (
            <div key={t._id} className="flex flex-col border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10">
              <div className="flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5" fill={i < t.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-ink/70 dark:text-cream/70">&ldquo;{t.review}&rdquo;</p>
              <p className="mt-3 text-sm font-semibold text-navy dark:text-cream">{t.customerName}</p>
              <p className="text-xs text-ink/50 dark:text-cream/50">{t.designation}, {t.company}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => { setEditTarget(t); setModalOpen(true); }}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(t)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <TestimonialModal
        isOpen={modalOpen}
        initial={editTarget}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete this testimonial?"
        description={`The testimonial from "${deleteTarget?.customerName}" will be permanently removed.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default function AdminTestimonialsPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
      <TestimonialsContent />
    </ProtectedRoute>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, X, Upload } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { industryFormSchema, IndustryFormValues } from '@/lib/validationSchemas';
import { Industry } from '@/types';

interface IndustryModalProps {
  isOpen: boolean;
  initial?: Industry | null;
  isSaving: boolean;
  onSubmit: (values: IndustryFormValues, imageFile: File | null) => void;
  onClose: () => void;
}

export function IndustryModal({ isOpen, initial, isSaving, onSubmit, onClose }: IndustryModalProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IndustryFormValues>({
    resolver: zodResolver(industryFormSchema),
    defaultValues: { name: '', description: '', icon: '' },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ name: initial?.name || '', description: initial?.description || '', icon: initial?.icon || '' });
      setImageFile(null);
    }
  }, [isOpen, initial, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-dark">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy dark:text-cream">
            {initial ? 'Edit Industry' : 'Add Industry'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink/50 hover:text-ink dark:text-cream/50">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit((values) => onSubmit(values, imageFile))} className="mt-5 flex flex-col gap-4" noValidate>
          <Input label="Name" required error={errors.name?.message} {...register('name')} />
          <Textarea label="Description" required rows={3} error={errors.description?.message} {...register('description')} />
          <Input label="Icon (emoji, optional)" placeholder="e.g. 🛢️" error={errors.icon?.message} {...register('icon')} />
          <div>
            <label className="text-sm font-medium text-navy dark:text-cream">Image</label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 border border-dashed border-navy/20 px-4 py-3 text-xs text-ink/60 hover:bg-navy/[0.02] dark:border-cream/20 dark:text-cream/60">
              <Upload className="h-4 w-4" />
              {imageFile ? imageFile.name : 'Upload image (optional)'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </label>
          </div>
          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              <Save className="h-4 w-4" /> Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

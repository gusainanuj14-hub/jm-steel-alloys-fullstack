'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Save, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { categoryFormSchema, CategoryFormValues } from '@/lib/validationSchemas';
import { Category } from '@/types';

interface CategoryModalProps {
  isOpen: boolean;
  initial?: Category | null;
  isSaving: boolean;
  onSubmit: (values: CategoryFormValues) => void;
  onClose: () => void;
}

export function CategoryModal({ isOpen, initial, isSaving, onSubmit, onClose }: CategoryModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: '', description: '' },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ name: initial?.name || '', description: initial?.description || '' });
    }
  }, [isOpen, initial, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-dark">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy dark:text-cream">
            {initial ? 'Edit Category' : 'Add Category'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink/50 hover:text-ink dark:text-cream/50">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4" noValidate>
          <Input label="Name" required error={errors.name?.message} {...register('name')} />
          <Textarea label="Description" required rows={3} error={errors.description?.message} {...register('description')} />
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

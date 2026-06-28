'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, X, Upload, Star } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { testimonialFormSchema, TestimonialFormValues } from '@/lib/validationSchemas';
import { Testimonial } from '@/types';

interface TestimonialModalProps {
  isOpen: boolean;
  initial?: Testimonial | null;
  isSaving: boolean;
  onSubmit: (values: TestimonialFormValues, imageFile: File | null) => void;
  onClose: () => void;
}

export function TestimonialModal({ isOpen, initial, isSaving, onSubmit, onClose }: TestimonialModalProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: { customerName: '', company: '', designation: '', review: '', rating: 5 },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        customerName: initial?.customerName || '',
        company: initial?.company || '',
        designation: initial?.designation || '',
        review: initial?.review || '',
        rating: initial?.rating || 5,
      });
      setImageFile(null);
    }
  }, [isOpen, initial, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-dark">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy dark:text-cream">
            {initial ? 'Edit Testimonial' : 'Add Testimonial'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink/50 hover:text-ink dark:text-cream/50">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit((values) => onSubmit(values, imageFile))} className="mt-5 flex flex-col gap-4" noValidate>
          <Input label="Customer Name" required error={errors.customerName?.message} {...register('customerName')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Company" required error={errors.company?.message} {...register('company')} />
            <Input label="Designation" required error={errors.designation?.message} {...register('designation')} />
          </div>
          <Textarea label="Review" required rows={3} error={errors.review?.message} {...register('review')} />

          <div>
            <label className="text-sm font-medium text-navy dark:text-cream">Rating</label>
            <Controller
              control={control}
              name="rating"
              render={({ field }) => (
                <div className="mt-1.5 flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => field.onChange(star)} aria-label={`${star} stars`}>
                      <Star
                        className={`h-6 w-6 ${star <= field.value ? 'text-gold' : 'text-navy/20 dark:text-cream/20'}`}
                        fill={star <= field.value ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-navy dark:text-cream">Photo (optional)</label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 border border-dashed border-navy/20 px-4 py-3 text-xs text-ink/60 hover:bg-navy/[0.02] dark:border-cream/20 dark:text-cream/60">
              <Upload className="h-4 w-4" />
              {imageFile ? imageFile.name : 'Upload photo'}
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

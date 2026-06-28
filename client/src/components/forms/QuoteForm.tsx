'use client';

import { useState, Suspense } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { Plus, Trash2, CheckCircle2, Send } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { quoteFormSchema, QuoteFormValues } from '@/lib/validationSchemas';
import { submitQuoteRequest } from '@/services/enquiryService';

function QuoteFormInner() {
  const searchParams = useSearchParams();
  const prefilledProduct = searchParams.get('product') || '';

  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      customerName: '',
      company: '',
      email: '',
      phone: '',
      products: [{ productName: prefilledProduct, quantity: '' }],
      quantity: '',
      deliveryLocation: '',
      remarks: '',
      website: '',
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'products' });

  const onSubmit = async (values: QuoteFormValues) => {
    setServerError(null);
    try {
      await submitQuoteRequest(values);
      setIsSuccess(true);
      reset();
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message || 'Something went wrong submitting your request. Please try again.'
      );
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center gap-4 border border-navy/10 bg-white p-12 text-center dark:border-cream/10 dark:bg-navy-light/10">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" aria-hidden="true" />
        <h3 className="font-display text-xl font-semibold text-navy dark:text-cream">Quote request received</h3>
        <p className="max-w-sm text-sm text-ink/70 dark:text-cream/70">
          Our team will review your requirement and respond with pricing within 24 hours.
        </p>
        <Button variant="outline" onClick={() => setIsSuccess(false)}>
          Submit Another Request
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6 border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10 sm:p-8"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Your Name" required placeholder="Full name" error={errors.customerName?.message} {...register('customerName')} />
        <Input label="Company" placeholder="Company name (optional)" error={errors.company?.message} {...register('company')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Email" type="email" required placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
        <Input label="Phone" required placeholder="+91 98765 43210" error={errors.phone?.message} {...register('phone')} />
      </div>

      <div>
        <p className="text-sm font-medium text-navy dark:text-cream">
          Products <span className="text-gold">*</span>
        </p>
        <div className="mt-3 flex flex-col gap-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Product name / grade"
                  error={errors.products?.[index]?.productName?.message}
                  {...register(`products.${index}.productName`)}
                />
              </div>
              <div className="w-32">
                <Input
                  placeholder="Qty"
                  error={errors.products?.[index]?.quantity?.message}
                  {...register(`products.${index}.quantity`)}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fields.length > 1 && remove(index)}
                aria-label="Remove product line"
                disabled={fields.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => append({ productName: '', quantity: '' })}
        >
          <Plus className="h-4 w-4" /> Add Another Product
        </Button>
        {errors.products?.message && <p className="mt-2 text-xs text-red-600">{errors.products.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Total Quantity / Volume"
          required
          placeholder="e.g. 500 meters"
          error={errors.quantity?.message}
          {...register('quantity')}
        />
        <Input
          label="Delivery Location"
          required
          placeholder="City, State"
          error={errors.deliveryLocation?.message}
          {...register('deliveryLocation')}
        />
      </div>

      <Textarea
        label="Remarks"
        placeholder="Any additional requirements, timelines, or certifications needed…"
        error={errors.remarks?.message}
        {...register('remarks')}
      />

      {serverError && (
        <p className="text-sm text-red-600" role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" isLoading={isSubmitting} className="self-start">
        <Send className="h-4 w-4" /> Submit Quote Request
      </Button>
    </form>
  );
}

export function QuoteForm() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse border border-navy/10 dark:border-cream/10" />}>
      <QuoteFormInner />
    </Suspense>
  );
}

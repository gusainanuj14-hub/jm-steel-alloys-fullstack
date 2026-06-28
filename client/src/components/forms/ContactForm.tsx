'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Send } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { contactFormSchema, ContactFormValues } from '@/lib/validationSchemas';
import { submitContactForm } from '@/services/enquiryService';

export function ContactForm() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { fullName: '', company: '', phone: '', email: '', productInterested: '', message: '', website: '' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    try {
      await submitContactForm(values);
      setIsSuccess(true);
      reset();
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message || 'Something went wrong submitting your enquiry. Please try again.'
      );
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center gap-4 border border-navy/10 bg-white p-12 text-center dark:border-cream/10 dark:bg-navy-light/10">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" aria-hidden="true" />
        <h3 className="font-display text-xl font-semibold text-navy dark:text-cream">Enquiry sent</h3>
        <p className="max-w-sm text-sm text-ink/70 dark:text-cream/70">
          Thank you for reaching out. We&apos;ve emailed you a confirmation and our team will respond within 24
          hours.
        </p>
        <Button variant="outline" onClick={() => setIsSuccess(false)}>
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10 sm:p-8"
      noValidate
    >
      {/* Honeypot field — hidden from real users, bots tend to fill every field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Full Name" required placeholder="Your name" error={errors.fullName?.message} {...register('fullName')} />
        <Input label="Company" placeholder="Company name (optional)" error={errors.company?.message} {...register('company')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Phone" required placeholder="+91 98765 43210" error={errors.phone?.message} {...register('phone')} />
        <Input label="Email" type="email" required placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
      </div>

      <Input
        label="Product of Interest"
        required
        placeholder="e.g. SS 316 Pipe Fittings"
        error={errors.productInterested?.message}
        {...register('productInterested')}
      />

      <Textarea
        label="Message"
        required
        placeholder="Tell us about your requirement — grade, quantity, application…"
        error={errors.message?.message}
        {...register('message')}
      />

      {serverError && (
        <p className="text-sm text-red-600" role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" isLoading={isSubmitting} className="self-start">
        <Send className="h-4 w-4" /> Send Enquiry
      </Button>
    </form>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Globe, Mail as MailIcon } from 'lucide-react';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';
import { siteSettingsFormSchema, SiteSettingsFormValues, emailSettingsFormSchema, EmailSettingsFormValues } from '@/lib/validationSchemas';
import { getAdminSettings, updateSiteSettings, updateEmailSettings } from '@/services/settingsService';

function SiteSettingsTab() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SiteSettingsFormValues>({ resolver: zodResolver(siteSettingsFormSchema) });

  useEffect(() => {
    getAdminSettings()
      .then((data) => reset(data.site))
      .finally(() => setIsLoading(false));
  }, [reset]);

  const onSubmit = async (values: SiteSettingsFormValues) => {
    try {
      await updateSiteSettings(values);
      showToast('Website settings saved');
    } catch {
      showToast('Failed to save settings', 'error');
    }
  };

  if (isLoading) return <p className="text-sm text-ink/50 dark:text-cream/50">Loading…</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Site Name" required error={errors.siteName?.message} {...register('siteName')} />
        <Input label="Phone" required error={errors.phone?.message} {...register('phone')} />
      </div>
      <Input label="Tagline" error={errors.tagline?.message} {...register('tagline')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Email" type="email" required error={errors.email?.message} {...register('email')} />
        <Input label="WhatsApp Number" error={errors.whatsapp?.message} {...register('whatsapp')} />
      </div>
      <Textarea label="Address" required rows={2} error={errors.address?.message} {...register('address')} />
      <Input label="Business Hours" error={errors.businessHours?.message} {...register('businessHours')} />
      <div className="flex items-center gap-2">
        <input id="maintenanceMode" type="checkbox" className="h-4 w-4" {...register('maintenanceMode')} />
        <label htmlFor="maintenanceMode" className="text-sm font-medium text-navy dark:text-cream">
          Enable Maintenance Mode
        </label>
      </div>
      <Button type="submit" isLoading={isSubmitting} className="self-start">
        <Save className="h-4 w-4" /> Save Website Settings
      </Button>
    </form>
  );
}

function EmailSettingsTab() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EmailSettingsFormValues>({ resolver: zodResolver(emailSettingsFormSchema) });

  useEffect(() => {
    getAdminSettings()
      .then((data) => reset(data.email))
      .finally(() => setIsLoading(false));
  }, [reset]);

  const onSubmit = async (values: EmailSettingsFormValues) => {
    try {
      await updateEmailSettings(values);
      showToast('Email settings saved');
    } catch {
      showToast('Failed to save settings', 'error');
    }
  };

  if (isLoading) return <p className="text-sm text-ink/50 dark:text-cream/50">Loading…</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <Input
        label="Admin Notification Email"
        type="email"
        required
        hint="New enquiries and quote requests will be sent here."
        error={errors.adminNotifyEmail?.message}
        {...register('adminNotifyEmail')}
      />
      <div className="flex items-center gap-2">
        <input id="sendAdminNotification" type="checkbox" className="h-4 w-4" {...register('sendAdminNotification')} />
        <label htmlFor="sendAdminNotification" className="text-sm font-medium text-navy dark:text-cream">
          Send admin notification on new submissions
        </label>
      </div>
      <div className="flex items-center gap-2">
        <input id="sendCustomerConfirmation" type="checkbox" className="h-4 w-4" {...register('sendCustomerConfirmation')} />
        <label htmlFor="sendCustomerConfirmation" className="text-sm font-medium text-navy dark:text-cream">
          Send confirmation email to customer
        </label>
      </div>
      <Button type="submit" isLoading={isSubmitting} className="self-start">
        <Save className="h-4 w-4" /> Save Email Settings
      </Button>
    </form>
  );
}

function SettingsContent() {
  const [tab, setTab] = useState<'site' | 'email'>('site');

  return (
    <>
      <AdminPageHeader title="Settings" description="Manage website information and email notification preferences." />

      <div className="flex gap-2 border-b border-navy/10 dark:border-cream/10">
        <button
          type="button"
          onClick={() => setTab('site')}
          className={cn(
            'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium',
            tab === 'site' ? 'border-gold text-navy dark:text-cream' : 'border-transparent text-ink/50 dark:text-cream/50'
          )}
        >
          <Globe className="h-4 w-4" /> Website Settings
        </button>
        <button
          type="button"
          onClick={() => setTab('email')}
          className={cn(
            'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium',
            tab === 'email' ? 'border-gold text-navy dark:text-cream' : 'border-transparent text-ink/50 dark:text-cream/50'
          )}
        >
          <MailIcon className="h-4 w-4" /> Email Settings
        </button>
      </div>

      <div className="mt-6 max-w-2xl border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10">
        {tab === 'site' ? <SiteSettingsTab /> : <EmailSettingsTab />}
      </div>
    </>
  );
}

export default function AdminSettingsPage() {
  return (
    <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
      <SettingsContent />
    </ProtectedRoute>
  );
}

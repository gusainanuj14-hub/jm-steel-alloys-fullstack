'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';
import logo from '@/assets/logo.jpeg';  
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { loginFormSchema, LoginFormValues } from '@/lib/validationSchemas';
import { useAuth } from '@/context/AuthContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { username: '', password: '' },
  });

  if (isAuthenticated) {
    router.replace('/admin/dashboard');
  }

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.username, values.password);
      router.replace('/admin/dashboard');
    } catch (err: any) {
      setServerError(err?.response?.data?.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src={logo} alt="RMI Metals" className="h-12 w-12 object-contain" />
          <h1 className="mt-4 font-display text-2xl font-bold text-navy dark:text-cream">Admin Login</h1>
          <p className="mt-1 text-sm text-ink/60 dark:text-cream/60">Sign in to manage RMI Metals</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 border border-navy/10 bg-white p-8 dark:border-cream/10 dark:bg-navy-light/10"
          noValidate
        >
          <Input
            label="Username or Email"
            required
            autoComplete="username"
            error={errors.username?.message}
            {...register('username')}
          />
          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {serverError && (
            <p className="text-sm text-red-600" role="alert">
              {serverError}
            </p>
          )}

          <Button type="submit" size="lg" isLoading={isSubmitting}>
            <LogIn className="h-4 w-4" /> Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}

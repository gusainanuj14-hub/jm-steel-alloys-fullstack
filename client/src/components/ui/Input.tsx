import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, required, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-navy dark:text-cream">
            {label}
            {required && <span className="text-gold ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            'w-full border bg-white px-4 py-2.5 text-sm text-ink transition-colors duration-150',
            'placeholder:text-ink/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
            'dark:bg-navy-light/20 dark:text-cream dark:border-cream/20',
            error ? 'border-red-500' : 'border-navy/20 focus:border-navy dark:focus:border-gold',
            className
          )}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${inputId}-hint`} className="text-xs text-ink/50 dark:text-cream/50">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

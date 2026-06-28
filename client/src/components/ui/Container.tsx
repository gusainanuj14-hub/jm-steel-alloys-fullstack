import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Container({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mx-auto w-full max-w-7xl px-6 lg:px-10', className)} {...props}>
      {children}
    </div>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export function SectionHeading({ eyebrow, title, description, align = 'left', light = false }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <p
          className={cn(
            'mb-3 font-mono text-xs uppercase tracking-[0.2em]',
            light ? 'text-gold-light' : 'text-gold-dark'
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-3xl font-semibold leading-tight sm:text-4xl',
          light ? 'text-cream' : 'text-navy dark:text-cream'
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('mt-4 text-base leading-relaxed', light ? 'text-cream/70' : 'text-ink/70 dark:text-cream/70')}>
          {description}
        </p>
      )}
    </div>
  );
}

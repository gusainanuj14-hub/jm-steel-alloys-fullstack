import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center gap-4 border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10">
      <div
        className={cn(
          'flex h-11 w-11 flex-shrink-0 items-center justify-center',
          accent ? 'bg-gold/15 text-gold-dark dark:text-gold-light' : 'bg-navy/5 text-navy dark:bg-cream/10 dark:text-cream'
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <p className="font-display text-2xl font-bold text-navy dark:text-cream">{value}</p>
        <p className="text-xs text-ink/60 dark:text-cream/60">{label}</p>
      </div>
    </div>
  );
}

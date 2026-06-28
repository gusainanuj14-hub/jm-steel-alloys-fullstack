import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Product, Category } from '@/types';
import { Badge } from '@/components/ui/Badge';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600&q=80';

const resolveImageSrc = (src?: string): string => {
  if (!src) return FALLBACK_IMAGE;
  if (src.startsWith('http')) return src;
  if (src.includes('placeholder')) return FALLBACK_IMAGE;
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${apiOrigin}${src}`;
};

export function ProductCard({ product }: { product: Product }) {
  const categoryName = typeof product.category === 'string' ? '' : (product.category as Category)?.name;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col border border-navy/10 bg-white transition-shadow hover:shadow-xl dark:border-cream/10 dark:bg-navy-light/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        <img
          src={resolveImageSrc(product.image)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.featured && (
          <Badge variant="gold" className="absolute left-3 top-3">
            Featured
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {categoryName && (
          <p className="font-mono text-[11px] uppercase tracking-wide text-gold-dark dark:text-gold-light">
            {categoryName}
          </p>
        )}
        <h3 className="mt-1.5 font-display text-lg font-semibold text-navy dark:text-cream">{product.name}</h3>
        <p className="mt-1 font-mono text-xs text-ink/60 dark:text-cream/60">Grade: {product.grade}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/70 dark:text-cream/70">
          {product.description}
        </p>

        <div className="mt-4 flex items-center gap-1 text-sm font-medium text-navy group-hover:text-gold-dark dark:text-cream dark:group-hover:text-gold-light">
          View specifications
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col border border-navy/10 bg-white dark:border-cream/10 dark:bg-navy-light/10">
      <div className="aspect-[4/3] animate-pulse bg-navy/10 dark:bg-cream/10" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="h-3 w-1/3 animate-pulse bg-navy/10 dark:bg-cream/10" />
        <div className="h-5 w-2/3 animate-pulse bg-navy/10 dark:bg-cream/10" />
        <div className="h-3 w-1/2 animate-pulse bg-navy/10 dark:bg-cream/10" />
        <div className="mt-2 h-3 w-full animate-pulse bg-navy/10 dark:bg-cream/10" />
        <div className="h-3 w-3/4 animate-pulse bg-navy/10 dark:bg-cream/10" />
      </div>
    </div>
  );
}

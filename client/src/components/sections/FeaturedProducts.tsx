import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ProductCard } from '@/components/sections/ProductCard';
import { Product } from '@/types';

async function fetchFeaturedProducts(): Promise<Product[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const res = await fetch(`${apiUrl}/products?featured=true&limit=6`, {
      next: { revalidate: 300 }, // ISR — re-fetch at most every 5 minutes
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function FeaturedProducts() {
  const products = await fetchFeaturedProducts();

  return (
    <section className="bg-cream-dark py-20 dark:bg-navy lg:py-28" id="products">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Product Range"
            title="Stocked, certified, ready to ship."
            description="A snapshot of our most-requested categories. Full specifications and gallery available on every product page."
          />
          <Link href="/products" className="hidden sm:block">
            <Button variant="outline">
              View All Products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-dashed border-navy/20 p-12 text-center text-sm text-ink/50 dark:border-cream/20 dark:text-cream/50">
            Product catalog will appear here once items are added in the admin dashboard.
          </div>
        )}

        <Link href="/products" className="mt-8 block sm:hidden">
          <Button variant="outline" className="w-full">
            View All Products <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </Container>
    </section>
  );
}

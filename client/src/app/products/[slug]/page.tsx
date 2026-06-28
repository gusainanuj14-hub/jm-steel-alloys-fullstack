import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Download, MessageSquareText, FileCheck2 } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Product, Category } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1200&q=80';

const resolveSrc = (src?: string): string => {
  if (!src) return FALLBACK_IMAGE;
  if (src.startsWith('http')) return src;
  if (src.includes('placeholder')) return FALLBACK_IMAGE;
  return `${API_ORIGIN}${src}`;
};

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/products/${slug}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) return { title: 'Product Not Found' };

  const title = product.metaTitle || `${product.name} — ${product.grade}`;
  const description = product.metaDescription || product.description.slice(0, 160);

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: resolveSrc(product.image) }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [resolveSrc(product.image)],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) notFound();

  const categoryName = typeof product.category === 'string' ? '' : (product.category as Category)?.name;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: resolveSrc(product.image),
    category: categoryName,
    additionalProperty: product.specifications.map((s) => ({
      '@type': 'PropertyValue',
      name: s.key,
      value: s.value,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="aspect-[4/3] overflow-hidden border border-navy/10 dark:border-cream/10">
              <img src={resolveSrc(product.image)} alt={product.name} className="h-full w-full object-cover" />
            </div>
            {product.gallery && product.gallery.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.gallery.slice(0, 4).map((img, idx) => (
                  <div key={idx} className="aspect-square overflow-hidden border border-navy/10 dark:border-cream/10">
                    <img
                      src={resolveSrc(img)}
                      alt={`${product.name} gallery image ${idx + 1}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {categoryName && (
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-gold-dark dark:text-gold-light">
                {categoryName}
              </p>
            )}
            <h1 className="mt-2 font-display text-3xl font-bold text-navy dark:text-cream sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Badge variant="gold">Grade: {product.grade}</Badge>
              {product.featured && <Badge variant="neutral">Featured</Badge>}
            </div>

            <p className="mt-6 text-base leading-relaxed text-ink/80 dark:text-cream/80">{product.description}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={`/quote?product=${encodeURIComponent(product.name)}`} className="flex-1">
                <Button variant="primary" size="lg" className="w-full">
                  <MessageSquareText className="h-4 w-4" /> Inquire About This Product
                </Button>
              </Link>
              {product.brochureUrl && (
                <a
                  href={`${API_ORIGIN}${product.brochureUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" size="lg" className="w-full">
                    <Download className="h-4 w-4" /> Download Brochure
                  </Button>
                </a>
              )}
            </div>

            {/* Specifications table */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-10">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy dark:text-cream">
                  <FileCheck2 className="h-5 w-5 text-gold" aria-hidden="true" /> Specifications
                </h2>
                <dl className="mt-4 divide-y divide-navy/10 border border-navy/10 dark:divide-cream/10 dark:border-cream/10">
                  {product.specifications.map((spec) => (
                    <div key={spec.key} className="grid grid-cols-2 gap-4 px-4 py-3">
                      <dt className="text-sm font-medium text-ink/60 dark:text-cream/60">{spec.key}</dt>
                      <dd className="font-mono text-sm text-navy dark:text-cream">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}

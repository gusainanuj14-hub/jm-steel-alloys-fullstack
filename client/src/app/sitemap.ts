import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/constants';
import { Product } from '@/types';

async function fetchAllProductSlugs(): Promise<Product[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const res = await fetch(`${apiUrl}/products?limit=1000`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE.url}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE.url}/industries`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/contact`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE.url}/quote`, changeFrequency: 'monthly', priority: 0.6 },
  ];

  const products = await fetchAllProductSlugs();
  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE.url}/products/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}

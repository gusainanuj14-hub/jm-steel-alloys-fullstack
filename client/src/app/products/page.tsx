import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { ProductsExplorer } from '@/components/sections/ProductsExplorer';

export const metadata: Metadata = {
  title: 'Products',
  description:
    'Browse our full range of stainless steel pipes, tubes, fittings, flanges, sheets, plates and fasteners.',
  alternates: { canonical: '/products' },
};

export default function ProductsPage() {
  return (
    <>
      <section className="bg-navy py-16 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Catalog"
            title="Every grade, standard, and size we keep in stock."
            description="Search by name or grade, filter by category, and open any product for full specifications, gallery, and a downloadable brochure."
            light
          />
        </Container>
      </section>
      <ProductsExplorer />
    </>
  );
}

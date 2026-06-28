import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { Industries } from '@/components/sections/Industries';
import { CTA } from '@/components/sections/CTA';

export const metadata: Metadata = {
  title: 'Industries We Serve',
  description:
    'JM Metal & Alloys supplies certified stainless steel products to Oil & Gas, Petrochemical, Pharmaceutical, Food Processing, Power, Marine, Construction and Automobile industries.',
  alternates: { canonical: '/industries' },
};

export default function IndustriesPage() {
  return (
    <>
      <section className="bg-navy py-16 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Industries"
            title="Different industries. The same standard for certification."
            description="Whatever sector you supply, the material we ship carries the same traceability and mill certification — because the consequences of getting it wrong don't change."
            light
          />
        </Container>
      </section>
      <Industries />
      <CTA />
    </>
  );
}

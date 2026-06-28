import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { About } from '@/components/sections/About';
import { WhyChooseUs } from '@/components/sections/WhyChooseUs';
import { Testimonials } from '@/components/sections/Testimonials';
import { CTA } from '@/components/sections/CTA';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'JM Metal & Alloys has supplied certified stainless steel and alloy products to Indian industry for over 15 years.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-navy py-16 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="About JM Metal & Alloys"
            title="A supplier engineers trust to get the grade right."
            description="We started as a small stockist of stainless pipe and fittings in Mumbai. Fifteen years later, we supply certified material to fabricators, EPCs, and OEMs across the country — without ever cutting a corner on traceability."
            light
          />
        </Container>
      </section>
      <About />
      <WhyChooseUs />
      <Testimonials />
      <CTA />
    </>
  );
}

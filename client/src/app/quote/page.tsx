import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { QuoteForm } from '@/components/forms/QuoteForm';

export const metadata: Metadata = {
  title: 'Request a Quote',
  description: 'Submit your bill of materials and get a quote from JM Metal & Alloys within 24 hours.',
  alternates: { canonical: '/quote' },
};

export default function QuotePage() {
  return (
    <>
      <section className="bg-navy py-16 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Request a Quote"
            title="List what you need. We'll price it against current stock."
            description="Add one line per product and grade. Our team will respond with pricing and lead time within 24 hours."
            light
          />
        </Container>
      </section>

      <Container className="max-w-3xl py-16 lg:py-20">
        <QuoteForm />
      </Container>
    </>
  );
}

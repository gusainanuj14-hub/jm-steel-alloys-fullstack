import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export function CTA() {
  return (
    <section className="bg-navy-dark py-16">
      <Container className="flex flex-col items-center gap-6 text-center">
        <h2 className="max-w-xl font-display text-2xl font-semibold text-cream sm:text-3xl">
          Have a bill of materials ready? Send it over — we&apos;ll quote it within 24 hours.
        </h2>
        <Link href="/quote">
          <Button variant="secondary" size="lg">
            Request a Quote <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </Container>
    </section>
  );
}

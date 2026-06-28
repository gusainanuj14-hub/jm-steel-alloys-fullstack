import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-gold-dark dark:text-gold-light">Error 404</p>
      <h1 className="font-display text-3xl font-bold text-navy dark:text-cream sm:text-4xl">
        That page isn&apos;t in our catalog.
      </h1>
      <p className="max-w-md text-sm text-ink/70 dark:text-cream/70">
        The page you&apos;re looking for may have moved or no longer exists. Try the homepage or browse our
        products.
      </p>
      <div className="mt-4 flex gap-3">
        <Link href="/">
          <Button variant="primary">Go Home</Button>
        </Link>
        <Link href="/products">
          <Button variant="outline">Browse Products</Button>
        </Link>
      </div>
    </Container>
  );
}

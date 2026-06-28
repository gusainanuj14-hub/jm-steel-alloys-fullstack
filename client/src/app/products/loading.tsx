import { Container } from '@/components/ui/Container';
import { ProductCardSkeleton } from '@/components/sections/ProductCard';

export default function Loading() {
  return (
    <Container className="py-16">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </Container>
  );
}

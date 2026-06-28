import { Star } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { Testimonial } from '@/types';

async function fetchTestimonials(): Promise<Testimonial[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const res = await fetch(`${apiUrl}/testimonials`, { next: { revalidate: 600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function Testimonials() {
  const testimonials = await fetchTestimonials();

  if (testimonials.length === 0) return null;

  return (
    <section className="bg-cream-dark py-20 dark:bg-navy lg:py-28">
      <Container>
        <SectionHeading eyebrow="Client Feedback" title="What our customers say." align="center" />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {testimonials.slice(0, 3).map((t) => (
            <figure key={t._id} className="flex flex-col border border-navy/10 bg-white p-7 dark:border-cream/10 dark:bg-navy-light/10">
              <div className="flex gap-0.5 text-gold" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4" fill={i < t.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/80 dark:text-cream/80">
                &ldquo;{t.review}&rdquo;
              </blockquote>
              <figcaption className="mt-5 border-t border-navy/10 pt-4 dark:border-cream/10">
                <p className="font-display text-sm font-semibold text-navy dark:text-cream">{t.customerName}</p>
                <p className="text-xs text-ink/60 dark:text-cream/60">
                  {t.designation}, {t.company}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

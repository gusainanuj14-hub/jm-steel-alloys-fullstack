import { ShieldCheck, Truck, Boxes, Headset } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { WHY_CHOOSE_US } from '@/lib/constants';

const ICONS = [ShieldCheck, Truck, Boxes, Headset];

export function WhyChooseUs() {
  return (
    <section className="bg-cream py-20 dark:bg-navy-dark lg:py-28" id="why-choose-us">
      <Container>
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Four reasons fabricators keep coming back."
          align="center"
        />

        <div className="mt-12 grid gap-px overflow-hidden border border-navy/10 dark:border-cream/10 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div
                key={item.title}
                className="flex flex-col items-start gap-4 bg-white p-8 dark:bg-navy-light/10"
              >
                <div className="flex h-12 w-12 items-center justify-center bg-navy/5 text-navy dark:bg-cream/10 dark:text-gold-light">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-semibold text-navy dark:text-cream">{item.title}</h3>
                <p className="text-sm leading-relaxed text-ink/70 dark:text-cream/70">{item.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

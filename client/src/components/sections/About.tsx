'use client';

import { motion } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';

const STATS = [
  { value: '15+', label: 'Years in Industrial Supply' },
  { value: '6', label: 'Product Categories' },
  { value: '8', label: 'Industries Served' },
  { value: 'Pan-India', label: 'Delivery Network' },
];

export function About() {
  return (
    <section className="bg-cream py-20 dark:bg-navy-dark lg:py-28" id="about">
      <Container className="grid gap-14 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <SectionHeading
            eyebrow="About Us"
            title="Built on material you can trace back to the mill."
            description="RMI has supplied stainless steel and alloy products to fabricators, EPCs, and OEMs across India for over 15 years. Every product we ship carries traceable mill certification — no exceptions, no shortcuts."
          />

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink/70 dark:text-cream/70">
            We hold deep inventory across grades and sizes so your project doesn&apos;t stall waiting on
            material. Our technical team works directly with your engineers to confirm the right grade, standard,
            and tolerance before anything leaves the warehouse.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="border-l-2 border-gold pl-4">
                <p className="font-display text-2xl font-bold text-navy dark:text-cream">{stat.value}</p>
                <p className="mt-1 text-xs text-ink/60 dark:text-cream/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-2 gap-4"
        >
          <img
            src="https://images.unsplash.com/photo-1581092160607-ee22731c9c91?w=600&q=80"
            alt="Warehouse worker inspecting steel pipe inventory"
            className="col-span-2 h-56 w-full object-cover"
          />
          <img
            src="https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&q=80"
            alt="Close-up of stainless steel flange threading"
            className="h-44 w-full object-cover"
          />
          <img
            src="https://images.unsplash.com/photo-1565514020179-026b92b2d70b?w=400&q=80"
            alt="Rows of stacked steel pipes in storage yard"
            className="h-44 w-full object-cover"
          />
        </motion.div>
      </Container>
    </section>
  );
}

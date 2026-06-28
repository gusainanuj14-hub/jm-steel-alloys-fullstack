'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SpecTicker } from '@/components/ui/SpecTicker';
import { SITE } from '@/lib/constants';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy">
      {/* Brushed-steel texture overlay — subtle diagonal hairlines, not a gradient */}
      <div className="absolute inset-0 bg-brushed-steel opacity-60" aria-hidden="true" />

      <Container className="relative grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-6 inline-flex items-center gap-2 border border-gold/30 bg-gold/10 px-3 py-1.5">
            <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-gold-light">
              Mill-Certified · ASTM / ASME / DIN / IS
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.1] text-cream sm:text-5xl lg:text-6xl">
            Stainless steel that holds up to{' '}
            <span className="text-gold">spec, pressure, and time.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-cream/70 sm:text-lg">
            {SITE.tagline}. Pipes, tubes, fittings, flanges, sheets and fasteners — stocked, certified, and
            shipped pan-India.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link href="/products">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Browse Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/quote">
              <Button
                variant="outline"
                size="lg"
                className="w-full border-cream/30 text-cream hover:bg-cream hover:text-navy sm:w-auto"
              >
                Request a Quote
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative aspect-[4/3] border border-cream/10"
        >
          <img
            src="https://images.unsplash.com/photo-1565514020179-026b92b2d70b?w=1200&q=80"
            alt="Stacked stainless steel pipes at an industrial warehouse"
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 border border-gold/40 bg-navy-dark/80 px-3 py-2 font-mono text-xs text-gold-light">
            GRADE: SS 316L · STOCK: AVAILABLE
          </div>
        </motion.div>
      </Container>

      <SpecTicker />
    </section>
  );
}

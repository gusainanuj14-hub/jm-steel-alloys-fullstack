import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { Industries } from '@/components/sections/Industries';
import { WhyChooseUs } from '@/components/sections/WhyChooseUs';
import { Testimonials } from '@/components/sections/Testimonials';
import { CTA } from '@/components/sections/CTA';

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <FeaturedProducts />
      <Industries />
      <WhyChooseUs />
      <Testimonials />
      <CTA />
    </>
  );
}

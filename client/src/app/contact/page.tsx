import type { Metadata } from 'next';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { ContactForm } from '@/components/forms/ContactForm';
import { SITE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with JM Metal & Alloys for product enquiries, technical support, or general questions.',
  alternates: { canonical: '/contact' },
};

const CONTACT_DETAILS = [
  { icon: Phone, label: 'Phone', value: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, '')}` },
  { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
  { icon: MapPin, label: 'Address', value: SITE.address },
  { icon: Clock, label: 'Business Hours', value: SITE.businessHours },
];

export default function ContactPage() {
  return (
    <>
      <section className="bg-navy py-16 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Contact"
            title="Tell us what you need. We'll tell you what's in stock."
            description="Send a product enquiry below, or reach our team directly using the details on the right."
            light
          />
        </Container>
      </section>

      <Container className="grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-20">
        <ContactForm />

        <div className="flex flex-col gap-6">
          {CONTACT_DETAILS.map((detail) => (
            <div key={detail.label} className="flex gap-4 border border-navy/10 bg-white p-5 dark:border-cream/10 dark:bg-navy-light/10">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center bg-navy/5 text-navy dark:bg-cream/10 dark:text-gold-light">
                <detail.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink/50 dark:text-cream/50">{detail.label}</p>
                {detail.href ? (
                  <a href={detail.href} className="mt-1 block text-sm font-medium text-navy hover:text-gold-dark dark:text-cream dark:hover:text-gold-light">
                    {detail.value}
                  </a>
                ) : (
                  <p className="mt-1 text-sm font-medium text-navy dark:text-cream">{detail.value}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}

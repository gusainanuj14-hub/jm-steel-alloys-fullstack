import Link from 'next/link';
import Image from 'next/image';
import logo from '@/assets/logo.jpeg';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SITE, NAV_LINKS } from '@/lib/constants';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-dark text-cream">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <Image src={logo} alt={SITE.name} className="h-8 w-8 object-contain" />
            {SITE.name}
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-cream/60">{SITE.description}</p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-gold-light">Navigate</h3>
          <ul className="mt-4 space-y-2.5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-cream/70 hover:text-gold-light">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/quote" className="text-sm text-cream/70 hover:text-gold-light">
                Request a Quote
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-gold-light">Products</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
            <li>SS Pipes &amp; Tubes</li>
            <li>Pipe Fittings</li>
            <li>Flanges</li>
            <li>Sheets &amp; Plates</li>
            <li>Fasteners</li>
            <li>Industrial Components</li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-gold-light">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-cream/70">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" aria-hidden="true" />
              {SITE.address}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 flex-shrink-0 text-gold" aria-hidden="true" />
              <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:text-gold-light">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 flex-shrink-0 text-gold" aria-hidden="true" />
              <a href={`mailto:${SITE.email}`} className="hover:text-gold-light">
                {SITE.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 flex-shrink-0 text-gold" aria-hidden="true" />
              {SITE.businessHours}
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-cream/10">
        <Container className="flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream/50 sm:flex-row">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p>Built for industrial buyers who read spec sheets, not slogans.</p>
        </Container>
      </div>
    </footer>
  );
}

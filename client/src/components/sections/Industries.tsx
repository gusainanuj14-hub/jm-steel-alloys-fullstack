import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/Container';
import { Industry } from '@/types';

async function fetchIndustries(): Promise<Industry[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const res = await fetch(`${apiUrl}/industries`, { next: { revalidate: 600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

const FALLBACK_INDUSTRIES: Partial<Industry>[] = [
  { name: 'Oil & Gas', icon: '🛢️', description: 'Reliable products for high-pressure pipeline systems.' },
  { name: 'Petrochemical', icon: '🧪', description: 'Corrosion-resistant solutions for chemical environments.' },
  { name: 'Pharmaceutical', icon: '💊', description: 'Precision components for hygienic applications.' },
  { name: 'Food Processing', icon: '🍽️', description: 'Food-grade components meeting hygiene standards.' },
  { name: 'Power Plants', icon: '⚡', description: 'Durable products for high-temperature operation.' },
  { name: 'Marine', icon: '⚓', description: 'Corrosion-resistant materials for marine environments.' },
  { name: 'Construction', icon: '🏗️', description: 'Structural metal solutions for modern projects.' },
  { name: 'Automobile', icon: '🚗', description: 'Engineering materials for automotive manufacturing.' },
];

export async function Industries() {
  const fetched = await fetchIndustries();
  const industries = fetched.length > 0 ? fetched : FALLBACK_INDUSTRIES;

  return (
    <section className="bg-navy py-20 lg:py-28" id="industries">
      <Container>
        <SectionHeading
          eyebrow="Industries Served"
          title="Material for the industries that can't afford failure."
          light
        />

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {industries.map((industry, idx) => (
            <div
              key={industry.name || idx}
              className="group border border-cream/10 bg-cream/[0.03] p-6 transition-colors hover:bg-cream/[0.07]"
            >
              <span className="text-3xl" aria-hidden="true">
                {industry.icon || '🏭'}
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-cream">{industry.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/60">{industry.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

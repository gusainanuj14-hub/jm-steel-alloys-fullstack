import { SPEC_CODES } from '@/lib/constants';

/**
 * Signature element: a scrolling "spec plate" strip of real material
 * grades and standards (SS304, ASTM A182, DIN 2605...). It reads like
 * a mill certificate header — grounded in the actual subject matter
 * (steel certification) rather than a decorative gradient or stat block.
 */
export function SpecTicker() {
  const codes = [...SPEC_CODES, ...SPEC_CODES]; // duplicated for seamless loop

  return (
    <div className="overflow-hidden border-y border-cream/10 bg-navy-dark py-3 ticker-mask" aria-hidden="true">
      <div className="flex w-max animate-ticker gap-10">
        {codes.map((code, i) => (
          <span
            key={`${code}-${i}`}
            className="font-mono text-xs tracking-[0.15em] text-cream/40 whitespace-nowrap"
          >
            {code} <span className="text-gold/50 mx-2">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}

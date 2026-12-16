'use client';

import { useState, type ReactNode } from 'react';

export type FaqItem = { q: string; a: ReactNode };

/** Accordion list; the first item starts open. */
export default function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 py-6 text-left"
            >
              <span className={`text-lg sm:text-xl font-semibold ${isOpen ? 'text-bronze' : 'text-ink'}`}>{item.q}</span>
              <span className="text-2xl leading-none text-ink" aria-hidden>
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen && <div className="pb-7 -mt-1 text-[1.05rem] leading-relaxed text-stone">{item.a}</div>}
          </div>
        );
      })}
    </div>
  );
}

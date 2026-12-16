'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { formatSunday, nextSundays } from '@/lib/sundays';
import { Icon } from '@/components/site/ui';

/** Button that lets a visitor download a calendar file for one of the next six Sundays. */
export default function AddToCalendar({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [sundays, setSundays] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSundays(nextSundays(6));
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className={`relative inline-block ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/80 px-6 py-3.5 text-base font-semibold text-ink hover:bg-ink hover:text-cream transition-colors"
      >
        <Icon.Calendar />
        Add to calendar
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 z-20 mt-2 w-72 rounded-2xl border border-line bg-cream p-2 shadow-xl"
        >
          <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-bronze">Pick a Sunday</p>
          {sundays.map((date) => (
            <a
              key={date}
              role="menuitem"
              href={`/api/sunday-ics?date=${date}`}
              onClick={() => {
                track('Add To Calendar', { date });
                setOpen(false);
              }}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.95rem] hover:bg-sand"
            >
              <span>{formatSunday(date)}</span>
              <span className="text-stone">10 AM</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

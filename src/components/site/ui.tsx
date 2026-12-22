import Link from 'next/link';
import type { ReactNode } from 'react';

export function Eyebrow({ children, className = '', tone = 'bronze' }: { children: ReactNode; className?: string; tone?: 'bronze' | 'gold' }) {
  return (
    <p
      className={`text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] ${tone === 'gold' ? 'text-gold' : 'text-bronze'} ${className}`}
    >
      {children}
    </p>
  );
}

/** Large serif heading. `dot` adds the ember full stop used across the redesign. */
export function Display({
  as: Tag = 'h2',
  children,
  dot = false,
  className = '',
}: {
  as?: 'h1' | 'h2' | 'h3';
  children: ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <Tag className={`font-heading font-normal leading-[0.95] tracking-[-0.01em] ${className}`}>
      {children}
      {dot && <span className="text-ember">.</span>}
    </Tag>
  );
}

type ButtonVariant = 'gold' | 'dark' | 'outline' | 'outline-light';

const buttonStyles: Record<ButtonVariant, string> = {
  gold: 'bg-gold text-ink hover:bg-gold-deep',
  dark: 'bg-ink text-cream hover:bg-ink-soft',
  outline: 'border border-ink/80 text-ink hover:bg-ink hover:text-cream',
  'outline-light': 'border border-white/60 text-white hover:bg-white hover:text-ink',
};

export function ButtonLink({
  href,
  children,
  variant = 'dark',
  className = '',
  external = false,
  icon,
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  icon?: ReactNode;
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${buttonStyles[variant]} ${className}`;
  if (external) {
    return (
      <a
        href={href}
        className={classes}
        {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      >
        {icon}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {icon}
      {children}
    </Link>
  );
}

export function TextLink({ href, children, className = '', light = false }: { href: string; children: ReactNode; className?: string; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`font-semibold underline decoration-1 underline-offset-[6px] transition-colors ${light ? 'text-white decoration-white/60 hover:text-gold' : 'text-ink decoration-ink/50 hover:text-bronze'} ${className}`}
    >
      {children}
    </Link>
  );
}

/* Small line icons (stroke follows currentColor) */
const iconProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
};

export const Icon = {
  Map: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  ),
  Pin: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  Clock: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  Calendar: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4" />
    </svg>
  ),
  Heart: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />
    </svg>
  ),
  Play: ({ className = 'h-4 w-4' }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  ),
  Mail: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  ),
  Book: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </svg>
  ),
  Leaf: ({ className = 'h-9 w-9' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M5 19C5 11 10 6 19 5c0 8-5 13-13 14" />
      <path d="M5 19 13 11" />
      <path d="M9 15c-2-.5-4-2-4.5-4.5M12 12c-1-1.5-1-3.5 0-5" />
    </svg>
  ),
  Globe: ({ className = 'h-9 w-9' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
    </svg>
  ),
  Plus: ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg {...iconProps} className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
};

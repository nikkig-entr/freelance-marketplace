'use client';

import { Link, useLocation } from '@tanstack/react-router';
import { useInteractiveOverlay } from '@/contexts/InteractiveOverlayContext';

const footerNav = [
  { name: 'PROJECTS', href: '/projects' },
  { name: 'TALENT', href: '/talent' },
  { name: 'PRICING', href: '/pricing' },
  { name: 'SIGN IN', href: '/login' },
];

export function Footer() {
  const location = useLocation();
  const { openCommissionDrawer } = useInteractiveOverlay();

  return (
    <footer className="border-t border-white/15 bg-[#050505]" data-lenis-prevent>
      <div className="w-full">
        {/* Top CTA Band */}
        <div className="px-4 md:px-8 py-16 md:py-24 border-b border-white/15 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400 mb-4">
              [ 05 / INITIATE COMMISSION ]
            </p>
            <p className="font-['Instrument_Serif'] italic text-4xl md:text-6xl text-white leading-[1.1] tracking-[-0.02em] max-w-2xl">
              Commission an independent team.
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-end gap-4 w-full md:w-auto">
            <button
              onClick={() => openCommissionDrawer()}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-[0.22em] hover:bg-neutral-200 transition-colors w-full sm:w-auto"
            >
              POST A BRIEF →
            </button>
          </div>
        </div>

        {/* Full-bleed edge-to-edge responsive SVG wordmark */}
        <div className="px-4 md:px-8 pt-8 pb-4 overflow-hidden">
          <svg
            viewBox="0 0 1400 150"
            className="w-full h-auto block select-none"
            aria-label="FREELANCEHUB"
            role="img"
          >
            <text
              x="50%"
              y="84%"
              textAnchor="middle"
              textLength="1392"
              lengthAdjust="spacingAndGlyphs"
              fill="#FFFFFF"
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
                fontSize: '146px',
              }}
            >
              FREELANCEHUB
            </text>
          </svg>
        </div>

        {/* Single bottom hairline bar */}
        <div className="px-4 md:px-8 py-6 md:py-8 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-400">
          {/* Copyright */}
          <div className="flex-shrink-0">
            <p className="text-neutral-400">
              © 2026 FREELANCEHUB ARCHIVE
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-6" aria-label="Footer navigation">
            {footerNav.map((item) => {
              const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`transition-colors ${isActive ? 'text-white' : 'text-neutral-400 hover:text-white'}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="font-mono text-xs uppercase tracking-[0.22em] whitespace-nowrap">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </footer>
  );
}

export { Footer as default };
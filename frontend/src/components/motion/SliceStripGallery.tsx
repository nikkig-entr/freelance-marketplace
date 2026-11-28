'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CinemaMedia } from '@/components/ui/CinemaMedia';

interface SliceItem {
  id: string;
  number: string;
  title: string;
  discipline: string;
  subtitle: string;
  image: string;
  href: string;
}

const SLIDES: SliceItem[] = [
  {
    id: 'slice-1',
    number: '01',
    title: 'BRUTALIST SPATIAL SYSTEMS',
    discipline: 'Architecture & Spatial',
    subtitle: 'Raw concrete geometries defining civic presence',
    image: '/media/arch-01.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-2',
    number: '02',
    title: 'MINIMALIST MUSEUM ARCHITECTURE',
    discipline: 'Architecture & Spatial',
    subtitle: 'Light, shadow, and void as primary materials',
    image: '/media/arch-02.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-3',
    number: '03',
    title: 'BRUTALIST EDUCATIONAL MONUMENTS',
    discipline: 'Architecture & Spatial',
    subtitle: 'Monolithic forms serving collective knowledge',
    image: '/media/arch-03.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-4',
    number: '04',
    title: 'MINIMALIST SACRED GEOMETRIES',
    discipline: 'Architecture & Spatial',
    subtitle: 'Spiritual space through material reduction',
    image: '/media/arch-04.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-5',
    number: '05',
    title: 'BRUTALIST HOUSING COMPLEXES',
    discipline: 'Architecture & Spatial',
    subtitle: 'Modular habitats as urban sculpture',
    image: '/media/arch-05.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-6',
    number: '06',
    title: 'MUSEUM ARCHITECTURE AS SCULPTURE',
    discipline: 'Architecture & Spatial',
    subtitle: 'Titanium curves folding into the city fabric',
    image: '/media/arch-06.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-7',
    number: '07',
    title: 'BRUTALIST CULTURAL INFRASTRUCTURE',
    discipline: 'Architecture & Spatial',
    subtitle: 'Concrete megastructures housing the arts',
    image: '/media/arch-07.jpg',
    href: '/talent?category=architecture',
  },
  {
    id: 'slice-8',
    number: '08',
    title: 'MINIMALIST ART ISLAND ARCHITECTURE',
    discipline: 'Architecture & Spatial',
    subtitle: 'Site-specific pavilions in dialogue with nature',
    image: '/media/arch-08.jpg',
    href: '/talent?category=architecture',
  },
];

export function SliceStripGallery() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Active index is hoveredIdx on desktop, activeMobileIdx on mobile
  const activeIdx = isMobile ? activeMobileIdx : hoveredIdx;

  const handleSliceClick = useCallback((index: number) => {
    if (isMobile) {
      setActiveMobileIdx((prev) => (prev === index ? null : index));
    }
  }, [isMobile]);

  const handleSliceMouseEnter = useCallback((index: number) => {
    if (!isMobile) {
      setHoveredIdx(index);
    }
  }, [isMobile]);

  const handleSliceMouseLeave = useCallback(() => {
    if (!isMobile) {
      setHoveredIdx(null);
    }
  }, [isMobile]);

  const activeSlide = useMemo(() => SLIDES[activeIdx ?? 0], [activeIdx]);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#050505] border-b border-white/15 py-16 md:py-24 px-4 md:px-8"
      data-lenis-prevent
    >
      {/* Header & Precision Tick Ruler ABOVE the Strip */}
      <div className="mb-6 md:mb-8">
        {/* Top telemetry bar */}
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400 mb-6">
          <span>[ 03 / CURATED WORKS ]</span>
          <div className="flex items-center gap-4">
            {/* Precision tick-mark ruler */}
            <div
              className="font-mono text-[11px] tracking-[0.15em] select-none"
              aria-hidden="true"
              role="img"
              aria-label="Slice position indicator"
            >
              {'||||||||||||||||||||||||||||||||||||||||'}
            </div>
            {/* Active counter */}
            <span className="text-white font-medium">
              {String((activeIdx ?? 0) + 1).padStart(2, '0')} / 08
            </span>
          </div>
        </div>

        {/* Monumental split header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex-1 min-w-0">
            <span className="font-['Syne'] font-extrabold uppercase text-3xl md:text-5xl tracking-tight text-white">
              SELECTED
            </span>
          </div>
          <div className="flex flex-col items-end gap-1 min-w-[200px]">
            <span className="font-['Instrument_Serif'] italic text-3xl md:text-5xl text-neutral-300">
              ARCHIVE
            </span>
            <AnimatePresence mode="wait">
              <motion.p
                key={activeIdx ?? 'none'}
                className="font-mono text-[11px] md:text-sm text-neutral-400 tracking-[0.22em] uppercase text-right"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeIdx !== null ? `${activeSlide.number} — ${activeSlide.title}` : 'HOVER A SLICE TO REVEAL'}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Pure, Text-Free Vertical Slices */}
      <div
        className="flex w-full h-[300px] md:h-[460px] gap-1.5 overflow-hidden"
        role="list"
        aria-label="Architectural discipline slices"
      >
        {SLIDES.map((item, index) => {
          const currentIdx = activeIdx;
          const isActive = currentIdx === index;

          return (
            <motion.div
              key={item.id}
              className="relative flex-shrink-0 flex flex-col overflow-hidden"
              style={{
                flex: currentIdx === null ? '1 1 0%' : isActive ? '4.8 1 0%' : '0.65 1 0%',
                transition: 'flex 620ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              role="listitem"
              onClick={() => handleSliceClick(index)}
              onMouseEnter={() => handleSliceMouseEnter(index)}
              onMouseLeave={handleSliceMouseLeave}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSliceClick(index);
                }
              }}
              aria-selected={isActive}
              aria-controls={`slice-content-${index}`}
              aria-expanded={isActive}
              aria-label={`${item.number}. ${item.title}`}
              layout
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              {/* 100% pure, borderless, text-free B&W architectural photography */}
              <div className="absolute inset-0 z-0" aria-hidden="true">
                <CinemaMedia
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover grayscale contrast-125"
                  priority={isActive}
                />
              </div>

              {/* Mobile collapsed indicator - only number visible */}
              {isMobile && !isActive && activeMobileIdx !== index && (
                <div className="relative z-10 flex items-center justify-center h-full">
                  <span className="font-mono text-xs md:text-sm tracking-wider text-white/70 writing-mode vertical-rl text-orientation: mixed">
                    {item.number}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export { SliceStripGallery as default };
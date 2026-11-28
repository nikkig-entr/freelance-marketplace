'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInteractiveOverlay } from '@/contexts/InteractiveOverlayContext';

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

interface SliceStripGalleryProps {
  className?: string;
}

export function SliceStripGallery({ className = '' }: SliceStripGalleryProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0); // Default to 0 so slice 1 is expanded initially
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { openCaseModal } = useInteractiveOverlay();

  // Only render the appropriate number of slices for mobile
  const visibleSlides = isMobile ? SLIDES.slice(0, 5) : SLIDES;

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSliceClick = useCallback((index: number) => {
    if (isMobile) {
      setActiveIdx((prev) => (prev === index ? 0 : index));
    } else {
      // Open case modal on desktop click
      const slide = visibleSlides[index];
      if (slide) {
        openCaseModal({
          id: slide.id,
          number: slide.number,
          title: slide.title,
          discipline: slide.discipline,
          subtitle: slide.subtitle,
          image: slide.image,
          href: slide.href,
        });
      }
    }
  }, [isMobile, visibleSlides, openCaseModal]);

  const handleSliceMouseEnter = useCallback((index: number) => {
    if (!isMobile) {
      setActiveIdx(index);
    }
  }, [isMobile]);

  const handleStripMouseLeave = useCallback(() => {
    if (!isMobile) {
      setActiveIdx(0); // Return to first slice on mouse leave
    }
  }, [isMobile]);

  const activeSlide = useMemo(() => SLIDES[activeIdx], [activeIdx]);

  return (
    <section
      ref={containerRef}
      className={`relative z-30 pointer-events-auto w-full bg-[#050505] border-b border-white/15 py-16 md:py-24 px-4 md:px-8 ${className}`}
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
              {String(activeIdx + 1).padStart(2, '0')} / {isMobile ? '05' : '08'}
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
                key={activeIdx}
                className="font-mono text-[11px] md:text-sm text-neutral-400 tracking-[0.22em] uppercase text-right"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeSlide ? `${activeSlide.number} — ${activeSlide.title}` : 'HOVER A SLICE TO REVEAL'}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Pure, Text-Free Vertical Slices — Pure CSS Flexbox Accordion */}
      <div
        className="relative z-30 flex w-full h-[300px] sm:h-[380px] md:h-[460px] gap-1.5 overflow-hidden"
        role="list"
        aria-label="Architectural discipline slices"
        onMouseLeave={handleStripMouseLeave}
      >
        {visibleSlides.map((item, index) => {
          const isActive = activeIdx === index;

          return (
            <div
              key={item.id}
              onMouseEnter={() => handleSliceMouseEnter(index)}
              onPointerEnter={() => handleSliceMouseEnter(index)}
              onClick={() => handleSliceClick(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSliceClick(index);
                }
              }}
              className="shrink-0 min-w-0 h-full overflow-hidden relative cursor-pointer bg-[#0D0D0D] select-none"
              style={{
                width: isMobile ? (isActive ? '52%' : '12%') : (isActive ? '44%' : '8%'),
                transition: 'width 500ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              role="button"
              tabIndex={0}
              aria-selected={isActive}
              aria-controls={`slice-content-${index}`}
              aria-expanded={isActive}
              aria-label={`${item.number}. ${item.title}`}
            >
              {/* 100% pure, borderless, text-free B&W architectural photography */}
              <motion.img
                src={item.image}
                alt={item.title}
                decoding="async"
                className="w-full h-full object-cover grayscale contrast-125 pointer-events-none select-none"
                animate={{
                  scale: isActive ? 1.04 : 1,
                }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />

              {/* Mobile collapsed indicator - only number visible */}
              {isMobile && !isActive && (
                <div className="relative z-10 flex items-center justify-center h-full">
                  <span className="font-mono text-xs md:text-sm tracking-wider text-white/70 writing-mode vertical-rl text-orientation: mixed">
                    {item.number}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export { SliceStripGallery as default };
'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from '@tanstack/react-router';
import { CinemaMedia } from '@/components/ui/CinemaMedia';
import { DualLayerTextRoll } from '@/components/motion/DualLayerTextRoll';

const indexItems = [
  {
    id: 'idx-1',
    number: '01',
    title: 'Architecture & Spatial',
    subtitle: 'Pavilions, parametric facades, structural interiors, exhibition spaces',
    image: '/media/arch-01.jpg',
    href: '/projects',
  },
  {
    id: 'idx-2',
    number: '02',
    title: 'Digital Product Systems',
    subtitle: 'Design systems, spatial interfaces, editorial commerce, product architecture',
    image: '/media/arch-02.jpg',
    href: '/projects',
  },
  {
    id: 'idx-3',
    number: '03',
    title: 'Creative Direction',
    subtitle: 'Visual identity, art direction, typographic systems, brand monographs',
    image: '/media/arch-03.jpg',
    href: '/projects',
  },
  {
    id: 'idx-4',
    number: '04',
    title: 'Engineering & WebGL',
    subtitle: 'Real-time shaders, interactive 3D experiences, high-frequency frontends',
    image: '/media/arch-04.jpg',
    href: '/projects',
  },
];

export function InteractiveIndexSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mobileExpandedIndex, setMobileExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -20% 0px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#050505] border-b border-white/15 py-16 md:py-24 px-4 md:px-8"
      data-lenis-prevent
    >
      <div className="container w-full">
        {/* Section Header */}
        <div
          className="mb-12 md:mb-16"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
            transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <p className="font-mono text-xs text-neutral-400 tracking-wider uppercase mb-2">
            [ 04 / DISCIPLINE INDEX ]
          </p>
          <h2 className="font-['Syne'] font-extrabold uppercase text-3xl md:text-5xl tracking-tight text-white">
            Explore by Practice
          </h2>
        </div>

        {/* Desktop: Flex row with left rows + right preview */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          {/* Left: Interactive Rows */}
          <div className="flex-1 w-full">
            {/* Full-bleed hairline-divided rows */}
            <div className="relative">
              {indexItems.map((item, index) => {
                const isAdjacentHovered = hoveredIndex !== null && hoveredIndex !== index;
                const isMobileExpanded = mobileExpandedIndex === index;
                const isLast = index === indexItems.length - 1;
                const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

                return (
                  <motion.div
                    key={item.id}
                    className="relative group"
                    style={{
                      opacity: isAdjacentHovered ? 0.2 : 1,
                      transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseEnter={() => {
                      if (window.matchMedia('(pointer: fine)').matches) {
                        setHoveredIndex(index);
                        setMobileExpandedIndex(null);
                      }
                    }}
                    onMouseLeave={() => {
                      if (window.matchMedia('(pointer: fine)').matches) {
                        setHoveredIndex(null);
                      }
                    }}
                    onClick={() => {
                      if (!window.matchMedia('(pointer: fine)').matches) {
                        setMobileExpandedIndex((prev) => (prev === index ? null : index));
                        setHoveredIndex(null);
                      }
                    }}
                  >
                    {/* Row Content */}
                    <Link
                      to={item.href}
                      className="flex items-center justify-between w-full py-8 md:py-10 border-t border-white/15 last:border-b border-white/15 transition-colors hover:bg-white/5"
                    >
                      {/* Left: Number + Title + Subtitle */}
                      <div className="flex flex-col gap-3 md:gap-4 min-w-0 pr-8 md:pr-12">
                        <span className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
                          {item.number}
                        </span>
                        <DualLayerTextRoll
                          index={item.number}
                          className="font-['Syne'] font-extrabold uppercase tracking-[-0.02em] leading-[0.95] text-white text-[clamp(1.5rem,3vw,2.5rem)]"
                        >
                          {item.title}
                        </DualLayerTextRoll>
                        <p className="font-['Instrument_Serif'] italic font-light text-neutral-400 leading-relaxed tracking-[0.01em] text-[clamp(0.875rem,1.2vw,1rem)] max-w-[480px]">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>

                    {/* Mobile expanded preview - tap to reveal */}
                    <AnimatePresence mode="wait">
                      {!isDesktop && isMobileExpanded && (
                        <motion.div
                          key={`mobile-preview-${index}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-6 border-t border-white/15 pt-6 overflow-hidden min-h-[44px]"
                        >
                          <div className="aspect-[16/9] w-full">
                            <CinemaMedia
                              src={item.image}
                              aspectRatio={16 / 9}
                              className="w-full h-full rounded-none object-cover grayscale contrast-125"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Bottom hairline for last row */}
                    {isLast && (
                      <div className="border-b border-white/15" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right: Preview Container - Desktop only */}
          <div className="hidden lg:flex items-center justify-center w-[380px] xl:w-[440px] aspect-[16/10] shrink-0 overflow-hidden bg-[#0D0D0D] border border-white/15">
            <AnimatePresence mode="wait">
              {hoveredIndex !== null ? (
                <motion.div
                  key={hoveredIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    opacity: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                    scale: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                  }}
                  className="w-full h-full overflow-hidden"
                  style={{ willChange: 'transform, opacity' }}
                >
                  <CinemaMedia
                    src={indexItems[hoveredIndex].image}
                    aspectRatio={16 / 10}
                    className="w-full h-full rounded-none object-cover grayscale contrast-125"
                  />
                </motion.div>
              ) : (
                <div
                  className="w-full h-full opacity-0 scale-95 pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ willChange: 'transform, opacity' }}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export { InteractiveIndexSection as default };
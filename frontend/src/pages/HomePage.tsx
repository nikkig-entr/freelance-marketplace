'use client';

import { HeroSection } from '@/components/sections/HeroSection';
import { EditorialParallaxStage } from '@/components/sections/EditorialParallaxStage';
import { GeometricCompassSection } from '@/components/sections/GeometricCompassSection';
import { SliceStripGallery } from '@/components/motion/SliceStripGallery';
import { InteractiveIndexSection } from '@/components/sections/InteractiveIndexSection';
import { ScrollArchitectureRail } from '@/components/motion/ScrollArchitectureRail';
import { Hero3DMonolith } from '@/components/canvas/Hero3DMonolith';
import { usePreloader } from '@/contexts/PreloaderContext';
import { NumericPreloader } from '@/components/ui/NumericPreloader';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';

export function HomePage() {
  const { setPreloaderComplete } = usePreloader();

  // Wrap everything in motion providers
  return (
    <SmoothScrollProvider>
      <NumericPreloader onComplete={() => setPreloaderComplete(true)} />
      <ScrollArchitectureRail />
      {/* Full-viewport 3D Crystal Sculpture - Fixed canvas that glides across entire page on scroll */}
      <Hero3DMonolith
        reduceMotion={typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches}
        fullViewport={true}
        className="fixed inset-0 z-10 pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative min-h-screen bg-[var(--color-bg)]" data-lenis-prevent>
        {/* Section 1 — Interactive 3D Monolith Hero */}
        <HeroSection className="relative z-20" />

        {/* Section 2 — Editorial Parallax Stage: Hollow typography + B&W photography + mix-blend-difference */}
        <EditorialParallaxStage className="relative z-30 pointer-events-auto" />

        {/* Section 3 — Interactive Vertical-Slice Strip */}
        <SliceStripGallery className="relative z-40 pointer-events-auto" />

        {/* Section 4 — Geometric Compass: Morphing SVG Sculpture */}
        <GeometricCompassSection className="relative z-30" />

        {/* Section 5 — Interactive Index: Hover-only discipline index */}
        <InteractiveIndexSection className="relative z-40 pointer-events-auto" />

      </div>
    </SmoothScrollProvider>
  );
}

export { HomePage as default };
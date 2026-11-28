'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from 'lucide-react';
import { useInteractiveOverlay } from '@/contexts/InteractiveOverlayContext';
import { Button } from '@/components/ui/Button';

export function ArchiveDetailModal() {
  const {
    isCaseModalOpen,
    caseModalItem,
    closeCaseModal,
    openCommissionDrawer,
  } = useInteractiveOverlay();

  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap and escape key handling
  useEffect(() => {
    if (!isCaseModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCaseModal();
      }
    };

    // Focus the close button on open
    const closeBtn = modalRef.current?.querySelector<HTMLButtonElement>('button[aria-label="Close case modal"]');
    closeBtn?.focus();

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCaseModalOpen, closeCaseModal]);

  // Prevent body scroll
  useEffect(() => {
    if (isCaseModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCaseModalOpen]);

  if (!isCaseModalOpen || !caseModalItem) return null;

  const { title, discipline, subtitle, image, budget, rate, skills, deliverables, id } = caseModalItem;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="archive-detail-modal"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        className="fixed inset-0 z-[99997] pointer-events-none"
        onClick={closeCaseModal}
        role="dialog"
        aria-modal="true"
        aria-label="Case detail"
      >
        {/* Dimmed Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        />

        {/* Modal Panel - Scale/wipe in */}
        <motion.div
          ref={modalRef}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl bg-[#050505] border border-white/25 pointer-events-auto overflow-hidden"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ maxHeight: '90dvh', willChange: 'transform, opacity' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/15">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                [ {id?.toUpperCase() || 'ARCHIVE'} / DETAIL ]
              </span>
            </div>
            <button
              onClick={closeCaseModal}
              className="p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center rounded-none"
              aria-label="Close case modal"
            >
              <XIcon className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {/* Modal Content */}
          <div className="overflow-y-auto max-h-[calc(90dvh-80px)] p-4 md:p-6 space-y-8">
            {/* B&W Architectural Visual */}
            <div className="relative aspect-[16/10] overflow-hidden bg-[#0D0D0D]">
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover grayscale contrast-125 brightness-110"
                loading="lazy"
              />
              {/* Subtle vignette overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/60 via-transparent to-transparent pointer-events-none" />
              {/* Top-left index badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] bg-black/75 backdrop-blur-sm px-3 py-1.5 border border-white/15 text-white">
                  {discipline.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-3">
              <h2 className="font-['Syne'] font-extrabold uppercase text-white text-[clamp(1.5rem,3.5vw,2.25rem)] tracking-[-0.02em] leading-tight">
                {title}
              </h2>
              <p className="font-['Instrument_Serif'] italic text-neutral-300 text-[clamp(1rem,2vw,1.25rem)] leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Discipline Index & Meta */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/15">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1">DISCIPLINE</p>
                <p className="font-medium text-white">{discipline}</p>
              </div>
              {budget && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1">BUDGET</p>
                  <p className="font-medium text-white">{budget}</p>
                </div>
              )}
              {rate && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1">RATE</p>
                  <p className="font-medium text-white">{rate}</p>
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1">STATUS</p>
                <p className="font-medium text-white">ARCHIVED</p>
              </div>
            </div>

            {/* Deliverables */}
            {deliverables && deliverables.length > 0 && (
              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">DELIVERABLES</p>
                <ul className="space-y-2">
                  {deliverables.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-neutral-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40 flex-shrink-0" />
                      <span className="font-sans text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Skill Tags */}
            {skills && skills.length > 0 && (
              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">SKILLS</p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 min-h-[44px] font-mono text-[10px] uppercase tracking-[0.15em] border border-white/20 bg-[#0D0D0D] text-white/80 hover:border-white/40 hover:text-white transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Commission Similar Work CTA */}
            <div className="pt-6 border-t border-white/15">
              <Button
                onClick={() => {
                  closeCaseModal();
                  // Small delay to allow modal to close before drawer opens
                  setTimeout(() => {
                    openCommissionDrawer(discipline.toLowerCase().replace(/[&\s]+/g, '-'));
                  }, 150);
                }}
                fullWidth
                size="lg"
                className="bg-white text-[#050505] border-white hover:bg-neutral-200 hover:border-neutral-200 min-h-[56px] font-mono text-xs uppercase tracking-[0.22em] font-bold"
              >
                COMMISSION SIMILAR WORK →
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default ArchiveDetailModal;
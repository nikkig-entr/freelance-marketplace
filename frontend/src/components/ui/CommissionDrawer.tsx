'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from 'lucide-react';
import { useInteractiveOverlay } from '@/contexts/InteractiveOverlayContext';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const DISCIPLINES = [
  { id: 'architecture', label: 'Architecture & Spatial', icon: '🏛️' },
  { id: 'digital-product', label: 'Digital Product', icon: '💻' },
  { id: 'creative-direction', label: 'Creative Direction', icon: '🎨' },
  { id: 'webgl-3d', label: 'WebGL & 3D', icon: '🌐' },
];

export function CommissionDrawer() {
  const {
    isCommissionDrawerOpen,
    closeCommissionDrawer,
    commissionDrawerDefaultDiscipline,
  } = useInteractiveOverlay();

  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('');
  const [formData, setFormData] = useState({
    fullName: '',
    workEmail: '',
    estimatedBudget: '',
    projectBrief: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const drawerRef = useRef<HTMLDivElement>(null);

  // Initialize selected discipline from prop
  useEffect(() => {
    if (isCommissionDrawerOpen && commissionDrawerDefaultDiscipline) {
      const discipline = DISCIPLINES.find((d) => d.id === commissionDrawerDefaultDiscipline);
      setSelectedDiscipline(discipline?.id || '');
    } else if (isCommissionDrawerOpen) {
      setSelectedDiscipline('');
    }
  }, [isCommissionDrawerOpen, commissionDrawerDefaultDiscipline]);

  // Reset form when drawer closes
  useEffect(() => {
    if (!isCommissionDrawerOpen) {
      setFormData({ fullName: '', workEmail: '', estimatedBudget: '', projectBrief: '' });
      setErrors({});
      setIsSubmitted(false);
      setIsSubmitting(false);
    }
  }, [isCommissionDrawerOpen]);

  // Focus trap and escape key handling
  useEffect(() => {
    if (!isCommissionDrawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCommissionDrawer();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCommissionDrawerOpen, closeCommissionDrawer]);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    if (!formData.workEmail.trim()) {
      newErrors.workEmail = 'Work email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail)) {
      newErrors.workEmail = 'Enter a valid email address';
    }
    if (!formData.estimatedBudget.trim()) {
      newErrors.estimatedBudget = 'Estimated budget is required';
    }
    if (!formData.projectBrief.trim()) {
      newErrors.projectBrief = 'Project brief is required';
    } else if (formData.projectBrief.trim().length < 50) {
      newErrors.projectBrief = 'Brief must be at least 50 characters';
    }
    if (!selectedDiscipline) {
      newErrors.discipline = 'Please select a discipline';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, selectedDiscipline]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setIsSubmitted(true);

    // Auto-close after confirmation
    setTimeout(() => {
      closeCommissionDrawer();
    }, 3000);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  if (!isCommissionDrawerOpen) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="commission-drawer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        className="fixed inset-0 z-[99997] pointer-events-none"
        onClick={closeCommissionDrawer}
        role="dialog"
        aria-modal="true"
        aria-label="Commission drawer"
      >
        {/* Dimmed Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        />

        {/* Drawer Panel - Slides in from right */}
        <motion.div
          ref={drawerRef}
          className="absolute right-0 top-0 h-[100dvh] w-full max-w-[560px] bg-[#050505] border-l border-white/15 flex flex-col pointer-events-auto"
          initial={{ x: '100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          style={{ willChange: 'transform' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-white/15">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white">
              [ COMMISSION / NEW BRIEF ]
            </span>
            <button
              onClick={closeCommissionDrawer}
              className="p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center rounded-none"
              aria-label="Close commission drawer"
            >
              <XIcon className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Discipline Selector */}
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 block mb-4">
                    DISCIPLINE
                  </label>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select discipline">
                    {DISCIPLINES.map((discipline) => (
                      <button
                        key={discipline.id}
                        type="button"
                        onClick={() => setSelectedDiscipline(discipline.id)}
                        className={`px-4 py-2.5 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] border transition-all duration-200 flex items-center gap-2 ${
                          selectedDiscipline === discipline.id
                            ? 'bg-white text-[#050505] border-white'
                            : 'bg-[#0D0D0D] text-white border-white/20 hover:border-white/40'
                        }`}
                        role="radio"
                        aria-checked={selectedDiscipline === discipline.id}
                        aria-label={discipline.label}
                      >
                        <span className="text-base">{discipline.icon}</span>
                        {discipline.label}
                      </button>
                    ))}
                  </div>
                  {errors.discipline && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-red-400">
                      {errors.discipline}
                    </p>
                  )}
                </div>

                {/* Form Fields */}
                <div className="space-y-6">
                  <Input
                    label="Full Name"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    error={errors.fullName}
                    className="border-b border-white/15 focus:border-white bg-transparent px-0 py-3 text-lg placeholder:text-neutral-600 font-sans"
                  />

                  <Input
                    label="Work Email"
                    type="email"
                    placeholder="john@studio.com"
                    value={formData.workEmail}
                    onChange={(e) => handleInputChange('workEmail', e.target.value)}
                    error={errors.workEmail}
                    className="border-b border-white/15 focus:border-white bg-transparent px-0 py-3 text-lg placeholder:text-neutral-600 font-sans"
                  />

                  <Input
                    label="Estimated Budget (USD)"
                    placeholder="$50,000 - $100,000"
                    value={formData.estimatedBudget}
                    onChange={(e) => handleInputChange('estimatedBudget', e.target.value)}
                    error={errors.estimatedBudget}
                    className="border-b border-white/15 focus:border-white bg-transparent px-0 py-3 text-lg placeholder:text-neutral-600 font-sans"
                  />

                  <Textarea
                    label="Project Brief"
                    placeholder="Describe your project scope, objectives, timeline, and any specific requirements..."
                    value={formData.projectBrief}
                    onChange={(e) => handleInputChange('projectBrief', e.target.value)}
                    error={errors.projectBrief}
                    className="border border-white/15 focus:border-white bg-transparent px-3 py-3 text-lg placeholder:text-neutral-600 min-h-[140px] resize-y font-sans"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  disabled={isSubmitting}
                  className="bg-white text-[#050505] border-white hover:bg-neutral-200 hover:border-neutral-200 min-h-[56px] font-mono text-xs uppercase tracking-[0.22em] font-bold"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      DISPATCHING...
                    </>
                  ) : (
                    'DISPATCH BRIEF →'
                  )}
                </Button>
              </form>
            ) : (
              <>
                {/* Confirmation State */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-6">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-['Syne'] font-extrabold uppercase text-white text-[clamp(1.5rem,4vw,2.5rem)] tracking-[-0.02em] mb-3">
                    BRIEF REGISTERED
                  </h3>
                  <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-2">
                    24H CURATION DISPATCH
                  </p>
                  <p className="text-neutral-400 max-w-xs leading-relaxed">
                    Your brief has been received. Our curation team will review and match you with vetted specialists within 24 hours.
                  </p>
                </motion.div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default CommissionDrawer;
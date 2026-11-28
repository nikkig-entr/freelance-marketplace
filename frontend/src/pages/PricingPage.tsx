'use client';

import { useState, useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';

const tiers = [
  {
    id: 'founding',
    number: '01',
    label: 'FOUNDING MEMBER',
    price: 0,
    period: '',
    description: 'Early access — free for 60 days, then grandfathered pricing.',
    features: [
      '0% platform commission (lifetime)',
      'Verified archive listing',
      'Direct client proposals',
      'Advanced project filters & alerts',
      'Full AI tool suite access',
      'Priority support channel',
      'Founding member badge on profile',
      'Lock in $0/mo for 60 days, then $29/mo',
    ],
    cta: 'ACTIVATE FREE PRO →',
    accent: true,
    badge: 'FREE BETA',
  },
  {
    id: 'independent',
    number: '02',
    label: 'INDEPENDENT',
    price: 0,
    period: '/MO',
    description: 'For independent practitioners building their archive.',
    features: [
      '5% commission on settled milestones',
      'Verified archive listing',
      'Direct client proposals',
      'Standard project filters',
      'Community support',
    ],
    cta: 'START FREE',
    accent: false,
  },
  {
    id: 'studio',
    number: '03',
    label: 'STUDIO',
    price: 49,
    period: '/MO',
    description: 'For established practices scaling their flow.',
    features: [
      '0% platform commission',
      'Priority dispatch',
      'Multi-discipline team rosters',
      'Dedicated escrow',
      'Advanced project filters & alerts',
      'Full AI tool suite',
      'Advanced analytics',
    ],
    cta: 'ACTIVATE STUDIO',
    accent: false,
  },
];

function TierCard({ tier, index }: { tier: typeof tiers[0]; index: number }) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );
    const el = cardRef.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={cardRef}
      id={`tier-${tier.id}`}
      className={`relative flex flex-col h-full border ${tier.accent ? 'border-white' : 'border-white/15'} bg-[#0D0D0D] transition-all duration-500 hover:border-white/40 hover:bg-[#050505]`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${index * 0.1}s`,
      }}
    >
      {/* Tier Number Badge */}
      <div className="absolute -top-3 left-6 z-10 px-3 py-1 bg-[#050505] border border-white/15 font-mono text-xs tracking-wider">
        {tier.number}
      </div>

      {/* Free Beta Badge */}
      {tier.badge && (
        <div className="absolute -top-3 right-6 z-10 px-3 py-1 bg-white/10 border border-white/20 font-mono text-[9px] tracking-widest uppercase text-white">
          {tier.badge}
        </div>
      )}

      <div className="p-6 lg:p-8 flex-1 flex flex-col">
        {/* Tier Label & Description */}
        <div className="mb-8">
          <p className="font-mono text-xs text-neutral-400 tracking-widest uppercase mb-3">{tier.label}</p>
          <p className="font-['Instrument_Serif'] italic font-light text-neutral-400 leading-relaxed tracking-[0.01em] text-[clamp(1rem,1.2vw,1.125rem)]">
            {tier.description}
          </p>
        </div>

        {/* Price */}
        <div className="mb-8 border-t border-white/15 pt-8">
          <div className="flex items-baseline gap-1">
            <span className="font-['Syne'] font-extrabold text-white text-[clamp(3rem,5vw,4.5rem)] leading-[0.9] tabular-nums">${tier.price}</span>
            <span className="font-mono text-neutral-400 text-sm tracking-wider">{tier.period}</span>
          </div>
          {tier.price === 0 && (
            <p className="mt-3 font-mono text-xs text-neutral-400 uppercase tracking-wider">No credit card required</p>
          )}
        </div>

        {/* Features List - Architectural Hairline */}
        <div className="mb-8 flex-1 border-t border-white/15 pt-6">
          <ul className="space-y-0">
            {tier.features.map((feature, i) => (
              <li key={i} className="py-3 border-b border-white/10 last:border-0">
                <span className="font-mono text-sm tabular-nums text-neutral-300">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <Link
          to="/register"
          className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 font-mono text-xs uppercase tracking-[0.22em] border transition-all duration-300 ${tier.accent ? 'bg-white text-[#050505] border-white hover:bg-neutral-200' : 'text-white border-white/15 hover:bg-white hover:text-[#050505]'}`}
        >
          {tier.cta}
        </Link>
      </div>
    </motion.div>
  );
}

export function PricingPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const faqs = [
    {
      question: 'What is the Free Beta / Founding Member tier?',
      answer: 'Founding Members get lifetime 0% platform commission, full AI tool suite access, and all premium features free for 60 days. After 60 days, the tier converts to $29/mo (grandfathered from $49/mo). No credit card required to activate.',
    },
    {
      question: 'Can I change tiers later?',
      answer: 'Yes. You can upgrade or downgrade at any time. Founding Members who activated during the Free Beta keep their 0% commission rate for life.',
    },
    {
      question: 'What happens after the 60-day Free Beta period?',
      answer: 'Your account automatically transitions to the Founding Member plan at $29/mo (regularly $49/mo). You can cancel anytime before the 60 days end with no charge.',
    },
    {
      question: 'Is there a trial for Studio tier?',
      answer: 'Yes. New Studio subscribers receive a 14-day trial. No credit card required to start. Cancel anytime during the trial.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Hero Header - Monochrome Swiss Grid */}
      <header className="relative pt-16 pb-20 lg:pt-24 lg:pb-28 overflow-hidden border-b border-white/15">
        <div className="container relative">
          <div className="relative max-w-3xl">
            {/* Section label */}
            <div
              className="mb-6"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <span className="font-mono text-xs text-neutral-400 tracking-wider uppercase">
                [ 03 / PRICING ARCHITECTURE ]
              </span>
            </div>

            {/* Monumental Headline - Constrained display, no clipping */}
            <h1
              className="font-['Syne'] font-extrabold uppercase text-2xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.05] break-normal max-w-full mb-6 text-white"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
              }}
            >
              <span>Pricing for</span>
              <br />
              <span>Digital & Creative</span>
              <br />
              <span>Talent</span>
            </h1>

            {/* Editorial subheadline */}
            <p
              className="font-['Instrument_Serif'] italic font-light text-neutral-400 leading-relaxed tracking-[0.01em] text-[clamp(1.125rem,2vw,1.5rem)] max-w-2xl"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
              }}
            >
              Three precise tiers. Zero hidden fees. Upgrade or downgrade anytime.
            </p>
          </div>
        </div>
      </header>

      {/* Tiers Grid - Swiss Architectural Index */}
      <main className="container pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {tiers.map((tier, i) => (
            <TierCard key={tier.id} tier={tier} index={i} />
          ))}
        </div>

        {/* FAQ Section - 1px-bordered architectural accordion */}
        <section className="mt-16 lg:mt-24 max-w-4xl mx-auto">
          <div
            className="border border-white/15 overflow-hidden"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
              transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.4s',
            }}
          >
            {faqs.map((faq, i) => (
              <details key={i} className="group border-b border-white/15 last:border-0">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <span className="font-['Syne'] font-medium text-white text-lg">{faq.question}</span>
                  <svg className="w-5 h-5 text-neutral-400 group-open:rotate-180 transition-transform duration-300 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <div className="px-6 pb-6 text-neutral-400 leading-relaxed font-['Instrument_Serif'] italic">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export { PricingPage as default };
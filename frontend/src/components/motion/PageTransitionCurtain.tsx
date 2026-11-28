'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';

const ROUTE_LABELS: Record<string, string> = {
  '/': 'HOME',
  '/projects': 'PROJECTS',
  '/talent': 'TALENT',
  '/pricing': 'PRICING',
  '/login': 'SIGN IN',
  '/register': 'REGISTER',
  '/categories': 'CATEGORIES',
  '/ai-tools': 'AI TOOLS',
  '/contact': 'CONTACT',
  '/settings': 'SETTINGS',
  '/profile': 'PROFILE',
  '/balance': 'BALANCE',
  '/withdrawal': 'WITHDRAWAL',
  '/billing': 'BILLING',
  '/admin': 'ADMIN',
  '/admin/users': 'USERS',
  '/admin/projects': 'ADMIN PROJECTS',
  '/admin/withdrawals': 'WITHDRAWALS',
  '/admin/transactions': 'TRANSACTIONS',
  '/chat': 'CHAT',
  '/my/bids': 'MY BIDS',
  '/my/projects': 'MY PROJECTS',
  '/projects/create': 'CREATE PROJECT',
};

function getRouteLabel(pathname: string): string {
  // Check exact matches first
  if (ROUTE_LABELS[pathname]) {
    return ROUTE_LABELS[pathname];
  }

  // Check for dynamic routes
  if (pathname.startsWith('/projects/')) {
    return 'PROJECT DETAIL';
  }
  if (pathname.startsWith('/profile/')) {
    return 'PROFILE';
  }
  if (pathname.startsWith('/chat/')) {
    return 'CHAT';
  }
  if (pathname.startsWith('/admin/')) {
    return 'ADMIN';
  }

  // Default: capitalize and clean up
  return pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => segment.toUpperCase().replace(/-/g, ' '))
    .join(' / ');
}

const CURTAIN_DURATION = 0.45; // 450ms
const TITLE_DELAY = 0.08; // Title appears slightly after curtain starts

export function PageTransitionCurtain() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentTitle, setCurrentTitle] = useState(getRouteLabel(location.pathname));
  const [curtainProgress, setCurtainProgress] = useState(0);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const targetPathRef = useRef<string>('');

  // Trigger transition when pathname changes
  const triggerTransition = useCallback(
    (to: string) => {
      if (isTransitioning) return;

      targetPathRef.current = to;
      const nextTitle = getRouteLabel(to);
      setCurrentTitle(nextTitle);
      setIsTransitioning(true);
      startTimeRef.current = performance.now();
    },
    [isTransitioning]
  );

  // Intercept navigation - handled via click listener below
  useEffect(() => {
    // We'll use a custom approach with onBeforeLoad in router instead
    // For now, let's handle it via useEffect on location change
  }, [navigate]);

  // Animate curtain progress
  useEffect(() => {
    if (!isTransitioning) return;

    const animateCurtain = () => {
      const elapsed = performance.now() - startTimeRef.current;
      const progress = Math.min(elapsed / (CURTAIN_DURATION * 1000), 1);
      const easedProgress = 1 - Math.pow(1 - progress, 4); // Ease out quart

      setCurtainProgress(easedProgress);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animateCurtain);
      } else {
        // Transition complete - navigate to target
        setIsTransitioning(false);
        setCurtainProgress(0);
        if (targetPathRef.current) {
          navigate({ to: targetPathRef.current });
        }
      }
    };

    animationRef.current = requestAnimationFrame(animateCurtain);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isTransitioning, navigate]);

  // Watch for location changes to trigger transitions
  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      // Navigation already happened - this is the new page loading
      // The curtain should have already completed
      prevPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  // Listen for link clicks to intercept navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href) return;

      // Only handle internal links
      if (href.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        triggerTransition(href);
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [triggerTransition]);

  if (typeof window === 'undefined') {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      {isTransitioning && (
        <motion.div
          key="curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          className="fixed inset-0 z-[99998] pointer-events-none"
          aria-hidden="true"
        >
          {/* Curtain Background */}
          <div
            className="absolute inset-0 bg-[#050505]"
            style={{
              clipPath: `polygon(0 0, ${curtainProgress * 100}% 0, ${curtainProgress * 100}% 100%, 0 100%)`,
            }}
          />

          {/* Hairline Edge - 1px white line at curtain edge */}
          <div
            className="absolute top-0 bottom-0 w-px bg-white"
            style={{
              left: `${curtainProgress * 100}%`,
              opacity: curtainProgress > 0 && curtainProgress < 1 ? 1 : 0,
            }}
            aria-hidden="true"
          />

          {/* Route Title - Live uppercase text in Syne + JetBrains Mono */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4 pointer-events-none"
            style={{
              opacity: curtainProgress > TITLE_DELAY / CURTAIN_DURATION ? 1 : 0,
            }}
          >
            <span className="font-['Syne'] font-extrabold uppercase text-white tracking-[0.1em] text-[clamp(2rem,5vw,4rem)] leading-none select-none">
              {currentTitle}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 select-none">
              NAVIGATING
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PageTransitionCurtain;
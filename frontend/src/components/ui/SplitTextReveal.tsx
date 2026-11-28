'use client';

import { forwardRef, useRef, useEffect, useState, useImperativeHandle, ElementType, ComponentRef } from 'react';
import { motion } from 'framer-motion';

interface SplitTextRevealProps<C extends ElementType = 'div'> {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  ease?: [number, number, number, number];
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  as?: C;
}

interface SplitTextRevealRef<C extends ElementType = 'div'> {
  element: ComponentRef<C> | null;
}

const DEFAULT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SplitTextReveal = forwardRef<SplitTextRevealRef<ElementType>, SplitTextRevealProps<ElementType>>(({
  children,
  className = '',
  delay = 0,
  duration = 0.8,
  ease = DEFAULT_EASE,
  threshold = 0.1,
  rootMargin = '0px',
  once = true,
  as: Component = 'div',
}, ref) => {
  const internalRef = useRef<ComponentRef<typeof Component>>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  useImperativeHandle(ref, () => ({
    element: internalRef.current,
  }));

  useEffect(() => {
    const element = internalRef.current as Element | null;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  useEffect(() => {
    if (isVisible && !hasAnimated) {
      setHasAnimated(true);
    }
  }, [isVisible, hasAnimated]);

  const MotionComponent = motion(Component);

  return (
    <MotionComponent
      ref={internalRef}
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: rootMargin }}
      transition={{ duration, ease, delay }}
    >
      {children}
    </MotionComponent>
  );
});

SplitTextReveal.displayName = 'SplitTextReveal';

export { SplitTextReveal };
export { SplitTextReveal as default };
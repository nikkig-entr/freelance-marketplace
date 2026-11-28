import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { NumericPreloader } from '@/components/motion/NumericPreloader';

export interface PreloaderContextValue {
  isPreloaderComplete: boolean;
  setPreloaderComplete: (complete: boolean) => void;
}

export const PreloaderContext = createContext<PreloaderContextValue | undefined>(undefined);

export function PreloaderProvider({ children }: { children: ReactNode }) {
  const [isPreloaderComplete, setIsPreloaderComplete] = useState(false);
  const [shouldShowPreloader, setShouldShowPreloader] = useState(true);

  // Check sessionStorage on mount to skip preloader on subsequent visits
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasSeenPreloader = sessionStorage.getItem('preloader_seen');
      if (hasSeenPreloader) {
        setIsPreloaderComplete(true);
        setShouldShowPreloader(false);
      }
    }
  }, []);

  // Stable reference for setPreloaderComplete
  const stableSetPreloaderComplete = useCallback((complete: boolean) => {
    setIsPreloaderComplete(complete);
    if (complete && typeof window !== 'undefined') {
      sessionStorage.setItem('preloader_seen', 'true');
    }
  }, []);

  // Handle preloader completion
  const handlePreloaderComplete = useCallback(() => {
    setIsPreloaderComplete(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('preloader_seen', 'true');
    }
  }, []);

  if (!shouldShowPreloader) {
    return (
      <PreloaderContext.Provider value={{ isPreloaderComplete: true, setPreloaderComplete: stableSetPreloaderComplete }}>
        <div style={{ willChange: 'transform' }}>{children}</div>
      </PreloaderContext.Provider>
    );
  }

  return (
    <PreloaderContext.Provider value={{ isPreloaderComplete, setPreloaderComplete: stableSetPreloaderComplete }}>
      {!isPreloaderComplete ? (
        <NumericPreloader onComplete={handlePreloaderComplete} />
      ) : (
        <div style={{ willChange: 'transform' }}>{children}</div>
      )}
    </PreloaderContext.Provider>
  );
}

export function usePreloader() {
  const context = useContext(PreloaderContext);
  if (!context) {
    throw new Error('usePreloader must be used within a PreloaderProvider');
  }
  return context;
}
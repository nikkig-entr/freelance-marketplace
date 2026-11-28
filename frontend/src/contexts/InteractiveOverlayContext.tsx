'use client';

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { CommissionDrawer } from '@/components/ui/CommissionDrawer';
import { ArchiveDetailModal } from '@/components/ui/ArchiveDetailModal';

export interface ShowcaseItem {
  id: string;
  number?: string;
  title: string;
  discipline: string;
  subtitle: string;
  image: string;
  href: string;
  budget?: string;
  rate?: string;
  skills?: string[];
  deliverables?: string[];
}

interface InteractiveOverlayContextValue {
  // Commission Drawer
  isCommissionDrawerOpen: boolean;
  openCommissionDrawer: (defaultDiscipline?: string) => void;
  closeCommissionDrawer: () => void;
  commissionDrawerDefaultDiscipline: string | null;

  // Case/Profile Detail Modal
  isCaseModalOpen: boolean;
  caseModalItem: ShowcaseItem | null;
  openCaseModal: (item: ShowcaseItem) => void;
  closeCaseModal: () => void;
}

// Safe fallback for when hook is called outside provider (e.g., during SSR or testing)
const fallbackContext: InteractiveOverlayContextValue = {
  isCommissionDrawerOpen: false,
  openCommissionDrawer: () => {},
  closeCommissionDrawer: () => {},
  commissionDrawerDefaultDiscipline: null,
  isCaseModalOpen: false,
  caseModalItem: null,
  openCaseModal: () => {},
  closeCaseModal: () => {},
};

export const InteractiveOverlayContext = createContext<InteractiveOverlayContextValue>(fallbackContext);

export function InteractiveOverlayProvider({ children }: { children: ReactNode }) {
  const [isCommissionDrawerOpen, setIsCommissionDrawerOpen] = useState(false);
  const [commissionDrawerDefaultDiscipline, setCommissionDrawerDefaultDiscipline] = useState<string | null>(null);
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [caseModalItem, setCaseModalItem] = useState<ShowcaseItem | null>(null);

  const openCommissionDrawer = useCallback((defaultDiscipline?: string) => {
    setCommissionDrawerDefaultDiscipline(defaultDiscipline || null);
    setIsCommissionDrawerOpen(true);
    // Lock body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const closeCommissionDrawer = useCallback(() => {
    setIsCommissionDrawerOpen(false);
    setCommissionDrawerDefaultDiscipline(null);
    // Unlock body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  const openCaseModal = useCallback((item: ShowcaseItem) => {
    setCaseModalItem(item);
    setIsCaseModalOpen(true);
    // Lock body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const closeCaseModal = useCallback(() => {
    setIsCaseModalOpen(false);
    setCaseModalItem(null);
    // Unlock body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  return (
    <InteractiveOverlayContext.Provider
      value={{
        isCommissionDrawerOpen,
        openCommissionDrawer,
        closeCommissionDrawer,
        commissionDrawerDefaultDiscipline,
        isCaseModalOpen,
        caseModalItem,
        openCaseModal,
        closeCaseModal,
      }}
    >
      {children}
      <CommissionDrawer />
      <ArchiveDetailModal />
    </InteractiveOverlayContext.Provider>
  );
}

export function useInteractiveOverlay() {
  const context = useContext(InteractiveOverlayContext);
  return context ?? fallbackContext;
}
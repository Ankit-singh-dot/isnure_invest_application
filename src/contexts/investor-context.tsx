import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { apiRequest } from '@/lib/api';
import {
  clearInvestorSession,
  getInvestorSession,
  saveInvestorSession,
} from '@/lib/storage';
import type { InvestmentInquiry, InvestorProfile } from '@/lib/types';

interface InvestorContextValue {
  investor: InvestorProfile | null;
  inquiries: InvestmentInquiry[];
  isHydrating: boolean;
  refreshInvestor: () => Promise<void>;
  refreshInquiries: (id?: string) => Promise<void>;
  setInvestorSession: (profile: InvestorProfile) => Promise<void>;
  signOut: () => Promise<void>;
}

const InvestorContext = createContext<InvestorContextValue | null>(null);

export function InvestorProvider({ children }: { children: React.ReactNode }) {
  const [investor, setInvestor] = useState<InvestorProfile | null>(null);
  const [inquiries, setInquiries] = useState<InvestmentInquiry[]>([]);
  const [isHydrating, setIsHydrating] = useState(true);

  const refreshInquiries = useCallback(
    async (explicitId?: string) => {
      const targetId = explicitId ?? investor?.id;
      if (!targetId) {
        setInquiries([]);
        return;
      }
      try {
        const res = await apiRequest<{ inquiries: InvestmentInquiry[] }>(
          `/api/inquiries?investorId=${encodeURIComponent(targetId)}`
        );
        setInquiries(res.inquiries);
      } catch {
        // Keep current list on transient network errors
      }
    },
    [investor?.id]
  );

  const hydrate = useCallback(async () => {
    setIsHydrating(true);
    try {
      const { investorId } = await getInvestorSession();
      if (!investorId) {
        setInvestor(null);
        setInquiries([]);
        return;
      }
      const res = await apiRequest<{ investor: InvestorProfile }>(
        `/api/kyc?id=${encodeURIComponent(investorId)}`
      );
      setInvestor(res.investor);
      await refreshInquiries(res.investor.id);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 404) {
        await clearInvestorSession();
        setInvestor(null);
        setInquiries([]);
      }
    } finally {
      setIsHydrating(false);
    }
  }, [refreshInquiries]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const setInvestorSession = useCallback(
    async (profile: InvestorProfile) => {
      await saveInvestorSession(profile.id, profile.maskedPan);
      setInvestor(profile);
      await refreshInquiries(profile.id);
    },
    [refreshInquiries]
  );

  const signOut = useCallback(async () => {
    await clearInvestorSession();
    setInvestor(null);
    setInquiries([]);
  }, []);

  return (
    <InvestorContext.Provider
      value={{
        investor,
        inquiries,
        isHydrating,
        refreshInvestor: hydrate,
        refreshInquiries,
        setInvestorSession,
        signOut,
      }}>
      {children}
    </InvestorContext.Provider>
  );
}

export function useInvestor(): InvestorContextValue {
  const ctx = useContext(InvestorContext);
  if (!ctx) {
    throw new Error('useInvestor must be used inside InvestorProvider');
  }
  return ctx;
}

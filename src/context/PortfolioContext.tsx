import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PortfolioPayload } from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPortfolio = useCallback(async () => {
    setLoading((prev) => (data ? prev : true));
    setError(null);
    try {
      const response = await fetch('/api/portfolio');
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Unable to load portfolio content.');
      }
      const payload: PortfolioPayload = await response.json();
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio content.');
    } finally {
      setLoading(false);
    }
  }, [data]);

  useEffect(() => {
    void loadPortfolio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, loading, error, refresh: loadPortfolio }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}

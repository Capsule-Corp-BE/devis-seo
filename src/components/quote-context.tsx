'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { computeQuote, defaultSelection, PACKS, recommendPack, type PackId, type Quote, type Selection } from '@/lib/pricing';

interface QuoteState {
  selection: Selection;
  quote: Quote;
  recommended: PackId;
  update: (patch: Partial<Selection>) => void;
  choosePack: (pack: PackId) => void;
}

const QuoteContext = createContext<QuoteState | null>(null);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection>(defaultSelection);
  const [userPicked, setUserPicked] = useState(false);

  const update = useCallback(
    (patch: Partial<Selection>) =>
      setSelection((prev) => {
        const next = { ...prev, ...patch };
        // Tant que le client n'a pas choisi lui-même, la formule suit le conseil.
        if (!userPicked && (patch.site || patch.zone)) {
          const pack = recommendPack(next.site, next.zone);
          return { ...next, pack, keywords: PACKS[pack].keywords };
        }
        return next;
      }),
    [userPicked],
  );

  const choosePack = useCallback((pack: PackId) => {
    setUserPicked(true);
    setSelection((prev) => ({ ...prev, pack, keywords: Math.max(prev.keywords, PACKS[pack].keywords) }));
  }, []);

  const value = useMemo<QuoteState>(
    () => ({ selection, quote: computeQuote(selection), recommended: recommendPack(selection.site, selection.zone), update, choosePack }),
    [selection, update, choosePack],
  );
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote(): QuoteState {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote doit être utilisé dans <QuoteProvider>.');
  return ctx;
}

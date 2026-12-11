import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { PathId } from '../data/paths';

interface ChoiceState {
  choice: PathId | null;
  choose: (id: PathId) => void;
}

const Ctx = createContext<ChoiceState | null>(null);
const KEY = 'ressentir.choix';

function read(): PathId | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return v === 'dire' || v === 'taire' ? v : null;
  } catch {
    return null;
  }
}

/** Le choix du lecteur, gardé le temps de la visite pour y revenir à la fin. */
export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<PathId | null>(read);
  const choose = useCallback((id: PathId) => {
    setChoice((c) => c ?? id);
    try {
      if (!sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, id);
    } catch {
      /* stockage indisponible : on ignore */
    }
  }, []);
  const value = useMemo(() => ({ choice, choose }), [choice, choose]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChoice() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChoice hors de ChoiceProvider');
  return c;
}

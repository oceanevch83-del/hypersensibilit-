import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { sound } from './sound';

interface Prefs {
  soundOn: boolean;
  reduceMotion: boolean;
  setSound: (on: boolean) => Promise<void>;
  setReduceMotion: (on: boolean) => void;
  volume: number;
  setVolume: (v: number) => void;
}

const PrefsContext = createContext<Prefs | null>(null);

const systemReduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function readStored(key: string): boolean | null {
  try {
    const v = localStorage.getItem(key);
    return v === null ? null : v === '1';
  } catch {
    return null;
  }
}

function store(key: string, v: boolean) {
  try {
    localStorage.setItem(key, v ? '1' : '0');
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVol] = useState<number>(() => {
    try {
      const v = parseFloat(localStorage.getItem('ressentir.volume') ?? '');
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8;
    } catch {
      return 0.8;
    }
  });
  const [reduceMotion, setReduce] = useState<boolean>(() => readStored('ressentir.reduce') ?? !!systemReduced());

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  const setSound = useCallback(async (on: boolean) => {
    if (on) {
      const ok = await sound.enable();
      setSoundOn(ok);
    } else {
      sound.disable();
      setSoundOn(false);
    }
  }, []);

  useEffect(() => {
    sound.setVolume(volume);
  }, [volume]);

  const setVolume = useCallback((v: number) => {
    setVol(v);
    try {
      localStorage.setItem('ressentir.volume', String(v));
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const setReduceMotion = useCallback((on: boolean) => {
    setReduce(on);
    store('ressentir.reduce', on);
  }, []);

  const value = useMemo(
    () => ({ soundOn, reduceMotion, setSound, setReduceMotion, volume, setVolume }),
    [soundOn, reduceMotion, setSound, setReduceMotion, volume, setVolume],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs doit être utilisé dans <PrefsProvider>');
  return ctx;
}

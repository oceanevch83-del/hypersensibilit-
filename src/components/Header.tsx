import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { usePrefs } from '../lib/prefs';

interface Props {
  current: string;
}

export function Header({ current }: Props) {
  const { soundOn, setSound, reduceMotion, setReduceMotion, volume, setVolume } = usePrefs();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? window.scrollY / h : 0);
      setScrolled(window.scrollY > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // menu : Échap pour fermer, focus sur le premier lien
  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
      if (e.key === 'Tab' && menuRef.current) {
        const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a, button'));
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i === 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const chapter = CHAPTERS.find((c) => c.id === current) ?? CHAPTERS[0];

  return (
    <>
      <header className={`hdr ${scrolled ? 'is-scrolled' : ''}`}>
        <a href="#ouverture" className="hdr__brand" aria-label="Ressentir — retour au début">
          <span className="hdr__mark" aria-hidden="true" />
          Ressentir
        </a>
        <p className="hdr__now ui" aria-live="polite">
          <span className="hdr__num">{chapter.num}</span>
          <span className="hdr__title">{chapter.title}</span>
        </p>
        <div className="hdr__tools">
          <button
            type="button"
            className="hdr__icon"
            aria-pressed={soundOn}
            onClick={() => setSound(!soundOn)}
            title={soundOn ? 'Couper la musique et les sons' : 'Activer la musique et les sons'}
          >
            <span className="sr-only">{soundOn ? 'Couper la musique et les sons' : 'Activer la musique et les sons'}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {soundOn ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
            </svg>
          </button>
          {soundOn && (
            <label className="hdr__vol">
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                style={{ '--v': `${volume * 100}%` } as CSSProperties}
              />
            </label>
          )}
          <button
            type="button"
            className="hdr__icon"
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion(!reduceMotion)}
            title={reduceMotion ? 'Réactiver les animations' : 'Réduire les animations'}
          >
            <span className="sr-only">{reduceMotion ? 'Réactiver les animations' : 'Réduire les animations'}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="12" r="8" />
              {reduceMotion ? <path d="M9 9v6M15 9v6" /> : <path d="M10 8.5v7l5.5-3.5z" />}
            </svg>
          </button>
          <button
            ref={btnRef}
            type="button"
            className="hdr__menu-btn ui"
            aria-expanded={open}
            aria-controls="menu-sequences"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="hdr__burger" aria-hidden="true">
              <span />
              <span />
            </span>
            Séquences
          </button>
        </div>
        <div className="hdr__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <nav className="dots" aria-label="Séquences (raccourcis)">
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className={c.id === current ? 'is-current' : ''} aria-current={c.id === current ? 'true' : undefined}>
                <span className="dots__label ui">
                  {c.num} · {c.short}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div
        id="menu-sequences"
        className={`menu ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Séquences du webdocumentaire"
        hidden={!open}
        ref={menuRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="menu__panel">
          <div className="menu__top">
            <p className="kicker">Sommaire</p>
            <button type="button" className="text-btn" onClick={() => setOpen(false)}>
              Fermer
            </button>
          </div>
          <ol className="menu__list">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={() => setOpen(false)} className={c.id === current ? 'is-current' : ''}>
                  <span className="menu__num ui">{c.num}</span>
                  <span className="menu__title">{c.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="menu__motto ui">Ressentir plus fort pour ne pas s’endurcir.</p>
        </div>
      </div>
    </>
  );
}

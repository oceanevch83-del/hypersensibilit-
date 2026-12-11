import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { CursorFX } from './components/CursorFX';
import { Opening } from './sections/Opening';
import { Overload } from './sections/Overload';
import { Definition } from './sections/Definition';
import { Hardening } from './sections/Hardening';
import { Ordinary } from './sections/Ordinary';
import { Strength } from './sections/Strength';
import { Conclusion } from './sections/Conclusion';
import { Sources } from './sections/Sources';
import { CHAPTERS } from './data/chapters';
import { sound, type Mood } from './lib/sound';

/**
 * Observe la ligne médiane de l'écran : le bloc qui la traverse donne
 * son climat visuel (data-mood) et la séquence courante.
 */
function useNarrativeState() {
  const [current, setCurrent] = useState('ouverture');

  useEffect(() => {
    const root = document.documentElement;
    const moodEls = Array.from(document.querySelectorAll<HTMLElement>('[data-mood]'));
    const moodIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const mood = (e.target as HTMLElement).dataset.mood as Mood;
            if (root.dataset.mood !== mood) {
              root.dataset.mood = mood;
              sound.setMood(mood);
              const meta = document.querySelector('meta[name="theme-color"]');
              meta?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || '#0c0a0b');
            }
          }
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    moodEls.forEach((el) => moodIO.observe(el));

    const chapterEls = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const chIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    chapterEls.forEach((el) => chIO.observe(el));

    return () => {
      moodIO.disconnect();
      chIO.disconnect();
    };
  }, []);

  return current;
}

export default function App() {
  const current = useNarrativeState();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <a className="skip-link" href="#definir">
        Aller directement au récit
      </a>
      <Header current={current} />
      <CursorFX />
      <main id="recit">
        <Opening onEnter={() => scrollTo('definir')} />
        <Definition />
        <Overload />
        <Hardening />
        <Ordinary />
        <Strength />
        <Conclusion onRestart={() => scrollTo('ouverture')} />
        <Sources />
      </main>
    </>
  );
}

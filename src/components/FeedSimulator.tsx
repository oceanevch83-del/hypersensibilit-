import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { FEED, type FeedItem } from '../data/interactions';
import { usePrefs } from '../lib/prefs';

const AUTO_MS = 2600;

function Motif({ item }: { item: FeedItem }) {
  // Visuels abstraits : aucune image réelle de violence.
  const n = item.motif === 'crowd' ? 14 : item.motif === 'rain' ? 26 : item.motif === 'shards' ? 9 : 7;
  return (
    <div className={`feed__motif feed__motif--${item.motif}`} aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} style={{ '--i': i, '--r': ((i * 37) % 100) / 100 } as CSSProperties} />
      ))}
    </div>
  );
}

interface Stats {
  total: number;
  suffering: number;
  sufferingTime: number;
  otherTime: number;
  elapsed: number;
  longest?: { title: string; time: number };
}

/**
 * Un fil de contenus fictifs qui défile tout seul, comme sur les réseaux.
 * Le lecteur peut s'arrêter sur un contenu. À la fin, le fil lui montre
 * le temps qu'il a réellement passé devant la souffrance — et devant le reste.
 */
export function FeedSimulator() {
  const { reduceMotion } = usePrefs();
  const [running, setRunning] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const dwell = useRef<number[]>(FEED.map(() => 0));
  const shownAt = useRef(0);
  const startAt = useRef(0);
  const phoneRef = useRef<HTMLDivElement | null>(null);

  const record = useCallback(() => {
    if (!shownAt.current) return;
    dwell.current[index] += performance.now() - shownAt.current;
    shownAt.current = performance.now();
  }, [index]);

  const finish = useCallback(() => {
    record();
    shownAt.current = 0;
    const d = dwell.current;
    let sufferingTime = 0;
    let otherTime = 0;
    let longest: Stats['longest'];
    FEED.forEach((it, i) => {
      if (it.kind === 'souffrance') sufferingTime += d[i];
      else otherTime += d[i];
      if (it.kind === 'souffrance' && (!longest || d[i] > longest.time)) longest = { title: it.title, time: d[i] };
    });
    setStats({
      total: FEED.length,
      suffering: FEED.filter((f) => f.kind === 'souffrance').length,
      sufferingTime,
      otherTime,
      elapsed: performance.now() - startAt.current,
      longest,
    });
    setRunning(false);
  }, [record]);

  const next = useCallback(() => {
    record();
    if (index >= FEED.length - 1) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  }, [index, record, finish]);

  // défilement automatique
  useEffect(() => {
    if (!running || paused) return;
    const t = setTimeout(next, AUTO_MS);
    return () => clearTimeout(t);
  }, [running, paused, index, next]);

  const start = () => {
    dwell.current = FEED.map(() => 0);
    setIndex(0);
    setPaused(false);
    setStats(null);
    setRunning(true);
    startAt.current = performance.now();
    shownAt.current = performance.now();
    requestAnimationFrame(() => phoneRef.current?.focus());
  };

  const togglePause = () => {
    record();
    setPaused((p) => !p);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!running) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      togglePause();
    }
  };

  // geste de balayage sur mobile
  const touchY = useRef<number | null>(null);

  const item = FEED[index];
  const sec = (ms: number) => (ms / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 });

  return (
    <div className="feed">
      <div className="feed__side">
        <p className="kicker">Interaction</p>
        <h3 className="h3">Le fil</h3>
        <p className="muted feed__lead">
          Douze contenus. Ils défilent tout seuls, toutes les deux secondes et demie, comme sur un réseau social. Vous pouvez
          vous arrêter sur l’un d’eux, ou passer au suivant. Le fil, lui, note simplement combien de temps vous restez devant
          chacun.
        </p>
        <p className="feed__note ui">
          Contenus fictifs, sans images réelles de violence, inspirés des exemples de notre article.
        </p>
        {!running && (
          <button type="button" className="btn btn--solid" onClick={start}>
            {stats ? 'Recommencer le fil' : 'Lancer le fil'}
          </button>
        )}
        {running && (
          <div className="feed__controls">
            <button type="button" className="btn" onClick={togglePause} aria-pressed={paused}>
              {paused ? 'Reprendre le défilement' : 'S’arrêter sur ce contenu'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={next}>
              Suivant ↓
            </button>
          </div>
        )}
      </div>

      <div
        className={`feed__phone ${running ? 'is-running' : ''}`}
        ref={phoneRef}
        tabIndex={running ? 0 : -1}
        onKeyDown={onKey}
        onWheel={(e) => {
          if (running && e.deltaY > 30) next();
        }}
        onTouchStart={(e) => {
          touchY.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (touchY.current !== null && running && touchY.current - e.changedTouches[0].clientY > 40) next();
          touchY.current = null;
        }}
        aria-label={running ? 'Fil de contenus : flèche bas pour passer, espace pour s’arrêter' : 'Fil de contenus'}
      >
        <div className="feed__notch" aria-hidden="true" />
        {!running && !stats && (
          <div className="feed__idle">
            <span>Fil d’actualité</span>
            <small>Appuyez sur «&nbsp;Lancer le fil&nbsp;»</small>
          </div>
        )}

        {running && (
          <div className="feed__screen" aria-live="polite">
            <article
              key={item.id}
              className={`feed__post feed__post--${item.kind} ${reduceMotion ? '' : 'is-animated'}`}
              style={{ '--a': item.palette[0], '--b': item.palette[1] } as CSSProperties}
            >
              <header className="feed__account ui">
                <span className="feed__avatar" aria-hidden="true" />@{item.account}
                <span className="feed__pos">
                  {index + 1}/{FEED.length}
                </span>
              </header>
              <div className="feed__visual">
                <Motif item={item} />
                {item.kind === 'souffrance' && <span className="feed__sensitive ui">Contenu sensible</span>}
              </div>
              <h4 className="feed__title">{item.title}</h4>
              <p className="feed__caption ui">{item.caption}</p>
              {!paused && <span className="feed__timer" style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden="true" />}
              {paused && <span className="feed__paused ui">Vous vous êtes arrêté·e ici.</span>}
            </article>
          </div>
        )}

        {stats && !running && (
          <div className="feed__stats" role="status">
            <p className="feed__stat-big">
              {stats.total} contenus en {sec(stats.elapsed)}&nbsp;s
            </p>
            <p>
              Dont <strong>{stats.suffering}</strong> montraient la souffrance de quelqu’un.
            </p>
            <div className="feed__bars" aria-hidden="true">
              <div style={{ '--w': stats.sufferingTime / Math.max(1, stats.sufferingTime + stats.otherTime) } as CSSProperties}>
                <span>Souffrance</span>
              </div>
              <div style={{ '--w': stats.otherTime / Math.max(1, stats.sufferingTime + stats.otherTime) } as CSSProperties}>
                <span>Tout le reste</span>
              </div>
            </div>
            <p className="ui feed__detail">
              Temps moyen devant une souffrance&nbsp;: {sec(stats.sufferingTime / stats.suffering)}&nbsp;s.
              <br />
              Devant une recette, un tutoriel ou une vidéo drôle&nbsp;: {sec(stats.otherTime / (stats.total - stats.suffering))}&nbsp;s.
            </p>
            {stats.longest && stats.longest.time > AUTO_MS + 400 ? (
              <p className="feed__verdict">
                Vous vous êtes arrêté·e plus longuement devant «&nbsp;{stats.longest.title}&nbsp;». Regarder vraiment prend du
                temps.
              </p>
            ) : (
              <p className="feed__verdict">La souffrance est passée aussi vite que le reste, entre deux contenus.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { Podcast } from '../data/podcasts';
import { sound } from '../lib/sound';

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, '0')}`;
};

// Un seul épisode joue à la fois.
const PLAY_EVENT = 'ressentir:podcast-play';

/**
 * Lecteur d'épisode : lit le fichier audio officiel de Radio France et renvoie
 * vers la page de l'épisode. En cas d'échec de chargement, il propose
 * l'écoute sur le site officiel.
 */
export function PodcastPlayer({ podcast, tone = 'dark' }: { podcast: Podcast; tone?: 'dark' | 'light' }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent).detail !== podcast.id) audioRef.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, [podcast.id]);

  const toggle = async () => {
    const a = audioRef.current;
    if (!a || error) return;
    if (a.paused) {
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: podcast.id }));
      setLoading(true);
      try {
        await a.play();
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    } else {
      a.pause();
    }
  };

  const skip = (delta: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min((a.duration || 0) - 1, a.currentTime + delta));
  };

  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <aside className={`pod pod--${tone}`} aria-label={`Podcast : ${podcast.title}`}>
      <div className="pod__head">
        <span className="pod__badge">Écouter</span>
        <span className="pod__media">
          {podcast.media} · {podcast.show}
        </span>
      </div>
      <h4 className="pod__title">{podcast.title}</h4>
      <p className="pod__meta">
        {podcast.host}
        {podcast.guests ? ` — avec ${podcast.guests}` : ''} · {podcast.date} · {podcast.duration}
      </p>
      <p className="pod__pitch">{podcast.pitch}</p>
      <p className="pod__why">
        <strong>Pourquoi ici&nbsp;?</strong> {podcast.why}
      </p>

      {!error ? (
        <div className="pod__player">
          <button
            type="button"
            className="pod__play"
            onClick={toggle}
            aria-label={playing ? `Mettre en pause « ${podcast.title} »` : `Écouter « ${podcast.title} »`}
          >
            {loading ? (
              <span className="pod__spinner" aria-hidden="true" />
            ) : playing ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            )}
          </button>
          <div className="pod__track">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={time}
              disabled={!duration}
              onChange={(e) => {
                const a = audioRef.current;
                if (a) a.currentTime = Number(e.target.value);
              }}
              aria-label="Position dans l’épisode"
              aria-valuetext={`${fmt(time)} sur ${fmt(duration)}`}
              style={{ '--pct': `${pct}%` } as React.CSSProperties}
            />
            <div className="pod__times ui">
              <span>{fmt(time)}</span>
              <span className="pod__skips">
                <button type="button" onClick={() => skip(-15)} disabled={!duration} aria-label="Reculer de 15 secondes">
                  −15 s
                </button>
                <button type="button" onClick={() => skip(30)} disabled={!duration} aria-label="Avancer de 30 secondes">
                  +30 s
                </button>
              </span>
              <span>{duration ? fmt(duration) : podcast.duration}</span>
            </div>
          </div>
          <audio
            ref={audioRef}
            src={podcast.audio}
            preload="none"
            onPlay={() => {
              setPlaying(true);
              sound.duck(true);
            }}
            onPause={() => {
              setPlaying(false);
              sound.duck(false);
            }}
            onEnded={() => {
              setPlaying(false);
              sound.duck(false);
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onWaiting={() => setLoading(true)}
            onPlaying={() => setLoading(false)}
            onError={() => {
              setError(true);
              setPlaying(false);
              setLoading(false);
              sound.duck(false);
            }}
          />
        </div>
      ) : (
        <p className="pod__error ui" role="status">
          Le fichier audio n’a pas pu être chargé ici. L’épisode reste disponible sur le site de {podcast.media}.
        </p>
      )}

      <a className="pod__link ui" href={podcast.page} target="_blank" rel="noopener noreferrer">
        Page officielle de l’épisode sur radiofrance.fr <span aria-hidden="true">↗</span>
      </a>
    </aside>
  );
}

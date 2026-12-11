import { useState } from 'react';
import { STIMULI, VOICES, type Stimulus, type VoiceId } from '../data/interactions';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import { ThoughtTree } from './ThoughtTree';
import { Orbs } from './Orbs';

const Glyph = ({ g }: { g: Stimulus['glyph'] }) => {
  const common = { width: 28, height: 28, viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true } as const;
  switch (g) {
    case 'sound':
      return (
        <svg {...common}>
          <path d="M5 12v8h5l7 6V6l-7 6H5z" />
          <path d="M21 11a7 7 0 0 1 0 10M24.5 7.5a12 12 0 0 1 0 17" />
        </svg>
      );
    case 'light':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5" />
          <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
        </svg>
      );
    case 'word':
      return (
        <svg {...common}>
          <path d="M5 7h22v14H14l-6 5v-5H5z" />
          <path d="M10 12h12M10 16h8" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z" />
          <circle cx="16" cy="16" r="3.5" />
        </svg>
      );
    case 'silence':
      return (
        <svg {...common}>
          <path d="M6 16h4M14 16h4M22 16h4" strokeDasharray="0" />
        </svg>
      );
    case 'image':
      return (
        <svg {...common}>
          <rect x="9" y="3" width="14" height="26" rx="2.5" />
          <path d="M14 26h4" />
          <path d="M12 9l8 5-8 5z" />
        </svg>
      );
  }
};

/**
 * Le laboratoire des stimuli : le lecteur choisit un stimulus et voit
 * se déployer ce qu'il peut provoquer — perceptions, pensées, émotions.
 */
export function SensoryLab() {
  const { reduceMotion, soundOn } = usePrefs();
  const [active, setActive] = useState<Stimulus | null>(null);
  const [runs, setRuns] = useState(0);
  const [visited, setVisited] = useState<Set<string>>(new Set());

  const choose = (s: Stimulus) => {
    setActive(s);
    setRuns((r) => r + 1);
    setVisited((v) => new Set(v).add(s.id));
    if (soundOn) {
      if (s.sound === 'siren') sound.siren();
      else if (s.id === 'image') sound.murmur(2.2);
      else sound.note(sound.moodNote() - (s.id === 'silence' ? 12 : 0), 0.45);
    }
  };

  return (
    <div className="lab">
      <div className="lab__intro wrap">
        <p className="kicker">Expérience</p>
        <h3 className="h3">Un stimulus, mille ramifications</h3>
        <p className="lab__lead">
          Choisissez un stimulus. Observez ce qu’il peut déclencher chez une personne hypersensible&nbsp;: ce qui est perçu,
          ce qui est pensé, et les voix intérieures qui se mettent à parler en même temps.
        </p>
      </div>

      <div className="lab__console wrap">
        <div className="lab__stimuli" role="group" aria-label="Choisir un stimulus">
          {STIMULI.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`lab__stim ${active?.id === s.id ? 'is-active' : ''} ${visited.has(s.id) ? 'is-visited' : ''}`}
              aria-pressed={active?.id === s.id}
              aria-controls="lab-stage"
              onClick={() => choose(s)}
            >
              <Glyph g={s.glyph} />
              <span>{s.label}</span>
            </button>
          ))}
          <p className="lab__count ui" aria-live="polite">
            {visited.size}/{STIMULI.length} explorés
          </p>
        </div>

        <div id="lab-stage" className={`lab__stage ${active ? 'has-stim' : ''} ${active?.id === 'lumiere' && !reduceMotion ? 'is-glare' : ''}`} aria-live="polite">
          {active ? (
            <>
              <Orbs voices={active.voices} className="lab__orbs" />
              <p className="lab__scene">{active.intro}</p>
              <ThoughtTree nodes={active.nodes} playKey={`${active.id}-${runs}`} instant={reduceMotion} />
              <div className="lab__foot">
                <ul className="lab__voices" aria-label="Voix intérieures présentes">
                  {(Object.entries(active.voices) as [VoiceId, number][])
                    .sort((a, b) => b[1] - a[1])
                    .map(([id, v]) => (
                      <li key={id} style={{ '--c': VOICES[id].color, '--v': v } as React.CSSProperties}>
                        <span className="lab__voice-dot" aria-hidden="true" />
                        <span className="lab__voice-name">{VOICES[id].name}</span>
                        <span className="lab__voice-line">« {VOICES[id].line} »</span>
                      </li>
                    ))}
                </ul>
                <blockquote className="lab__closing">
                  <p>{active.closing}</p>
                  <cite className="ui">{active.source}</cite>
                </blockquote>
              </div>
            </>
          ) : (
            <div className="lab__empty">
              <Orbs voices={{ vigilance: 0.3, inquietude: 0.25, peine: 0.25, compassion: 0.2 }} className="lab__orbs lab__orbs--idle" />
              <p>
                Le calme, avant.
                <br />
                <span className="muted ui">Choisissez un stimulus pour commencer.</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="disclaimer wrap lab__disclaimer">
        Ceci n’est ni un test ni un diagnostic. Les pensées et les « voix » représentées sont une reconstitution, à partir
        des situations décrites dans nos articles, de ce que peut traverser une personne hypersensible — pas une mesure.
      </p>
    </div>
  );
}

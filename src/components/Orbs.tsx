import type { CSSProperties } from 'react';
import { VOICES, type VoiceId } from '../data/interactions';

interface Props {
  voices: Partial<Record<VoiceId, number>>;
  className?: string;
  label?: string;
}

/**
 * Les « voix » : des halos de couleur qui se superposent. Leur taille suit une
 * intensité illustrative ; leur mélange montre qu'une même situation fait
 * coexister plusieurs émotions.
 */
export function Orbs({ voices, className = '', label }: Props) {
  const entries = Object.entries(voices) as [VoiceId, number][];
  return (
    <div className={`orbs ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {entries.map(([id, v], i) => (
        <span
          key={id}
          className="orbs__orb"
          style={
            {
              '--c': VOICES[id].color,
              '--s': 0.35 + v * 0.75,
              '--x': `${18 + ((i * 37) % 64)}%`,
              '--y': `${22 + ((i * 53) % 56)}%`,
              '--d': `${9 + i * 2.3}s`,
              '--o': 0.35 + v * 0.55,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

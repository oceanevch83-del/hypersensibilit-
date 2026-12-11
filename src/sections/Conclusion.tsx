import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Cite } from '../components/Cite';
import { Figure } from '../components/Figure';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { ChoiceRecap } from '../components/ChoiceRecap';
import { DISTANCE_ZONES } from '../data/interactions';
import { podcasts } from '../data/podcasts';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import './conclusion.css';

const PAIRS: [string, string][] = [
  ['On peut être touché', 'et continuer à avancer.'],
  ['Avoir peur', 'et agir malgré cette peur.'],
  ['Pleurer', 'et rester solide.'],
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ZONE_CHORDS: Record<string, number[]> = {
  submerge: [50, 51, 53, 56],
  touche: [53, 60, 65, 69, 72],
  indifferent: [84],
};

/**
 * La juste distance : « vous » et « l'autre », qui souffre. Trop près, sa
 * détresse vous envahit et vous épuise ; trop loin, vous ne la voyez plus.
 * Les jauges sont une illustration : elles ne mesurent rien.
 */
function DistanceSlider() {
  const { soundOn } = usePrefs();
  const [v, setV] = useState(8);
  const [found, setFound] = useState(false);
  const zone = DISTANCE_ZONES.find((z) => v >= z.min && v <= z.max) ?? DISTANCE_ZONES[1];
  const prevZone = useRef(zone.id);
  const d = v / 100;

  useEffect(() => {
    if (prevZone.current === zone.id) return;
    prevZone.current = zone.id;
    if (soundOn) sound.chord(ZONE_CHORDS[zone.id] ?? [], zone.id === 'indifferent' ? 0.18 : 0.34, 0.07);
    if (zone.id === 'touche') setFound(true);
  }, [zone.id, soundOn]);

  const attention = 1 - d * d; // ce que l'on perçoit encore de sa détresse
  const energie = 1 - (1 - d) * (1 - d); // ce qu'il vous reste de forces
  const aide = clamp01((attention * energie) / 0.5625); // pouvoir aider : il faut les deux
  const contagion = clamp01((0.32 - d) / 0.32); // sa détresse qui déteint sur vous
  const fade = clamp01((d - 0.62) / 0.38); // l'autre qui disparaît du regard

  const gauges: [string, number, string][] = [
    ['Ce que vous percevez de sa détresse', attention, 'attention'],
    ['Ce qu’il vous reste de forces', energie, 'energie'],
    ['Ce que vous pouvez faire pour elle', aide, 'aide'],
  ];

  return (
    <div className="dist wrap">
      <p className="kicker">Interaction</p>
      <h3 className="h3">Trouver la juste distance</h3>
      <p className="dist__lead muted">
        Quelqu’un, près de vous, va mal. Vous êtes tout contre sa douleur. Faites glisser le curseur pour trouver la
        distance où vous pouvez encore la voir… sans vous y noyer.
      </p>

      <div
        className={`dist__stage dist__stage--${zone.id}`}
        style={{ '--d': d, '--contagion': contagion, '--fade': fade, '--link': aide } as CSSProperties}
        aria-hidden="true"
      >
        <span className="dist__link" />
        <span className="dist__who dist__who--me">
          <span className="dist__orb dist__orb--me" />
          <span className="dist__name ui">Vous</span>
        </span>
        <span className="dist__who dist__who--other">
          <span className="dist__orb dist__orb--other">
            <span className="dist__wave" />
            <span className="dist__wave dist__wave--2" />
          </span>
          <span className="dist__name ui">L’autre</span>
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="dist__range"
        aria-label="Distance face à la souffrance de l’autre"
        aria-valuetext={zone.label}
      />
      <div className="dist__labels ui">
        {DISTANCE_ZONES.map((z) => (
          <button
            key={z.id}
            type="button"
            className={z.id === zone.id ? 'is-on' : ''}
            aria-pressed={z.id === zone.id}
            onClick={() => setV(Math.round((z.min + z.max) / 2))}
          >
            {z.label}
          </button>
        ))}
      </div>

      <div className="dist__grid">
        <ul className="dist__gauges" aria-label="Illustration">
          {gauges.map(([label, value, id]) => (
            <li key={id} className={`dist__gauge dist__gauge--${id}`}>
              <span className="dist__gauge-label ui">{label}</span>
              <span className="dist__bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
                <span style={{ width: `${Math.round(value * 100)}%` }} />
              </span>
            </li>
          ))}
        </ul>
        <div className="dist__text" aria-live="polite">
          <p className="dist__zone" key={zone.id}>
            {zone.label}
          </p>
          <p>{zone.text}</p>
          <p className="dist__from ui">{zone.from}</p>
          {found && zone.id === 'touche' && (
            <p className="dist__found">Ici, vous la voyez encore. Et vous tenez debout&nbsp;: c’est là qu’on peut aider.</p>
          )}
        </div>
      </div>
      <p className="disclaimer dist__note">Une illustration des idées de nos articles&nbsp;: les jauges ne mesurent rien.</p>
    </div>
  );
}

export function Conclusion({ onRestart }: { onRestart: () => void }) {
  return (
    <section id="submerger" className="chapter conclusion" data-mood="chaleur" aria-labelledby="submerger-title">
      <ChapterHead number="07" kicker="Ressentir sans se laisser submerger" title={<span id="submerger-title">Être sensible n’est pas être incapable de faire face</span>}>
        Nous vivons dans un monde qui valorise la maîtrise de soi et la capacité à continuer malgré tout. Il faut être
        performant, gérer ses émotions, «&nbsp;passer à autre chose&nbsp;».
      </ChapterHead>

      <div className="wrap pairs">
        {PAIRS.map(([a, b], i) => (
          <Reveal key={a} className="pair" delay={i * 120}>
            <span className="pair__a">{a}</span>
            <span className="pair__b">{b}</span>
          </Reveal>
        ))}
      </div>

      <DistanceSlider />

      <ChoiceRecap />

      <div className="wrap dejours">
        <Reveal className="dejours__book">
          <span className="dejours__year">1998</span>
          <p className="dejours__title">
            <em>Souffrance en France</em>
          </p>
          <p className="dejours__sub ui">La banalisation de l’injustice sociale — Christophe Dejours, Seuil</p>
        </Reveal>
        <div className="prose dejours__text">
          <Reveal>
            <p>
              Cette idée rejoint les travaux du psychiatre et psychanalyste Christophe Dejours sur la banalisation de la
              souffrance. Dans <em>Souffrance en France</em>, il analyse les mécanismes sociaux qui peuvent conduire à une forme
              de tolérance croissante face à la souffrance et à l’injustice
              <Cite id="dejours-1998" />.
            </p>
          </Reveal>
          <Reveal>
            <p>
              Il ne s’agit évidemment pas de dire que les personnes sensibles seraient meilleures que les autres. Mais dans une
              société où l’on peut facilement s’habituer à voir la souffrance, rester capable d’être touché peut avoir une
              valeur.
            </p>
          </Reveal>
          <Reveal>
            <p className="pull conclusion__diff">Il existe une différence entre se protéger et devenir indifférent.</p>
          </Reveal>
        </div>
      </div>

      <div className="wrap">
        <PodcastPlayer podcast={podcasts.dejours} tone="light" />
      </div>

      <div className="prose section-pad">
        <Reveal>
          <p>
            Dans un monde où beaucoup finissent par s’habituer à la violence, les personnes qui continuent d’être touchées ne
            sont pas forcément les plus fragiles. Leur réaction nous rappelle que certaines choses ne devraient pas devenir
            normales, et méritent de nous faire réagir.
          </p>
        </Reveal>
        <Reveal>
          <h3 className="h3 conclusion__h">Peut-être qu’être fort, c’est aussi ressentir</h3>
        </Reveal>
        <Reveal>
          <p>
            Nous avons longtemps associé la force à celui qui ne pleure pas, qui encaisse et ne demande rien. Mais il existe
            une autre forme de force&nbsp;: reconnaître ce qui nous atteint, accepter sa vulnérabilité et rester attentif à
            celle des autres.
          </p>
        </Reveal>
        <Reveal>
          <p>
            L’hypersensibilité n’est donc ni une faiblesse à corriger, ni une qualité magique&nbsp;: elle ne rend pas
            automatiquement plus empathique ou plus altruiste. Mais elle peut permettre de rester particulièrement attentif à
            son environnement et aux émotions des autres.
          </p>
        </Reveal>
        <Reveal>
          <p>
            Et parfois, c’est justement ce dont nous avons besoin. Dans un monde qui nous pousse à nous endurcir, ressentir
            peut alors devenir une manière de résister. Pas de résister au monde, mais de résister à ce qu’il pourrait faire de
            nous&nbsp;: des personnes qui voient la souffrance sans plus vraiment la regarder.
          </p>
        </Reveal>
      </div>

      <div className="finale">
        <div className="finale__fig">
          <Figure image="cathedrale" />
        </div>
        <div className="finale__text">
          <Reveal blur>
            <blockquote className="finale__quote">
              <p>
                Peut-être que la véritable force n’est donc pas de réussir à ne plus rien ressentir. C’est de ressentir encore,
                et de faire de cette sensibilité <em>quelque chose qui nous rapproche.</em>
              </p>
            </blockquote>
          </Reveal>
          <Reveal delay={200}>
            <p className="finale__note ui">
              Auguste Rodin a appelé <em>La Cathédrale</em> ces deux mains droites, qui appartiennent à deux personnes
              différentes et se rejoignent sans se serrer.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="last wrap">
        <Reveal>
          <p className="last__question display">
            Et si, dans un monde qui nous pousse à nous endurcir, ressentir était aussi une manière de résister&nbsp;?
          </p>
        </Reveal>
        <Reveal delay={200}>
          <p className="last__motto kicker">Ressentir plus fort pour ne pas s’endurcir.</p>
        </Reveal>
        <Reveal delay={300} className="last__actions">
          <button type="button" className="btn" onClick={onRestart}>
            Revenir au début
          </button>
          <a className="btn btn--ghost" href="#sources">
            Les sources de ce webdocumentaire
          </a>
        </Reveal>
      </div>
    </section>
  );
}

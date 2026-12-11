import { useEffect, useRef, type CSSProperties } from 'react';
import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Figure } from '../components/Figure';
import { SensoryLab } from '../components/SensoryLab';
import { EmotionOrbs } from '../components/EmotionOrbs';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { podcasts } from '../data/podcasts';
import { useScrollProgress } from '../hooks/useInView';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import './overload.css';

const ADJ = ['gênant', 'désagréable', 'irritant', 'strident', 'agressif', 'insoutenable'];
const QUESTIONS = [
  { t: 'Un accident de la route ?', x: 8, y: 18 },
  { t: 'Un incendie ?', x: 62, y: 12 },
  { t: 'Un malaise ?', x: 74, y: 40 },
  { t: 'Une chute ?', x: 12, y: 46 },
  { t: 'Quelqu’un est blessé ?', x: 40, y: 28 },
  { t: 'Quelqu’un a peur ?', x: 58, y: 64 },
  { t: 'Quelqu’un attend de l’aide ?', x: 6, y: 74 },
  { t: 'Quelqu’un est peut-être en train de mourir ?', x: 30, y: 86 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/** Scène « sticky » : la sirène qui devient insoutenable, puis l'esprit qui s'emballe. */
function SirenScene() {
  const [ref, p] = useScrollProgress<HTMLDivElement>();
  const { soundOn } = usePrefs();
  const played = useRef(false);

  useEffect(() => {
    if (p > 0.08 && p < 0.5 && soundOn && !played.current) {
      played.current = true;
      sound.siren();
    }
    if (p === 0) played.current = false;
  }, [p, soundOn]);

  const adjP = seg(p, 0.14, 0.46);
  const adjCount = Math.ceil(adjP * ADJ.length);
  const qP = seg(p, 0.5, 0.82);
  const qCount = Math.ceil(qP * QUESTIONS.length);
  const end = seg(p, 0.84, 0.95);

  return (
    <div className="siren" ref={ref}>
      <div className="siren__sticky" style={{ '--p': p, '--adj': adjP, '--q': qP, '--end': end } as CSSProperties}>
        <div className="siren__rings" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>

        <div className={`siren__step siren__step--intro ${p < 0.16 ? 'is-on' : ''}`}>
          <p className="lede">
            Une sirène de pompiers retentit sous la fenêtre, en plein cours.
          </p>
          <p className="muted">Pour la plupart, ce n’est qu’un bruit de ville parmi d’autres, un fond sonore à peine perçu.</p>
          <p className="siren__hint ui muted" aria-hidden="true">
            Faites défiler ↓
          </p>
        </div>

        <div className={`siren__step siren__step--adj ${p >= 0.14 && p < 0.5 ? 'is-on' : ''}`}>
          <p className="kicker">Pour une personne hypersensible, il devient</p>
          <ul className="siren__adj">
            {ADJ.map((a, i) => (
              <li key={a} className={i < adjCount ? 'is-on' : ''} style={{ '--i': i } as CSSProperties}>
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className={`siren__step siren__step--q ${p >= 0.48 && p < 0.86 ? 'is-on' : ''}`}>
          <p className="siren__thought">Puis vient la pensée&nbsp;: si les secours passent, c’est qu’il se passe quelque chose de grave.</p>
          <div className="siren__questions">
            {QUESTIONS.map((q, i) => (
              <span
                key={q.t}
                className={i < qCount ? 'is-on' : ''}
                style={{ '--x': `${q.x}%`, '--y': `${q.y}%` } as CSSProperties}
              >
                {q.t}
              </span>
            ))}
          </div>
        </div>

        <div className={`siren__step siren__step--end ${p >= 0.84 ? 'is-on' : ''}`}>
          <p className="pull pull--center">Et l’esprit, lui, ne s’arrête plus.</p>
          <p className="lede siren__coda">
            Le bruit n’est plus seulement un bruit&nbsp;: <em>c’est une information qu’elle ressent.</em>
          </p>
        </div>

        {/* version texte pour les lecteurs d'écran */}
        <p className="sr-only">
          Une sirène de pompiers retentit sous la fenêtre, en plein cours. Pour la plupart, ce n’est qu’un bruit de ville. Pour
          une personne hypersensible, il devient gênant, désagréable, irritant, strident, agressif, jusqu’à en être
          insoutenable. Puis vient la pensée : si les secours passent, c’est qu’il se passe quelque chose de grave. Un
          accident ? Un incendie ? Quelqu’un est blessé ? Quelqu’un attend de l’aide ? Et l’esprit ne s’arrête plus. Le bruit
          n’est plus seulement un bruit, c’est une information qu’elle ressent.
        </p>
      </div>
    </div>
  );
}

export function Overload() {
  return (
    <section id="trop" className="chapter overload" data-mood="intense" aria-labelledby="trop-title">
      <ChapterHead number="03" kicker="Quand tout devient trop intense" title={<span id="trop-title">Le bruit, la voix, le regard, le silence</span>}>
        Pour certaines personnes, un stimulus ne reste jamais un simple stimulus. Il se prolonge, se ramifie, résonne.
      </ChapterHead>

      <SirenScene />

      <div className="wrap overload__art">
        <Reveal className="overload__fig">
          <Figure image="angoisse" />
        </Reveal>
        <Reveal className="art-note" delay={200}>
          <span className="origin-tag">Regard d’artiste</span>
          <p>
            Un an après <em>Le Cri</em>, Edvard Munch reprend le même ciel embrasé dans <em>Angoisse</em> (1894). La silhouette
            isolée a laissé place à des visages nombreux, figés, qui fixent le spectateur. Le trop-plein n’y est plus
            seulement intérieur&nbsp;: il est partout.
          </p>
        </Reveal>
      </div>

      <EmotionOrbs />

      <SensoryLab />

      <div className="prose section-pad">
        <Reveal>
          <p className="lede">
            Or c’est précisément ce que le monde actuel nous demande de <em>ne plus</em> ressentir.
          </p>
        </Reveal>
        <Reveal>
          <p>
            Guerres, crimes, viols, agressions, harcèlement, avec des mots devenus banals&nbsp;: «&nbsp;c’était pour rire&nbsp;».
            Face à toutes ces informations, nous devons faire comme si de rien n’était et passer outre. C’est ce que fait la
            plupart d’entre nous.
          </p>
        </Reveal>
        <Reveal>
          <p>
            Chez les personnes hypersensibles, cette prise de distance est plus difficile. Leur sensibilité peut les rendre plus
            vulnérables au stress et à l’anxiété. Une vidéo violente ne reste pas une simple image&nbsp;: elle peut continuer à
            les bouleverser longtemps après l’avoir regardée.
          </p>
        </Reveal>
      </div>

      <div className="wrap">
        <PodcastPlayer podcast={podcasts.gbvf} />
      </div>
    </section>
  );
}

import { useState, type CSSProperties } from 'react';
import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Cite } from '../components/Cite';
import { Figure } from '../components/Figure';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { INJUNCTIONS } from '../data/interactions';
import { IMAGES } from '../data/images';
import { podcasts } from '../data/podcasts';
import { useScrollProgress } from '../hooks/useInView';
import './hardening.css';

const BEATS = [
  'Imaginez un enfant tombé dans la cour de récréation.',
  'Son genou est blessé. Ses yeux se remplissent de larmes.',
  'Il a mal.',
  'Et pourtant quelqu’un lui dit :',
  '« Allez, sois fort, c’est rien. »',
  'Alors il ravale ses larmes, et se relève.',
];

/** La cour de récréation : à mesure du défilement, l'image se refroidit et la larme sèche. */
function PlaygroundScene() {
  const [ref, p] = useScrollProgress<HTMLDivElement>();
  const beat = Math.min(BEATS.length - 1, Math.floor(p * (BEATS.length + 1.2)));
  const cold = Math.min(1, Math.max(0, (p - 0.45) / 0.45));
  return (
    <div className="yard" ref={ref}>
      <div className="yard__sticky" style={{ '--cold': cold } as CSSProperties}>
        <div className="yard__img" aria-hidden="true">
          <img src={IMAGES.cour.src} alt="" loading="lazy" />
        </div>
        <div className="yard__veil" aria-hidden="true" />
        <div className="yard__text">
          {BEATS.map((b, i) => (
            <p
              key={i}
              className={`yard__beat ${i === beat ? 'is-on' : ''} ${i < beat ? 'is-past' : ''} ${i === 4 ? 'yard__beat--voice' : ''}`}
              aria-hidden={i !== beat}
            >
              {b}
            </p>
          ))}
          <span className="yard__tear" aria-hidden="true" style={{ '--t': 1 - cold } as CSSProperties} />
        </div>
        <p className="sr-only">{BEATS.join(' ')}</p>
        <p className="yard__credit ui">
          Photographie&nbsp;: {IMAGES.cour.author}, {IMAGES.cour.date}. {IMAGES.cour.license} —{' '}
          <a href={IMAGES.cour.sourceUrl} target="_blank" rel="noopener noreferrer">
            source
          </a>
        </p>
      </div>
    </div>
  );
}

/** Le mur des injonctions : des phrases répétées mécaniquement ; chacune se déplie sur ce qu'elle apprend. */
function InjunctionWall() {
  const [open, setOpen] = useState<number | null>(null);
  const rows = 4;
  return (
    <div className="wall" data-mood="froid">
      <div className="wall__bg" aria-hidden="true">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="wall__row" style={{ '--r': r } as CSSProperties}>
            {Array.from({ length: 3 }).flatMap((_, k) =>
              INJUNCTIONS.map((inj, i) => <span key={`${k}-${i}`}>{inj.text}</span>),
            )}
          </div>
        ))}
      </div>
      <div className="wall__front wrap">
        <p className="kicker">Interaction</p>
        <h3 className="h3">Ce que ces phrases nous apprennent</h3>
        <p className="wall__lead muted">
          Avec le temps, on apprend. Cliquez sur une phrase pour voir ce qu’elle enseigne, à force d’être répétée.
        </p>
        <ul className="wall__list">
          {INJUNCTIONS.map((inj, i) => (
            <li key={inj.text}>
              <button
                type="button"
                className={`wall__btn ${open === i ? 'is-open' : ''}`}
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="wall__said">«&nbsp;{inj.text}&nbsp;»</span>
                <span className="wall__teach" aria-hidden={open !== i}>
                  On apprend <strong>{inj.teaches}</strong>.
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const PATHS = {
  dire: {
    label: 'Dire ce que je ressens',
    act: '« Est-ce qu’on peut arrêter ? Ça me met mal à l’aise. »',
    now: 'Demander d’arrêter est souvent perçu comme une façon de gâcher l’ambiance.',
    cost: 'Le regard des autres, le risque de passer pour « trop sensible ».',
    opens:
      'Reconnaître ce qui nous atteint, accepter sa vulnérabilité. Et rappeler que certaines choses ne devraient pas devenir normales.',
  },
  taire: {
    label: 'Garder ça pour moi',
    act: 'Sourire, se taire. Et répondre « ça va » si l’on demande.',
    now: 'Rire devant une vidéo violente semble normal. Personne ne remarque rien.',
    cost: 'Souffrir de la violence que l’on voit, mais aussi de ne pas pouvoir exprimer ce que l’on ressent.',
    opens:
      'Se protéger du regard des autres, sur le moment. Mais à force de cacher ce que nous ressentons, ne risquons-nous pas de moins reconnaître ce que ressentent les autres ?',
  },
} as const;

/** Une même situation, deux réactions. */
function TwoPaths() {
  const [choice, setChoice] = useState<keyof typeof PATHS | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const pick = (k: keyof typeof PATHS) => {
    setChoice(k);
    setSeen((s) => new Set(s).add(k));
  };
  const path = choice ? PATHS[choice] : null;
  return (
    <div className="paths wrap" data-mood="froid">
      <p className="kicker">Interaction</p>
      <h3 className="h3">Une même situation, deux réactions</h3>
      <div className="paths__scene">
        <p>
          Entre amis. Quelqu’un montre une vidéo violente sur son téléphone. Tout le monde rit. Vous, non&nbsp;: l’image vous
          reste.
        </p>
      </div>
      <div className="paths__choices" role="group" aria-label="Choisir une réaction">
        {(Object.keys(PATHS) as (keyof typeof PATHS)[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`paths__choice paths__choice--${k} ${choice === k ? 'is-active' : ''}`}
            aria-pressed={choice === k}
            aria-controls="paths-result"
            onClick={() => pick(k)}
          >
            <span className="paths__choice-label">{PATHS[k].label}</span>
            {seen.has(k) && choice !== k && <span className="paths__seen ui">déjà exploré</span>}
          </button>
        ))}
      </div>
      <div id="paths-result" className="paths__result" aria-live="polite">
        {path ? (
          <div className={`paths__card paths__card--${choice}`} key={choice}>
            <p className="paths__act">{path.act}</p>
            <dl>
              <div>
                <dt className="ui">Sur le moment</dt>
                <dd>{path.now}</dd>
              </div>
              <div>
                <dt className="ui">Ce que cela coûte</dt>
                <dd>{path.cost}</dd>
              </div>
              <div>
                <dt className="ui">Ce que cela permet</dt>
                <dd>{path.opens}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="paths__placeholder muted">Choisissez une réaction pour en découvrir les enjeux.</p>
        )}
      </div>
      {seen.size === 2 && (
        <Reveal className="paths__nuance">
          <p>
            Il n’y a pas d’un côté ceux qui disent et de l’autre ceux qui taisent&nbsp;: chacun passe de l’un à l’autre selon
            les moments, et se taire peut être une manière de se protéger. Mais{' '}
            <strong>il existe une différence entre se protéger et devenir indifférent.</strong>
          </p>
        </Reveal>
      )}
    </div>
  );
}

export function Hardening() {
  return (
    <section id="endurcir" className="chapter hardening" aria-labelledby="endurcir-title">
      <div data-mood="definir">
        <ChapterHead number="04" kicker="Apprendre à ne plus ressentir" title={<span id="endurcir-title">« Allez, sois fort, c’est rien. »</span>}>
          Et si l’endurcissement n’était pas un trait de caractère, mais quelque chose que l’on apprend&nbsp;?
        </ChapterHead>

        <div className="prose">
          <Reveal>
            <p className="pull hardening__cava">«&nbsp;Ça va.&nbsp;»</p>
          </Reveal>
          <Reveal>
            <p>
              Deux mots que l’on prononce parfois alors que tout en nous dit le contraire. Pour ne pas inquiéter, pour ne pas
              déranger, ou simplement parce qu’on a appris qu’il fallait continuer, même quand quelque chose en nous voulait
              s’arrêter.
            </p>
          </Reveal>
        </div>
      </div>

      <PlaygroundScene />

      <div data-mood="froid">
        <div className="prose section-pad">
          <Reveal>
            <p className="lede">
              Cette scène, qui paraît banale, raconte pourtant le début d’un apprentissage&nbsp;: celui de{' '}
              <em>l’endurcissement</em>.
            </p>
          </Reveal>
          <Reveal>
            <p>
              Avec le temps, on apprend à ne pas montrer sa peur, à cacher sa tristesse et à minimiser ce qui nous fait mal.
            </p>
          </Reveal>
        </div>

        <InjunctionWall />

        <div className="wrap hardening__virility">
          <Reveal className="hardening__fig">
            <Figure image="mainCrispee" />
          </Reveal>
          <div className="prose hardening__text">
            <Reveal>
              <p>
                Ces injonctions ne concernent pas uniquement les hommes. Mais elles peuvent prolonger une forme de virilité
                traditionnelle que la société continue d’attendre.
              </p>
            </Reveal>
            <Reveal>
              <p>
                France Culture, en revenant sur les travaux de la philosophe Olivia Gazalé autour du «&nbsp;mythe de la
                virilité&nbsp;», montre comment cet idéal peut devenir une contrainte, en imposant notamment aux hommes de
                faire leurs preuves et de correspondre à certaines attentes de force et de maîtrise de soi
                <Cite id="pod-journal-idees" label="Le Journal des idées, 2017" />
                <Cite id="gazale-2017" />.
              </p>
            </Reveal>
            <Reveal>
              <p>
                La metteuse en scène Julie Berès s’est intéressée à cette question dans <em>La Tendresse</em>, une pièce
                consacrée aux masculinités contemporaines. Elle y évoque la difficulté de certains jeunes hommes à reconnaître
                leurs faiblesses, leurs échecs ou leurs difficultés face à l’injonction d’être fort
                <Cite id="beres-tendresse" label="La Tendresse" />.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="wrap refs">
          <Reveal as="article" className="ref">
            <span className="ref__type ui">Philosophie</span>
            <h4 className="ref__name">Olivia Gazalé</h4>
            <p className="ref__work">
              <em>Le Mythe de la virilité. Un piège pour les deux sexes</em>, Robert Laffont, 2017
            </p>
            <p className="ref__idea">Un idéal de force qui devient une contrainte, pour les hommes eux-mêmes.</p>
            <a className="ref__link ui" href="#src-gazale-2017">
              Voir la référence
            </a>
          </Reveal>
          <Reveal as="article" className="ref" delay={120}>
            <span className="ref__type ui">Théâtre</span>
            <h4 className="ref__name">Julie Berès</h4>
            <p className="ref__work">
              <em>La Tendresse</em>, Compagnie Les Cambrioleurs
            </p>
            <p className="ref__idea">De jeunes hommes face à l’injonction d’être fort, et à ce qu’elle les empêche de dire.</p>
            <a className="ref__link ui" href="#src-beres-tendresse">
              Voir la référence
            </a>
          </Reveal>
          <Reveal as="article" className="ref" delay={240}>
            <span className="ref__type ui">Psychiatrie & psychanalyse</span>
            <h4 className="ref__name">Christophe Dejours</h4>
            <p className="ref__work">
              <em>Souffrance en France. La banalisation de l’injustice sociale</em>, Seuil, 1998
            </p>
            <p className="ref__idea">Comment une société finit par tolérer la souffrance qu’elle a sous les yeux.</p>
            <a className="ref__link ui" href="#src-dejours-1998">
              Voir la référence
            </a>
          </Reveal>
        </div>

        <div className="prose section-pad">
          <Reveal>
            <p className="pull">
              Derrière la question de la virilité se cache quelque chose de plus large&nbsp;: <em>notre rapport collectif à la
              vulnérabilité</em>.
            </p>
          </Reveal>
          <Reveal>
            <p className="hardening__question">
              À force d’apprendre à cacher ce que nous ressentons, ne risquons-nous pas aussi de moins reconnaître ce que
              ressentent les autres&nbsp;?
            </p>
          </Reveal>
        </div>

        <TwoPaths />

        <div className="wrap">
          <PodcastPlayer podcast={podcasts.virilite} />
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Cite } from '../components/Cite';
import { Figure } from '../components/Figure';
import { FlipCards } from '../components/FlipCards';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { podcasts } from '../data/podcasts';
import './strength.css';

const SAYS = [
  'Une sensibilité élevée s’accompagne, dans plusieurs études, d’une attention plus grande à l’environnement et aux émotions des autres.',
  'Elle peut favoriser une attention particulière à ce qui se passe autour de soi.',
  'Chez les enfants très sensibles, l’environnement pèse davantage sur le développement des comportements d’aide.',
];
const DOESNT = [
  'Qu’une personne hypersensible serait plus généreuse, ou meilleure que les autres.',
  'Que la sensibilité rendrait automatiquement plus empathique ou plus altruiste.',
  'Que cette influence de l’environnement irait toujours dans le bon sens : elle joue aussi quand il est défavorable.',
];

/** « Ce que la recherche dit / ne dit pas » : une bascule entre deux colonnes. */
function SaysToggle() {
  const [tab, setTab] = useState<'dit' | 'nedit'>('dit');
  const list = tab === 'dit' ? SAYS : DOESNT;
  return (
    <div className="says wrap">
      <div className="says__tabs" role="tablist" aria-label="Lecture des études">
        <button type="button" role="tab" aria-selected={tab === 'dit'} id="says-dit" aria-controls="says-panel" onClick={() => setTab('dit')}>
          Ce que la recherche suggère
        </button>
        <button type="button" role="tab" aria-selected={tab === 'nedit'} id="says-nedit" aria-controls="says-panel" onClick={() => setTab('nedit')}>
          Ce qu’elle ne dit pas
        </button>
      </div>
      <ul id="says-panel" role="tabpanel" aria-labelledby={tab === 'dit' ? 'says-dit' : 'says-nedit'} className={`says__list says__list--${tab}`} key={tab}>
        {list.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export function Strength() {
  return (
    <section id="force" className="chapter strength" aria-labelledby="force-title">
      <div className="strength__dawn" data-mood="chaleur" aria-hidden="true" />
      <div data-mood="chaleur">
        <ChapterHead number="06" kicker="Le retournement" title={<span id="force-title">Et si ressentir était une force&nbsp;?</span>}>
          L’hypersensibilité est souvent présentée comme une difficulté&nbsp;: une personne qui ressent «&nbsp;trop&nbsp;», qui
          prend trop les choses à cœur. Et si «&nbsp;trop ressentir&nbsp;» signifiait aussi remarquer davantage&nbsp;?
        </ChapterHead>

        <div className="wrap strength__light">
          <Reveal className="strength__fig" blur>
            <Figure image="poussiere" />
          </Reveal>
          <div className="strength__light-text">
            <Reveal>
              <span className="origin-tag">Regard d’artiste</span>
            </Reveal>
            <Reveal delay={100}>
              <p className="lede">
                En 1900, Vilhelm Hammershøi peint une pièce vide, une fenêtre, et des grains de poussière dans un rayon de
                soleil. Un tableau entier pour ce que personne ne regarde.
              </p>
            </Reveal>
            <Reveal delay={200}>
              <p>
                Dans une étude en neuro-imagerie menée par Bianca Acevedo et ses collègues, les personnes présentant une
                sensibilité élevée montraient une activité plus importante dans certaines régions cérébrales impliquées dans
                l’attention, la conscience et le traitement des émotions, notamment lorsqu’elles observaient les émotions de
                leurs proches
                <Cite id="acevedo-2014" />.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <p>
                Cela ne signifie pas qu’une personne hypersensible est plus généreuse ou plus empathique&nbsp;: ce n’est pas une
                garantie de bonté. Mais cette sensibilité peut favoriser une attention particulière à ce qui se passe autour
                d’elle.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="wrap strength__cards-head">
          <p className="kicker">Interaction</p>
          <h3 className="h3">Du détail à l’action, en quatre gestes</h3>
          <p className="muted ui">Retournez les cartes, dans l’ordre ou non. Elles forment une chaîne.</p>
        </div>
        <div className="wrap">
          <FlipCards />
        </div>

        <div className="prose section-pad">
          <Reveal>
            <h3 className="h3">De l’émotion à l’altruisme</h3>
          </Reveal>
          <Reveal>
            <p>
              L’empathie ne consiste pas seulement à comprendre que quelqu’un souffre. Elle implique aussi d’être attentif à son
              état, de reconnaître son émotion et, parfois, de se laisser suffisamment toucher pour avoir envie d’agir.
            </p>
          </Reveal>
          <Reveal>
            <p className="pull strength__pull">
              C’est là que l’hypersensibilité peut devenir une force qui dépasse l’individu&nbsp;: <em>un passage entre
              l’émotion et l’action.</em>
            </p>
          </Reveal>
          <Reveal>
            <p>
              Les chercheurs parlent de comportements prosociaux&nbsp;: des comportements destinés à aider ou à favoriser le
              bien-être d’autrui. Une étude publiée en 2023 dans le <em>Journal of Experimental Psychology: General</em> a suivi
              deux groupes d’enfants de 3 à 6 ans (120 et 151 participants). Les enfants présentant une sensibilité au
              traitement sensoriel élevée étaient davantage influencés par leur environnement dans le développement de ces
              comportements
              <Cite id="li-2023" />.
            </p>
          </Reveal>
          <Reveal>
            <p className="strength__caveat">
              Une précision importante&nbsp;: dans cette étude, cette réceptivité jouait surtout face à un environnement
              défavorable — des réactions parentales négatives, des retours négatifs observés. La sensibilité rend plus
              perméable à ce qui nous entoure&nbsp;; c’est précisément pourquoi l’environnement compte.
            </p>
          </Reveal>
        </div>

        <SaysToggle />

        <div className="wrap">
          <PodcastPlayer podcast={podcasts.naccache} tone="light" />
        </div>
      </div>
    </section>
  );
}

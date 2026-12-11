import { useState, type CSSProperties } from 'react';
import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Cite } from '../components/Cite';
import { Figure } from '../components/Figure';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { FACETS } from '../data/interactions';
import { podcasts } from '../data/podcasts';
import { useInView } from '../hooks/useInView';
import './definition.css';

/** La définition, dont les mots clés s'éclairent à l'arrivée. */
function DefinitionBlock() {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.4 });
  return (
    <figure ref={ref} className={`defn wrap ${inView ? 'is-in' : ''}`}>
      <p className="defn__label kicker">Définition</p>
      <blockquote className="defn__quote">
        <p>
          «&nbsp;Une sensibilité <mark style={{ '--i': 0 } as CSSProperties}>plus haute que la moyenne</mark>, c’est-à-dire une{' '}
          <mark style={{ '--i': 1 } as CSSProperties}>réactivité extrême aux stimuli</mark>, qu’ils soient{' '}
          <mark style={{ '--i': 2 } as CSSProperties}>internes (pensée, croyance, émotion)</mark> et/ou{' '}
          <mark style={{ '--i': 3 } as CSSProperties}>externes</mark>.&nbsp;»
        </p>
      </blockquote>
      <figcaption className="defn__cap ui">
        Cathy Assenheim, neuropsychologue — <Cite id="assenheim-2020" label="Mon cerveau est hyper, 2020" />
      </figcaption>
    </figure>
  );
}

/** Carte des manifestations : un stimulus au centre, cinq zones cliquables autour. */
function PerceptionMap() {
  const [active, setActive] = useState(FACETS[0].id);
  const facet = FACETS.find((f) => f.id === active)!;
  const n = FACETS.length;

  return (
    <div className="pmap wrap">
      <div className="pmap__intro">
        <p className="kicker">Explorer</p>
        <h3 className="h3">Les manifestations décrites dans nos articles</h3>
        <p className="muted">Touchez une zone pour découvrir comment elle se manifeste, avec un exemple.</p>
      </div>
      <div className="pmap__grid">
        <div className="pmap__diagram">
          <svg viewBox="-200 -200 400 400" className="pmap__svg" aria-hidden="true">
            {[60, 105, 150, 190].map((r, i) => (
              <circle key={r} r={r} className="pmap__ring" style={{ '--i': i } as CSSProperties} />
            ))}
            {FACETS.map((f, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              return (
                <line
                  key={f.id}
                  x1={0}
                  y1={0}
                  x2={Math.cos(a) * 150}
                  y2={Math.sin(a) * 150}
                  className={`pmap__ray ${f.id === active ? 'is-active' : ''}`}
                />
              );
            })}
            <circle r={34} className="pmap__core" />
          </svg>
          <span className="pmap__center ui" aria-hidden="true">
            un stimulus
          </span>
          <div role="tablist" aria-label="Manifestations de l’hypersensibilité" className="pmap__tabs">
            {FACETS.map((f, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  id={`facet-tab-${f.id}`}
                  aria-selected={f.id === active}
                  aria-controls="facet-panel"
                  tabIndex={f.id === active ? 0 : -1}
                  className={`pmap__node ${f.id === active ? 'is-active' : ''}`}
                  style={{ '--x': `${50 + Math.cos(a) * 37.5}%`, '--y': `${50 + Math.sin(a) * 37.5}%` } as CSSProperties}
                  onClick={() => setActive(f.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
                      const next = FACETS[(i + dir + n) % n];
                      setActive(next.id);
                      document.getElementById(`facet-tab-${next.id}`)?.focus();
                    }
                  }}
                >
                  <span className="pmap__num">{String(i + 1).padStart(2, '0')}</span>
                  {f.short}
                </button>
              );
            })}
          </div>
        </div>

        <div id="facet-panel" role="tabpanel" aria-labelledby={`facet-tab-${facet.id}`} className="pmap__panel" key={facet.id}>
          <h4 className="pmap__title">{facet.title}</h4>
          <p>{facet.body}</p>
          <p className="pmap__example">
            <span className="kicker">Exemple</span>
            {facet.example}
          </p>
          <p className="pmap__from ui">Source&nbsp;: {facet.from}</p>
        </div>
      </div>
      <p className="disclaimer pmap__disclaimer">
        Ces repères reprennent les manifestations évoquées dans nos deux articles. Ils ne constituent pas une classification
        scientifique officielle.
      </p>
    </div>
  );
}

export function Definition() {
  return (
    <section id="definir" className="chapter definition" data-mood="definir" aria-labelledby="definir-title">
      <ChapterHead number="02" kicker="Comprendre" title={<span id="definir-title">Qu’est-ce que l’hypersensibilité&nbsp;?</span>}>
        Avant d’entrer dans leur monde, un mot&nbsp;: «&nbsp;hypersensible&nbsp;». Derrière lui, une notion que la psychologie
        s’efforce de décrire précisément.
      </ChapterHead>

      <DefinitionBlock />

      <div className="wrap stat-row">
        <Reveal className="stat">
          <span className="stat__big">1 sur 5</span>
          <span className="stat__txt">
            Environ 20&nbsp;% de la population présenterait ce trait, selon les chercheurs. <Cite id="acevedo-2014" />
          </span>
        </Reveal>
        <Reveal className="stat" delay={150}>
          <span className="stat__big stat__big--word">SPS</span>
          <span className="stat__txt">
            <em>Sensory Processing Sensitivity</em>, ou sensibilité au traitement sensoriel&nbsp;: le terme employé par les
            chercheurs. <Cite id="acevedo-2018" />
          </span>
        </Reveal>
      </div>

      <div className="prose section-pad">
        <Reveal>
          <p>
            La sensibilité au traitement sensoriel désigne un trait lié à une sensibilité accrue au traitement des informations
            provenant de l’environnement. Dans leur revue publiée en 2018, Bianca Acevedo et ses collègues décrivent des liens
            entre cette sensibilité, l’attention, la conscience des émotions et certains processus liés à l’empathie
            <Cite id="acevedo-2018" />. Ils la présentent comme un <strong>trait stable</strong>, distinct de troubles comme
            l’autisme ou le stress post-traumatique&nbsp;: pas comme une maladie.
          </p>
        </Reveal>
        <Reveal>
          <p className="lede definition__nuance">
            Les personnes hypersensibles ne ressentent pas forcément <em>trop</em> les choses. Elles sont simplement moins
            habituées à mettre leurs émotions de côté.
          </p>
        </Reveal>
      </div>

      <PerceptionMap />

      <div className="wrap definition__silence">
        <Reveal className="definition__fig">
          <Figure image="interieur" />
        </Reveal>
        <Reveal className="art-note" delay={200}>
          <span className="origin-tag">Regard d’artiste</span>
          <p>
            Vilhelm Hammershøi a passé sa vie à peindre des pièces calmes, des silhouettes de dos, des intérieurs où presque rien
            ne se passe. Une manière de rappeler qu’une vie intérieure intense n’est pas toujours visible de l’extérieur.
          </p>
        </Reveal>
      </div>

      <div className="wrap">
        <PodcastPlayer podcast={podcasts.qdj} />
      </div>
    </section>
  );
}

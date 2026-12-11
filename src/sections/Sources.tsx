import { useMemo, useState } from 'react';
import { CATEGORY_LABELS, sources, type SourceCategory } from '../data/sources';
import { IMAGES } from '../data/images';
import { CHAPTERS } from '../data/chapters';
import './sources.css';

const ORDER: SourceCategory[] = ['etude', 'ouvrage', 'oeuvre', 'podcast', 'complement'];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function Sources() {
  const [cat, setCat] = useState<SourceCategory | 'all'>('all');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const nq = norm(q.trim());
    return sources.filter(
      (s) =>
        (cat === 'all' || s.category === cat) &&
        (!nq || norm(`${s.authors} ${s.title} ${s.container ?? ''} ${s.year}`).includes(nq)),
    );
  }, [cat, q]);

  const chapterName = (id: string) => CHAPTERS.find((c) => c.id === id);

  return (
    <section id="sources" className="sources" data-mood="chaleur" aria-labelledby="sources-title">
      <div className="wrap">
        <header className="sources__head">
          <p className="kicker">Sources &amp; méthode</p>
          <h2 id="sources-title" className="h2">
            D’où vient ce que vous venez de lire
          </h2>
        </header>

        <div className="method">
          <div className="method__col">
            <h3 className="method__h">Nos deux articles</h3>
            <p>
              Ce webdocumentaire est construit à partir de deux articles&nbsp;: <em>« Trop ressentir pour vivre dans un monde
              qui ne ressent plus »</em> et <em>« Et si l’hypersensibilité était une force dans un monde qui nous pousse à nous
              endurcir&nbsp;? »</em>. Leurs idées, leurs exemples et leurs nuances forment le récit, réorganisé et parfois
              condensé pour la narration.
            </p>
            <p className="method__angle">
              Angle&nbsp;: <strong>Pourquoi ne sommes-nous pas tous hypersensibles dans un monde marqué par l’hyperviolence et la
              déshumanisation&nbsp;?</strong>
            </p>
          </div>
          <div className="method__col">
            <h3 className="method__h">Ce qui a été ajouté</h3>
            <ul>
              <li>Les épisodes de podcasts, choisis pour prolonger chaque séquence.</li>
              <li>Les œuvres d’art (Munch, Rodin, Hammershøi) et leurs courtes notes, signalées «&nbsp;Regard d’artiste&nbsp;».</li>
              <li>
                Les précisions sur les études (effectifs, nuances), vérifiées dans les publications originales.
              </li>
              <li>Les interactions, qui mettent en scène les situations des articles sans rien mesurer ni diagnostiquer.</li>
            </ul>
          </div>
        </div>

        <div className="biblio">
          <div className="biblio__tools">
            <div className="biblio__filters" role="group" aria-label="Filtrer par catégorie">
              <button type="button" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
                Tout <span>{sources.length}</span>
              </button>
              {ORDER.map((c) => (
                <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
                  {CATEGORY_LABELS[c]} <span>{sources.filter((s) => s.category === c).length}</span>
                </button>
              ))}
            </div>
            <label className="biblio__search">
              <span className="sr-only">Rechercher dans les sources</span>
              <input type="search" placeholder="Rechercher un auteur, un titre…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          </div>

          <p className="biblio__count ui" aria-live="polite">
            {filtered.length} référence{filtered.length > 1 ? 's' : ''}
          </p>

          {ORDER.map((c) => {
            const items = filtered.filter((s) => s.category === c);
            if (!items.length) return null;
            return (
              <div key={c} className="biblio__group">
                <h3 className="biblio__cat">{CATEGORY_LABELS[c]}</h3>
                <ol className="biblio__list">
                  {items.map((s) => (
                    <li key={s.id} id={`src-${s.id}`} className="entry" tabIndex={-1}>
                      <div className="entry__meta ui">
                        <span className="entry__year">{s.year}</span>
                        <span className={`entry__origin entry__origin--${s.origin}`}>
                          {s.origin === 'articles' ? 'Cité dans nos articles' : 'Complément'}
                        </span>
                      </div>
                      <div className="entry__main">
                        <p className="entry__authors ui">{s.authors}</p>
                        <p className="entry__title">
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.title}
                          </a>
                        </p>
                        <p className="entry__container">
                          {s.container}
                          {s.details ? ` — ${s.details}` : ''}
                        </p>
                        {s.note && <p className="entry__note">{s.note}</p>}
                        <p className="entry__links ui">
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.linkLabel ?? 'Consulter'} ↗
                          </a>
                          {s.extraLinks?.map((l) => (
                            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
                              {l.label} ↗
                            </a>
                          ))}
                        </p>
                        <p className="entry__used ui">
                          Mobilisé dans&nbsp;:{' '}
                          {s.chapters.map((ch, i) => {
                            const c2 = chapterName(ch);
                            return (
                              <span key={ch}>
                                {i > 0 && ', '}
                                <a href={`#${ch}`}>{c2 ? `${c2.num} · ${c2.short}` : ch}</a>
                              </span>
                            );
                          })}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
          {!filtered.length && <p className="muted ui">Aucune référence ne correspond à cette recherche.</p>}
        </div>

        <div className="credits">
          <h3 className="biblio__cat">Crédits des images</h3>
          <ul className="credits__list ui">
            {Object.values(IMAGES).map((img) => (
              <li key={img.src}>
                <em>{img.title}</em> — {img.author}
                {img.date ? `, ${img.date}` : ''}
                {img.place ? `, ${img.place}` : ''}. {img.license}
                {img.licenseUrl ? (
                  <>
                    {' '}
                    (
                    <a href={img.licenseUrl} target="_blank" rel="noopener noreferrer">
                      licence
                    </a>
                    )
                  </>
                ) : null}{' '}
                —{' '}
                <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Wikimedia Commons
                </a>
              </li>
            ))}
          </ul>
          <p className="credits__note ui">
            Sons d’ambiance générés en direct dans le navigateur (Web Audio). Extraits audio&nbsp;: épisodes diffusés par Radio
            France (France Culture, France Inter), lus depuis leurs fichiers officiels et liés à leur page d’origine.
          </p>
        </div>

        <footer className="colophon ui">
          <p className="colophon__title">Ressentir — un webdocumentaire sur l’hypersensibilité</p>
          <p>Conception éditoriale et textes&nbsp;: d’après les articles de l’équipe de rédaction.</p>
          <p>
            Ce webdocumentaire ne remplace pas un avis médical ou psychologique. Si une situation vous pèse, parlez-en à un
            professionnel de santé ou à une personne de confiance.
          </p>
        </footer>
      </div>
    </section>
  );
}

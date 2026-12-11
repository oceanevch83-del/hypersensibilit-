import { ChapterHead } from '../components/ChapterHead';
import { Reveal } from '../components/Reveal';
import { Cite } from '../components/Cite';
import { Figure } from '../components/Figure';
import { FeedSimulator } from '../components/FeedSimulator';
import { PodcastPlayer } from '../components/PodcastPlayer';
import { podcasts } from '../data/podcasts';
import './ordinary.css';

export function Ordinary() {
  return (
    <section id="ordinaire" className="chapter ordinary" data-mood="froid" aria-labelledby="ordinaire-title">
      <ChapterHead number="05" kicker="Quand la souffrance devient ordinaire" title={<span id="ordinaire-title">Une guerre, une recette, une vidéo drôle</span>}>
        Avec le numérique, il suffit de quelques secondes pour être confronté à la souffrance de quelqu’un. Puis on fait
        défiler.
      </ChapterHead>

      <div className="wrap">
        <FeedSimulator />
      </div>

      <div className="prose section-pad">
        <Reveal>
          <p className="lede">
            La souffrance se retrouve au milieu du reste, entre deux contenus. Elle apparaît, disparaît, puis revient quelques
            secondes plus tard sous une autre forme.
          </p>
        </Reveal>
        <Reveal>
          <p>
            Nous ne sommes pas nécessairement devenus cruels. Mais nous vivons dans un environnement où la violence et la
            détresse sont devenues extrêmement accessibles.
          </p>
        </Reveal>
      </div>

      <div className="wrap research">
        <p className="kicker research__kicker">Ce que dit la recherche</p>
        <div className="research__grid">
          <Reveal as="article" className="research__item">
            <span className="research__tag ui">Un signal</span>
            <h4 className="research__title">Moins de réaction face à la douleur d’autrui</h4>
            <p>
              Dans une étude en IRM fonctionnelle, Xiuyan Guo et ses collègues ont montré qu’une courte exposition à des
              contenus violents pouvait diminuer certaines réactions empathiques face à la douleur d’autrui&nbsp;: les
              participants évaluaient cette douleur comme moins forte, et des régions cérébrales associées à l’empathie pour la
              douleur s’activaient moins.
              <Cite id="guo-2013" />
            </p>
          </Reveal>
          <Reveal as="article" className="research__item" delay={150}>
            <span className="research__tag ui">Une nuance</span>
            <h4 className="research__title">« Voir de la violence rend insensible » ? Pas si simple.</h4>
            <p>
              D’autres recherches invitent à nuancer. Chez 209 étudiants, l’empathie augmentait entre une exposition faible et
              moyenne à la violence réelle, avant de diminuer aux niveaux les plus élevés&nbsp;; l’exposition à la violence
              télévisée, elle, était globalement peu liée à leur fonctionnement émotionnel. Le lien entre violence, empathie et
              désensibilisation dépend de nombreux facteurs.
              <Cite id="mrug-2015" />
            </p>
          </Reveal>
        </div>
        <Reveal className="research__fr">
          <p>
            <span className="research__tag ui">En France</span> Les chercheurs en communication Didier Courbet et Marie-Pierre
            Fourquet-Courbet ont proposé une synthèse des travaux sur les effets des images violentes&nbsp;: sur les
            comportements, sur le sentiment d’insécurité et la peur, et sur la diminution de l’empathie envers les victimes.
            <Cite id="courbet-2014" />
          </p>
        </Reveal>
        <p className="research__note ui">
          Note&nbsp;: la première version de notre article attribuait l’étude de 2013 à «&nbsp;Xiyuan Gao&nbsp;»&nbsp;; il s’agit de
          Xiuyan Guo et al., <em>Brain and Cognition</em>, 2013.
        </p>
      </div>

      <div className="ordinary__crowd">
        <Reveal className="ordinary__crowd-fig">
          <Figure image="karlJohan" />
        </Reveal>
        <div className="ordinary__crowd-text">
          <Reveal>
            <p className="pull">
              À force de voir la souffrance partout, peut-on finir par ne plus savoir comment <em>s’arrêter</em> devant elle&nbsp;?
            </p>
          </Reveal>
        </div>
      </div>

      <div className="prose section-pad">
        <Reveal>
          <p>
            C’est peut-être cela, la banalisation de la souffrance. Ce n’est pas forcément ne plus la trouver grave, mais s’y
            habituer&nbsp;: <strong>la voir sans vraiment regarder, l’entendre sans vraiment l’écouter.</strong>
          </p>
        </Reveal>
        <Reveal>
          <h3 className="h3 ordinary__trap">Le piège est double</h3>
        </Reveal>
        <Reveal>
          <p>
            Très sensibles à la souffrance des autres, les personnes hypersensibles ressentent souvent le besoin de s’informer
            et de ne pas détourner le regard. Mais elles s’exposent ainsi à des images qui les épuisent, jusqu’à ressentir de la
            fatigue, de l’irritabilité, des troubles du sommeil, un sentiment d’impuissance. Des recherches suggèrent
            d’ailleurs que l’exposition répétée à des images angoissantes peut elle-même provoquer du stress.
          </p>
        </Reveal>
        <Reveal>
          <p>
            Le problème n’est donc pas leur sensibilité, mais le fait d’être constamment exposé à des situations difficiles,
            sans pouvoir se reposer.
          </p>
        </Reveal>
      </div>

      <div className="wrap">
        <PodcastPlayer podcast={podcasts.doomscrolling} />
      </div>

      <div className="prose ordinary__bridge">
        <Reveal blur>
          <p className="lede">
            C’est précisément dans ce monde-là que l’hypersensibilité peut prendre une autre dimension.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

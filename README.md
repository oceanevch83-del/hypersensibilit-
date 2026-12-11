# Ressentir — un webdocumentaire sur l'hypersensibilité

> **Pourquoi ne sommes-nous pas tous hypersensibles dans un monde marqué par l'hyperviolence et la déshumanisation ?**
> *Ressentir plus fort pour ne pas s'endurcir.*

Webdocumentaire journalistique, immersif et interactif, construit à partir de deux articles :

- **« Trop ressentir pour vivre dans un monde qui ne ressent plus »** ;
- **« Et si l'hypersensibilité était une force dans un monde qui nous pousse à nous endurcir ? »**.

Les idées, les exemples, les nuances et les références de ces deux articles forment le récit. Ils sont réorganisés et parfois condensés, mais aucun argument n'a été inventé. Tout ce qui a été ajouté est signalé dans la page « Sources & méthode » du site par l'étiquette « Complément », par opposition à « Cité dans nos articles ». Ces ajouts sont les podcasts, les œuvres d'art et les précisions vérifiées dans les études originales.

## Les sept séquences

| # | Séquence | Ce qu'on y fait |
|---|----------|-----------------|
| 01 | **Ouverture** | « T'inquiètes, c'était juste une blague » : une même phrase, deux façons de la recevoir. On entre avec ou sans le son. |
| 02 | **Comprendre** | La définition d'Assenheim (2020), la SPS (Acevedo) et une carte cliquable des manifestations décrites dans les articles. |
| 03 | **Trop intense** | La sirène sous la fenêtre, en scène pilotée par le défilement. Le chœur des émotions : six orbes de lumière à réveiller, déplacer et mélanger, chacune avec sa note de piano ; des fils de lumière relient les émotions éveillées. Le laboratoire sensoriel : six stimuli et leurs ramifications de pensées. Ce n'est ni un test ni un diagnostic. |
| 04 | **S'endurcir** | La cour de récréation, puis les injonctions (« Sois fort », « Prends sur toi »…) en cartes à retourner. Gazalé, Berès (*La Tendresse*) et Dejours. Le choix, présenté comme dans un jeu à choix sur une case dessinée façon manga / dessin animé, en couleur et animée : dire ce que je ressens ou le garder pour moi (clic, ou touches A / D et flèches dès que le choix est à l'écran, y compris au retour sur le choix en fin de récit). Une seule réponse possible : l'autre chemin est verrouillé jusqu'à la fin. |
| 05 | **L'ordinaire** | Un fil d'actualité simulé qui mesure le temps passé devant chaque contenu (tous fictifs). Ce que dit la recherche (Guo 2013, Mrug 2015, Courbet 2014). |
| 06 | **La force** | Acevedo 2014 et 2018, Li 2023 (*JEP: General*). De vraies cartes 3D à retourner : Remarquer, Ressentir, Comprendre, Agir. Puis « Ce que la recherche suggère / ce qu'elle ne dit pas ». |
| 07 | **Sans se laisser submerger** | Dejours, *Souffrance en France* (1998) : se protéger n'est pas devenir indifférent. Retour sur votre choix : on revoit sa scène et on déverrouille l'autre chemin et ses conséquences. Puis la citation finale et la question de clôture. |

Le site comprend aussi :

- six épisodes de podcasts de Radio France, intégrés dans les séquences avec un lecteur (fichiers audio officiels) ;
- une bibliographie filtrable ;
- les crédits de toutes les images.

Tout le récit, ouverture comprise, garde une seule palette, profonde et émotionnelle (prune, corail, or). Les six couleurs des émotions flottent en lumières diffuses derrière le texte et s'écartent doucement sous la souris. Le curseur est suivi d'une petite lumière qui respire et passe d'une couleur d'émotion à l'autre, avec une traînée de poussières lumineuses ; chaque clic produit une onde. Avec le son, chaque clic sur un élément interactif a son petit son (dans la tonalité de la musique).

### Bande originale

Le webdocumentaire a sa propre bande originale, une composition originale générée en direct dans le navigateur par la Web Audio API (aucun fichier audio, aucune musique existante reprise). Un thème simple en ré majeur, sur huit mesures, est joué par un piano doux, des cordes chaudes, un célesta cristallin et des textures aériennes. Il évolue avec le récit, en cinq variations enchaînées par des fondus de quatre secondes :

| Séquences | Variation |
|---|---|
| Ouverture, définir | la découverte : piano délicat, notes de célesta, cordes à peine présentes |
| Trop intense | la surcharge : le thème en écho, des arpèges qui se superposent, sans agressivité |
| S'endurcir, l'ordinaire | l'endurcissement : si mineur, notes sèches et espacées, battement régulier, presque vide |
| La force | la chaleur revient : les cordes portent le thème, le piano monte dans l'aigu |
| Fin et sources | apaisée : le thème au piano seul, des cordes très douces |

La musique ne démarre qu'après un geste du lecteur (« Entrer avec le son » ou le bouton son de l'en-tête). Un curseur règle le volume, et ce réglage est mémorisé. La musique s'efface un instant sous chaque son interactif et se coupe pendant l'écoute d'un extrait de podcast. Comme elle est synthétisée en direct, elle n'a pas le grain d'un enregistrement d'orchestre : pour une version enregistrée, il faudrait une piste produite avec un outil de composition et intégrée comme fichier audio.

## Technologies

- [Vite](https://vitejs.dev/) 5, [React](https://react.dev/) 18 et TypeScript ;
- CSS natif, avec des variables d'« humeur » qui changent selon la séquence ;
- polices auto-hébergées via `@fontsource` : Fraunces, IBM Plex Sans et IBM Plex Mono ;
- ambiance sonore générée par la Web Audio API (bande originale générative et sons d'interaction), donc sans fichier audio ;
- images issues de Wikimedia Commons, converties en WebP et stockées dans `public/images/`.

Le site n'a aucun service tiers, aucun traceur et aucune clé d'API.

## Accessibilité

- Textes alternatifs sur toutes les images, avec les crédits en légende.
- Navigation complète au clavier : lien d'évitement, focus visible, menu des séquences avec piège de focus et touche Échap, flèches dans la carte des manifestations et dans le fil.
- Option « réduire les animations », mémorisée (elle coupe aussi les effets du curseur). La préférence système `prefers-reduced-motion` est aussi respectée.
- Son désactivé par défaut.
- Mise en page adaptée au mobile.

## Installation et lancement

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
```

```bash
npm run dev
```

Le site est alors servi sur http://localhost:5173.

## Build de production

```bash
npm run build
```

```bash
npm run preview
```

Le site statique est généré dans `dist/`. La configuration `base: './'` permet de le servir depuis n'importe quel sous-dossier.

## Déploiement

### GitHub Pages (configuré)

Le workflow `.github/workflows/deploy.yml` construit et publie le site à chaque push sur `main`. Il faut que **Settings → Pages → Build and deployment → Source** soit réglé sur **GitHub Actions**.

URL : https://oceanevch83-del.github.io/hypersensibilit-/

### Vercel (alternative)

Importer le dépôt sur vercel.com. Vercel détecte Vite automatiquement :

- commande de build : `npm run build` ;
- dossier de sortie : `dist`.

## Structure

```
src/
  sections/    les 7 séquences et la page Sources (un fichier .tsx et un .css chacune)
  components/  lecteur de podcast, laboratoire sensoriel, fil, cartes, en-tête…
  data/        sources.ts (bibliographie), podcasts.ts, interactions.ts, images.ts, chapters.ts
  lib/         moteur sonore, préférences
  hooks/       apparition au défilement, progression des scènes
public/images/ œuvres et photographies (crédits dans src/data/images.ts)
```

## Sources et avertissement

Toutes les références sont listées, avec leurs liens, dans la section « Sources & méthode » du site et dans `src/data/sources.ts`.

Ce webdocumentaire ne remplace pas un avis médical ou psychologique. Les interactions mettent en scène des situations décrites dans les articles. Elles ne mesurent rien et ne diagnostiquent rien.

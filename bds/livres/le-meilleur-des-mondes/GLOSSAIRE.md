# Le Meilleur des mondes · Glossaire et guide de modification

Ce document accompagne la BD sonore française adaptée du roman d’Aldous Huxley (1932). Il sert à retrouver une scène, comprendre comment elle est fabriquée et savoir quels fichiers modifier ensemble. Tous les chemins partent du dossier **`bds/livres/le-meilleur-des-mondes/`**, celui qui contient ce glossaire.

**Pour préparer une retouche**, noter l’édition, la page imprimée, la case dans l’ordre de lecture, le dessin, le découpage et la voix. Conserver la phrase entendue et, pour une modification graphique, une capture avant et après avec les mêmes réglages. Consigner dans ce document l’effet recherché, les fichiers modifiés et le contrôle effectué.

> **Directive permanente · Lecture guidée.** Dans les éditions adulte et enfant du *Meilleur des mondes*, conserver les trois aides indépendantes pour tous les dessins et découpages, y compris Soma néon. Les activer par défaut au premier lancement, puis respecter les préférences propres à chaque édition. Après toute retouche du dessin, du lettrage ou des voix, [vérifier le suivi de la case, de la bulle et du texte](#guide-audio).

**Exemple de demande précise**
> Dans *Le Cerf-volant rouge*, page 6, troisième case, agrandis la bulle « Oh ! Un lacet défait ! » uniquement dans le découpage 12. Garde le dessin 7, le texte et les trois voix de Bernard. Vérifie que le contour laisse voir le lacet et que la case reste cliquable.

## Trouver rapidement quoi modifier

| Je veux changer… | Ouvrir en premier | Contrôler aussi |
|---|---|---|
| Une case de Soma néon adulte, le regard ou la pointe d’une bulle | [Direction et placement](#soma-neon-adulte) | Numéro de page, rang de case, personnage qui parle, cadrage et découpage |
| Une phrase, une pensée ou le narrateur | `album.js` | `geometrie.js`, voix, durées et repères du karaoké |
| Le cadre turquoise, le contour doré ou le mot en cours | [Lecture guidée](#guide-audio) · `guide-audio.js` et `guide-audio.css` | `compose.js`, `liseuse.js`, `studio.js` et `reperes.js` de chaque édition |
| La taille ou les retours à la ligne d’une seule bulle | `soma-neon/dessin.js` pour Soma néon adulte, `geometrie.js` pour les autres dessins | Largeur du texte, place disponible, césures et zone de clic |
| La forme des bulles de pensée | `pensee()` pour Soma néon adulte, `ballon()` dans `compose.js` pour les autres dessins | La valeur `kind`, la lisibilité et le suivi de la bulle |
| La silhouette d’une case, la place du dessin | `compose.js` → `form()`, `shot()`, `render()` | Coordonnées de `PLANS`, cadrage et miroir |
| Un geste, une expression, un effet de vitesse | `compose.js` → `tile()` et `marks()` | `k`, `id` côté enfant, intensités `m`, `o` et `e` |
| La couverture, le texte d’introduction ou les portraits | `compose.js` → `front()`, `cast.js` | `album.js`, voix, images de couverture et aperçus |
| Une palette, un thème, un découpage proposé | `catalog.js` et `studio.js` | `PRESS.defaults`, visuels des thèmes et plans |
| Une voix, un bruit ou la vitesse | `studio.js`, `liseuse.js` | Pistes de la page, `d`, `sfx/` et extraits d’écoute |
| Les flèches, le zoom, le plein écran ou le pli de la feuille | `liseuse.js` et `style.css` | `index.html` et autres entrées HTML, écran étroit, clavier et tactile |
| L’affichage des réglages et leurs aperçus | `studio.js`, `studio.css` | Préférences locales, retour à la bonne réplique |
| Le passage Enfant ↔ Adulte | Bloc initial des pages HTML, `family.js`, `family.css` | Accès direct et réouverture après fermeture |
| Les questions d’analyse ou un jeu | `analyse.js`, `notes.js` ou `enfant/analyse.js` | Numéros de pages, révélations de fin et réponses enregistrées |
| La fiche du livre, les extraits ou le regard sur 2027 | `fiche.json`, `apercu.html`, `enfant/apercu.html` | Images, liens et références aux pages |
| Le PDF, la double page en image ou la lecture hors ligne | `export-pdf.js`, `liseuse.js`, `pack-famille/` | Ressources du site et contenu réel de chaque archive |

**Convention.** Pour l’enfant, chercher en premier le fichier homonyme sous `enfant/`. Les dossiers ont des différences explicites, notamment pour le PDF, les illustrations, les activités et l’audio.

[Les récits](#les-recits) · [Les personnages](#les-personnages) · [Les chapitres](#les-chapitres) · [Les planches](#les-planches) · [Les styles](#les-styles) · [Le son](#le-son) · [La lecture](#la-lecture) · [Les aides](#les-aides) · [Les fichiers](#les-fichiers) · [Les contrôles](#les-controles)

### Index des termes

| | Accès direct |
|---|---|
| A–C | [Analyse](#les-aides) · [Atlas](#les-planches) · [Bokanovsky](#les-recits) · [Bruitages](#le-son) · [Bulle](#les-planches) · [Cadre et case](#les-planches) · [Castes](#les-recits) · [Chapitre](#les-chapitres) · [Conditionnement](#les-recits) · [Cue](#les-planches) |
| D–L | [Découpage](#les-styles) · [Durée](#le-son) · [Édition](#les-recits) · [Expression](#les-styles) · [Gouttière](#les-planches) · [Hypnopédie](#les-recits) · [Jeux](#les-aides) · [Karaoké](#guide-audio) · [Lecture guidée](#guide-audio) · [Lettrage](#les-planches) · [LocalStorage](#memoire) |
| M–P | [Marque-page](#la-lecture) · [Mouvement](#les-styles) · [Non-attachement](#les-recits) · [Onomatopée](#les-planches) · [Pack famille](#les-fichiers) · [PDF](#sorties) · [Pensée](#les-planches) · [Personnage](#les-personnages) · [Piper](#le-son) · [Planche](#les-planches) · [Plein écran](#la-lecture) · [Podsnap](#les-recits) |
| R–Z | [Réplique à retrouver](#recherche) · [Reprise](#memoire) · [Séquence](#les-planches) · [Silence](#les-planches) · [Soma](#les-recits) · [Soma néon](#soma-neon-adulte) · [Sous-titres](#guide-audio) · [Style](#les-styles) · [Voix](#le-son) · [ZIP](#sorties) · [Zone de clic](#les-planches) |

<a id="les-recits"></a>
## 1. Deux récits à préserver

Le point de départ est un lecteur qui écoute le livre audio et perd parfois le fil. Le dessin doit aider à comprendre **qui parle, ce qui vient de se passer et pourquoi cela compte**. Une voix reconnaissable, une expression lisible et un détail qui revient peuvent expliquer davantage qu’un cartouche supplémentaire.

| Repère | Adulte | Enfant |
|---|---|---|
| Titre | *Le Meilleur des mondes* | *Le Cerf-volant rouge* |
| Public et intention | Immersion dans une dystopie adulte, puis analyse | Dès 7 ans, lecture accompagnée possible, choix et amitié |
| Étendue | 216 pages, 18 chapitres | 76 pages, 18 chapitres |
| Entrée explicite | `Adulte.html` | `enfant/index.html` |
| Réglage initial sans préférence | 13 · Soma néon, 13 · Le spectre | 7 · Ciel de craie, 7 · Les rebonds |
| Rôles et séquences | 26 rôles, 648 séquences | 11 rôles, 208 séquences |
| Voix en position 0 partout | Environ 45 min 46 s à 1× | Environ 11 min 02 s à 1× |
| Après la lecture | Analyse interactive, fin masquable | Six jeux de lecture |

### Intention adulte et lexique de l’univers

L’album est une **adaptation libre en français**. Les récitatifs, dialogues, pensées et titres de chapitres appartiennent à cette BD. Pour citer littéralement Huxley, vérifier le passage dans l’édition du roman concernée. Les procédés du Centre relèvent de la fiction.

| Terme ou scène | Pages adultes | Ce que le dessin et le récit doivent faire comprendre |
|---|---|---|
| Centre d’incubation et de conditionnement | 6–12 | Le lecteur entre avec des étudiants. Les mains, fiches, numéros, microscopes, flacons et postes de travail font voir l’organisation industrielle. Montrer les personnes qui observent, trient et enregistrent. |
| Podsnap, fécondation, Bokanovsky | 7–16 | Dans le récit, Podsnap concerne la disponibilité des ovules. La fécondation et la multiplication d’un même œuf sont deux événements distincts. La page 14 distingue le numéro de l’ovaire et celui de l’œuf. |
| Copies et castes | 13–20 | Alpha et Bêta suivent une filière individuelle. Pour Gamma, Delta et Epsilon, l’histoire présente des séries de 8 à 96 embryons issus d’un même œuf. La page 15 montre un lot de 72. Distinguer visuellement le lot, les individus et la limite annoncée. |
| Prédestination et décantation | 17–26 | L’État prévoit les emplois avant la naissance. Les plans successifs rendent visible le développement, puis le contrôle des fiches et la sortie des flacons appelée « décantation ». |
| Conditionnement et hypnopédie | 27–35 | Les associations apprises puis les phrases répétées pendant le sommeil finissent par passer pour des goûts personnels. Un motif entendu enfant doit pouvoir être reconnu dans la bouche d’un adulte. |
| Non-attachement | 41–46, 67–74, 152–161 | L’exclusivité paraît suspecte. Fanny rappelle la règle à Lenina. Bernard cherche l’intimité. John et Lenina donnent des sens différents au désir. Préserver les regards, rapprochements, baisers, hésitations, refus et conséquences entre adultes. |
| Soma | 46, 73–74, 176–180 | La pilule doit se voir. Faire lire l’émotion avant la prise, le geste puis le changement de regard ou de posture. Le même motif revient à l’échelle d’une foule, jusqu’à la dispersion policière. |
| Réserve, Malpaís, Shakespeare | 82–113 | John et Linda apportent une autre expérience de la famille et de l’exclusion. Shakespeare fournit à John une langue pour aimer, souffrir et juger le monde. |
| Stabilité, liberté et droit au malheur | 181–201, notamment 189 et 199 | Menier expose le coût de la stabilité. John revendique la possibilité de se tromper. Laisser au lecteur la place de répondre. |

L’édition adulte aborde aussi la violence et le suicide. Garder les extraits d’accueil lisibles sans dévoiler le dénouement et respecter le [seuil de révélation de l’analyse](#les-aides).

### Intention enfant

Le fil conducteur est un cerf-volant rouge qu’on peut réparer et reconnaître. L’aventure et la fin sont en partie inventées. Conserver des phrases courtes, des gestes observables et des choix qu’un jeune lecteur peut raconter. Éviter les scènes sexuelles, les détails de reproduction et la violence du récit adulte, y compris dans les miniatures et les extraits sonores.

- **Pages 6–8.** Une file avance, un lacet se défait et Bernard s’arrête. Le sourire reçu en échange rend visible une décision personnelle.
- **Pages 23–24, 28 et 36.** L’étoile en papier, les deux manières d’entendre la mer et le bol irrégulier donnent un sens concret à la différence.
- **Pages 55 et 60.** Jouer la mer et rester auprès de John permettent de parler d’imagination et d’écoute.
- **Pages 61–64.** La page 62 précise que le soma appartient à l’histoire. Bernard coupe le son pour écouter John.
- **Pages 73–76.** Le cerf-volant et la mer reviennent. La dernière question reste ouverte.

<a id="les-personnages"></a>
## 2. Personnages et distribution

Les quatre premières pages réunissent la couverture, la préface adulte ou « Avant de lire » côté enfant, puis **deux pages de portraits**. Conserver l’alternance gauche/droite et la hiérarchie visuelle. Les pages 3 et 4 comportent chacune trois portraits. Pour chacun, la narration présente le nom et le rôle, puis le personnage parle à la première personne.

| Page | Code vocal | Personnage | Ce qui le distingue | Image adulte / enfant |
|---|---|---|---|---|
| 3 | `B` | Bernard Marx | Psychologue en décalage, recherche du calme et besoin d’être reconnu | 3 / 3 |
| 3 | `L` | Lenina Crowne | Technicienne, partagée entre les habitudes collectives et ses propres désirs | 2 / 2 |
| 3 | `J` | John | Fils de Linda, lecteur de Shakespeare, partagé entre deux mondes | 31 / 33 |
| 4 | `N` | Linda | Mère de John, attachée au souvenir de Londres | 38 / 124 |
| 4 | `W` | Helmholtz Watson | Auteur de slogans qui cherche une parole capable de toucher quelqu’un | 39 / 39 |
| 4 | `M` | Mustapha Menier | Administrateur qui justifie la stabilité. Son nom anglais est Mustapha Mond | 35 / 35 |

**Pour modifier une présentation**, aligner `cast.js` (`PERSOS`, nom, fonction, biographie), les deux séquences correspondantes dans `album.js`, leurs enregistrements et les identifiants dans `front()`. Pour le second portrait d’une page, les indices des séquences sont 2 et 3. Vérifier également la fiche sous `people4` chez l’adulte.

**Autres codes.** `Z` désigne la narration, `D` le Directeur, `F` Fanny, `H` Henry Foster. `K` est John enfant dans le récit adulte. Ne pas déduire le locuteur de l’initiale du prénom ou du visage à l’écran. `BOOK.roles` donne la distribution de chaque édition. `R` correspond au reporter chez l’adulte et au photographe chez l’enfant.

<a id="les-chapitres"></a>
## 3. Carte des chapitres

Les numéros imprimés incluent les quatre pages d’ouverture. Les chapitres des deux récits portent les mêmes numéros, mais les intrigues divergent.

| Nº | Adulte | Pages | Enfant | Pages |
|---|---|---|---|---|
| 1 | L’État des corps | 5–26 | Le lacet jaune | 5–8 |
| 2 | Les roses | 27–35 | La couleur d’un métier | 9–12 |
| 3 | La chair et la loi | 36–49 | La voix de la nuit | 13–16 |
| 4 | Sur le toit | 50–58 | La fleur qui dépasse | 17–20 |
| 5 | Douze corps | 59–66 | Une étoile en papier | 21–24 |
| 6 | Le bruit de la mer | 67–81 | Le bruit de la mer | 25–28 |
| 7 | De l’autre côté | 82–96 | De l’autre côté | 29–32 |
| 8 | Le livre de John | 97–113 | Le bol de John | 33–36 |
| 9 | Derrière la vitre | 114–118 | Un bateau dans un livre | 37–40 |
| 10 | Le père | 119–125 | Le retour de Linda | 41–44 |
| 11 | Une célébrité | 126–140 | Tout le monde veut voir John | 45–48 |
| 12 | Une porte fermée | 141–151 | La porte bleue | 49–52 |
| 13 | Deux langues | 152–161 | Des vagues dans le salon | 53–56 |
| 14 | Le dernier mot | 162–171 | Une chaise près de Linda | 57–60 |
| 15 | Les mains vides | 172–180 | Le bouton des soucis | 61–64 |
| 16 | Le prix du calme | 181–192 | Le coffre aux histoires | 65–68 |
| 17 | Le choix | 193–201 | Le prix du calme | 69–72 |
| 18 | Le phare | 202–216 | Le cerf-volant rouge | 73–76 |

`BOOK.chapters` commence par trois entrées hors chapitre pour la couverture, l’introduction et les deux pages de portraits. Le premier chapitre correspond à `BOOK.chapters[3]`. Son début est `start`. Le chapitre en cours est le dernier dont `start` ne dépasse pas le numéro de page.

<a id="les-planches"></a>
## 4. De la phrase à la planche

Le navigateur peint les cases, les bulles et les lettres dans un **Canvas**. Changer la police du site en CSS ne change donc pas les lettres imprimées dans la bulle.

| Mot | Sens dans cette BD | Repère technique |
|---|---|---|
| Planche | Une page logique de 500 × 800 unités. Le rendu courant mesure 1 000 × 1 600 pixels | `PRESS.render(n, cfg, scale)` dans `compose.js` |
| Feuillet ou double page | Deux pages successives, avec le numéro impair à gauche. Page 6 visible avec la 5 | `base()`, `display()`, `drawPage()` dans `liseuse.js` |
| Séquence ou `cue` | Un temps de lecture. Parole, pensée, narration, effet ou silence | `BOOK.pages[n-1].cues[j]` |
| Case | Le cadre contenant le dessin. Sur une page ordinaire, une case par séquence, dans le même ordre | `PLANS[l-1][n-1][j]`, puis `form()` |
| Bulle ou phylactère | Enveloppe du texte parlé, munie d’une pointe dirigée vers la bouche du locuteur ou la source du son | `kind = "parole"` · `lettres()` pour Soma néon adulte, `ballon()` pour les autres dessins |
| Pensée | Monologue intérieur, nuage et petites bulles. La voix reste audible | `kind = "pensée"` avec accent |
| Cartouche ou récitatif | Texte de narration, généralement sur fond sombre avec filet coloré | `kind = "narration"` |
| Onomatopée | Mot dessiné comme un bruit, par exemple la sonnerie page 29 adulte | `kind = "effet"`. Le son associé dépend de `fx` |
| Silence | Case sans texte qui garde sa durée dans la piste | `kind = "silence"` |
| Gouttière | Espace entre les cases. Sert à séparer les actions et à ménager une pause | Écarts entre les rectangles de `PLANS` |
| Zone de clic | Bouton transparent superposé au dessin pour rejouer la séquence | `q.area` actualisé par `getArt()`, bouton `cue-n-j` |
| Atlas | Grande image contenant plusieurs portraits ou scènes à découper | `atlas()` charge la planche source, `sprite()` retrouve la vignette |
| Décor | Image associée à une case donnée quand le rendu adulte ne prend pas de vignette | `DECOR`, index par style, numéro de page et rang de case |

<a id="indices"></a>
### Comment lire les indices

Dans le livre et les adresses, la page `n`, le dessin `s` et le découpage `l` commencent à **1**. Dans les tableaux JavaScript, la première séquence `j` et la première voix `v` valent **0**. Le numéro de page de `SON` reste celui imprimé sur la planche.

| Objet | Formule | Page 6, troisième case, découpage 12, première voix |
|---|---|---|
| Texte et intention | `BOOK.pages[n-1].cues[j]` | `BOOK.pages[5].cues[2]` |
| Cadre de la case | `PLANS[l-1][n-1][j]` | `PLANS[11][5][2]` |
| Illustration et repères de Soma néon adulte | `pages[n][j]` dans `soma-neon/cases.js` | `pages[6][2]` |
| Durée du son en secondes | `q.d[v]` | `BOOK.pages[5].cues[2].d[0]` |
| Extrait audio après chargement | `SON[n][j][v]` | `SON[6][2][0]` |
| Bouton invisible dans le livre | `cue-n-j` | `#cue-6-2` |
| Temps des mots | `REPERES[n-1][j][v]` dans le fichier `reperes.js` de l’édition | `REPERES[5][2][0]` |

### Les champs d’une séquence

- `t` contient le texte lu et utilisé pour les sous-titres. `r` indique le rôle vocal. `kind` détermine le traitement graphique.
- `k` est un code de mise en scène. Il peut préciser une expression, un geste ou un motif, comme `.dose`. `b` intervient dans certains choix d’ambiance adultes. Côté enfant, `id` choisit le visuel de départ. Le personnage qui parle peut être hors champ.
- `fx` contient un nom de bruit ou une chaîne vide. `d` contient une durée en secondes pour chaque variante de voix, dans l’ordre des fichiers audio.
- `at` est le début de la séquence sur sa page. `dur` est la durée de la page et `offset` son début dans le livre. `calculate()` les recalcule à partir des voix choisies. Des valeurs inscrites dans l’album adulte peuvent donc différer de la lecture effective.

### Les champs d’un plan

`x` et `y` placent le coin supérieur gauche à partir du bord de la page. `w` et `h` donnent la largeur et la hauteur de la case. `mx` règle le centre horizontal du texte. `bw` et `bh` règlent la largeur et la hauteur de la bulle. `sz` règle le corps des lettres, `font` la police et `lines` les lignes déjà coupées. La position verticale dépend aussi de `ballon()`, du rang et du type de texte.

**Texte et découpage.** [Soma néon adulte](#soma-neon-adulte) reprend le cadre du plan et compose les lignes directement à partir de `q.t`. Les autres dessins utilisent les lignes enregistrées dans `lines`. Un recadrage peut se limiter à un seul plan. Pour changer la phrase, suivre la [procédure de retouche](#retoucher-une-replique).

**Pages spéciales.** `front()` compose les pages 1 à 4 des deux éditions et le titre illustré de la page 5 adulte. Ces pages ont des plans vides (`null`) et des zones propres. La page 5 enfant est déjà découpée en cases. Une partie du texte est écrite directement dans `compose.js`, notamment les titres et la devise adulte. Les pages ordinaires ont de 2 à 6 cases adultes et de 2 à 3 cases enfant dans les fichiers examinés.

<a id="recherche"></a>
### Retrouver une réplique quand on ignore sa page

Ouvrir la BD dans le navigateur, choisir l’édition voulue, puis utiliser la console des outils de développement. Remplacer `lacet défait` par quelques mots entendus. Cette recherche en lecture seule affiche le numéro de page, le rang à partir de 1, le type, le rôle et la phrase. Elle fonctionne aussi quand `album.js` est enregistré sur une seule ligne.

```js
{
  const extrait = "lacet défait"
  const mots = t => t.toLocaleLowerCase("fr").replace(/\s+/g, " ").trim()
  console.table(BOOK.pages.flatMap((page, p) =>
    page.cues.flatMap((q, j) => mots(q.t).includes(mots(extrait))
      ? [{ page: p + 1, rang: j + 1, type: q.kind,
           voix: BOOK.roles[q.r] || "—", texte: q.t }]
      : [])
  ))
}
```

Pour une phrase entendue comme « le droit d’être malheureux », chercher d’abord `malheureux` afin de ne pas dépendre du type d’apostrophe. Si le texte visible est absent des résultats, chercher aussi dans `cast.js`, `front()` et les écrans de `studio.js`.

### Exemple suivi · le lacet de Bernard

Dans `enfant/album.js`, la troisième séquence de la page 6 contient ces valeurs.

```json
{
  "t": "Oh ! Un lacet défait !",
  "r": "B",
  "kind": "parole",
  "fx": "",
  "k": ".conveyor",
  "id": 103,
  "d": [2.82117, 2.978, 4.258]
}
```

Le lecteur entend Bernard et voit la chaussure. Dans `enfant/geometrie.js`, le plan 12 donne `mx = 287`, `bw = 250`, `bh = 49` et `sz = 24`. Pour agrandir seulement cette bulle, travailler à cet emplacement. Une largeur supplémentaire n’impose aucune nouvelle voix. Si la phrase change, les trois variantes de Bernard sont concernées.

À la même adresse dans l’album adulte, le Directeur (`D`) dit « Vous sentez cette chaleur ? Les ovules, ici, sont à la température du sang. » La case comporte quatre lignes pour ce découpage et deux pistes de 5,17217 s et 6,11267 s.

<a id="les-styles"></a>
## 5. Dessin, découpage et expressivité

Le navigateur combine 20 dessins et 20 découpages, soit **400 possibilités**. Chaque combinaison conserve le nombre de cases et l’ordre des dialogues.

| Nº | Dessin | Découpage conseillé | Repère visuel |
|---|---|---|---|
| 1 | Encre marine | Le travelling | Gouache bleu pétrole et visages chauds |
| 2 | Rouge de bois | La cassure | Gravure noire et vermillon |
| 3 | Lavis de brume | Les silences | Aquarelle translucide, grain du papier |
| 4 | Londres 32 | Les portiques | Art déco, jade, or et ivoire |
| 5 | Nuit d’encre | Le battement | Manga en noir et blanc, trames fines |
| 6 | Ambre et suie | Le clair-obscur | Peinture à l’huile et lumière ambrée |
| 7 | Ciel de craie | Les rebonds | Ligne claire et décors précis |
| 8 | Fusain bleu | Dans l’œil | Fusain, craie et bleu outremer |
| 9 | Papier rare | Le montage | Photomontage sur papier kraft |
| 10 | Ressac pop | L’onde de choc | Trames pop, corail et turquoise |
| 11 | Grand geste | La cavalcade | Aventure franco-belge, gestes amples au pinceau |
| 12 | Impact | L’éclat | Comics américains, encrage contrasté, éclats rouges |
| 13 | Soma néon (adulte) / Londres néon (enfant) | Le spectre | Trait réaliste hachuré, magenta, aubergine et reflets cyan chez l’adulte. Rose et violet chez l’enfant |
| 14 | Londres 2540 | Le réseau | Transposition futuriste, implants et écrans |
| 15 | Noir d’État | Le dossier | Londres historique, vert ardoise et rouge sur noir |
| 16 | Terres rouges | L’horizon | Réserve historique, cuivre et poussière |
| 17 | Jardin de verre | Les médaillons | Art nouveau et motifs végétaux |
| 18 | Dernière séance | La pellicule | Polar des années 1970, reflets ambrés |
| 19 | Mer d’indigo | Le paravent | Estampe japonaise et indigo |
| 20 | Prisme | Les facettes | Vitrail, rubis, or et cobalt |

### Ce que fait chaque réglage

| Commande | Donnée | Effet |
|---|---|---|
| Thèmes | `setTheme(s)` dans `studio.js` | Applique ensemble le dessin, le découpage du même numéro, les trois intensités et le choix de narration `Z` |
| Dessin | `cfg.s`, de 1 à 20 | Change les images et la palette en gardant le découpage |
| Découpage | `cfg.l`, de 1 à 20 | Change les cadres, leurs proportions et la distribution du texte en gardant le dessin |
| Gestes des personnages | `cfg.m`, de 0 à 3 | Sans traits, discrets, marqués ou très vifs |
| Mouvement des objets | `cfg.o`, de 0 à 3 | Même échelle, réglable séparément |
| Expressions | `cfg.e`, de 0 à 3 | Retenues, naturelles, expressives ou intenses |
| Voix et sons | `cfg.voices` et niveaux sonores | Choix par rôle, écoute d’essai, volumes et bruitages |
| Lecture | [Préférences de lecture](#memoire) | Affichage, enchaînement, transcription, vitesse et [suivi audio](#guide-audio) |

`catalog.js` expose `EDITIONS`. Chaque entrée a un nom, un nom de découpage, des textes de présentation `art` et `pace`, une palette `colors` et un préréglage `preset`. Les cinq couleurs sont utilisées dans l’ordre **encre, papier, accent, ocre, teinte froide**. Le préréglage `z` choisit la variante du narrateur. Au premier lancement, `PRESS.defaults` fixe les intensités à 2. Sélectionner à nouveau un thème peut les changer.

<a id="soma-neon-adulte"></a>
### Soma néon adulte · dessin 13

Ces règles valent pour les vingt découpages du dessin adulte 13. L’édition enfant garde sa propre direction graphique.

**Une illustration par case.** Les 628 cases du récit exigent autant de dessins distincts. Seules la couverture et les pages d’ouverture (1 à 5) sont exemptées. Un retour dans le même lieu ou une nouvelle réplique du même personnage demande une nouvelle mise en scène. Faire évoluer le geste, le regard, l’expression, la distance ou le point de vue pour raconter la suite de l’action. Un miroir, un zoom, une recoloration ou des traits ajoutés à un dessin déjà utilisé comptent comme une répétition. Une phrase peut revenir dans le récit.

**Continuité graphique.** Garder les traits du visage, les proportions et les costumes reconnaissables. Dessiner dans le même registre les personnages, les foules, les objets, les vues au microscope et les décors. Le trait noir fin, les hachures, le grain du papier et les ombres aubergine modèlent les volumes. Les carnations restent chaudes, avec une lumière magenta et des reflets cyan. Londres garde son architecture rétrofuturiste des années trente. La Réserve peut prendre des tons de terre en gardant cet encrage et ces lumières. Éviter les pictogrammes et les aplats de schéma au milieu d’une scène dessinée.

**Visages et parole.** Repérer les yeux, le contour de chaque visage et les lèvres de la personne qui prononce la réplique. Placer le texte dans un espace libre, quitte à déplacer la bulle, à recomposer les lignes ou à réserver de la place au bord de la case. Garder les yeux, le nez et la bouche entièrement visibles, y compris ceux des interlocuteurs. Vérifier aussi les cartouches, les effets et le contour de chaque bulle.

La pointe part du bord adapté et finit tout près du visage, à l’extérieur de son contour. Prolongée mentalement, sa dernière courbe rejoint les lèvres du bon personnage. Éviter une pointe qui s’arrête au col, vise le front ou traverse un autre visage. Après tout changement de cadrage, reporter les repères du dessin dans la case avant de tracer la pointe. Une voix hors champ se dirige vers son origine hors cadre. Une pensée, un récitatif ou un silence n’attribue aucune parole à un visage.

#### Retoucher une case de Soma néon sur le site

`compose.js` charge `soma-neon/dessin.js` uniquement pour le dessin adulte 13. Les aperçus, le livre, le JPEG et le PDF du site utilisent cette même composition. Les vignettes de présentation et de réglage restent dans `apercus/13-*.jpg`.

| Repère | Où intervenir |
|---|---|
| Dessin | `soma-neon/001.webp` à `216.webp`, une image par page. Les dessins sans texte y sont rangés verticalement. Les cinq premières pages contiennent dix illustrations pour `front()`. |
| Case | Dans `soma-neon/cases.js`, retrouver la case par ses [indices](#indices). Le rectangle `rect` donne la gauche, le haut, la largeur et la hauteur en pixels dans le WebP. |
| Repères | `point` donne deux coordonnées de cadrage en pourcentage du rectangle. Pour une parole, les deux premières coordonnées repèrent les lèvres, les deux suivantes le bout de la pointe. Un haut-parleur peut être la source du son. Les codes `g` et `d` indiquent une voix hors champ à gauche ou à droite. |
| Cadrage et texte | `disposer()` réserve la place du texte et `cadrer()` préserve le sujet. `espaceTexte` et `planLarge` protègent en particulier les scènes de groupe. Pour les pages 6 à 25 en découpage 13, `spectre` précise le cadrage, le lettrage et les courbes. `cesures` compte les groupes de mots par ligne, séparés par des espaces ordinaires. Les espaces insécables restent attachées à la ponctuation. |
| Tracé | `projeter()` reporte les repères après recadrage. `ancrer()` et `tracerQueue()` orientent la pointe. `lettres()` distingue répliques, pensées et narration. `accents()` module les effets autour du dessin propre à la case. |

Après remplacement d’une illustration, vérifier les rectangles suivants de la même page, puis ajuster `point` et, si elle existe, la composition `spectre`. Terminer par les [contrôles visuels](#recette).

<a id="autres-dessins"></a>
### Modifier les autres dessins avec précision

1. **Choisir la vignette.** `tile(n,j,q,cfg)` tient compte de la scène et de l’émotion. Chez l’adulte, certaines pages ont des choix spécifiques, en particulier 68 à 74. Inspecter ces exceptions avant de toucher à une règle appliquée à tout le livre.
2. **Trouver l’original.** `sprite(id,s)` renvoie un atlas, un indice et une grille. Chez l’adulte, les vignettes 1 à 16 proviennent d’une grille 4 × 4 par style. Les autres familles emploient notamment `a`, `m` ou `c` en tête de nom. Quand `tile()` renvoie 0, regarder `decor/<style>/<page>.js` et le rang de la case dans le décor.
3. **Vérifier l’édition enfant.** Les portraits utilisent `apercus/<style>-<id>.jpg` sur le site. Les scènes 101 à 116, 117 à 132 et 133 à 148 sont respectivement dans `art/ville.png`, `art/voyage.png` et `art/retour.png` sous `enfant/`. Chacune forme une grille de 16 scènes. Le pack emploie des fichiers JavaScript embarqués.
4. **Vérifier les réemplois.** Repérer toutes les scènes qui utilisent le même visuel. Pour modifier un seul passage, créer une vignette et la sélectionner uniquement à cet endroit.
5. **Cadrer et dessiner.** `shot()` gère le recadrage, le zoom et, selon la scène, le miroir. `form()` trace les bords. `marks()` ajoute traits, sueur, symboles et accents de mouvement. `ballon()` pose le texte après le dessin. Vérifier les mains, le regard et le sens des traits derrière le mouvement.
6. **Contrôler la ponctuation.** Une réplique courte finissant par `!` peut produire une bulle en éclat quand `e ≥ 2` et que le texte fait moins de 84 caractères. Le caractère `…` peut déclencher un contour en pointillé. Une pensée conserve son traitement en nuage.
7. **Comparer les cadrages.** Vérifier la continuité avec la case voisine aux intensités 0 et 3, dans des cadres rectangulaires, arrondis et inclinés.

Pour le lettrage, `BD` correspond à Comic Neue Bold, `Choc` à Bangers, `Intertitre` à Barlow Condensed, `Legende` à Barlow SemiBold, `Essai` à la police de titre et `Mono` à IBM Plex Mono. Si une police change, contrôler la largeur de toutes les lignes concernées et la position des mots surlignés. `nuit.svg` fournit le fond étoilé de l’interface.

<a id="le-son"></a>
## 6. Voix, bruitages et lecture guidée

### De la voix à la page

**Piper** est le moteur utilisé en amont pour préparer les voix françaises. Le lecteur joue des enregistrements déjà calculés. Il peut ainsi fonctionner hors connexion sans modèle vocal installé. Les modèles et une chaîne complète de synthèse ne sont pas fournis dans le dossier du livre. Une modification de `t` seule ne peut donc pas produire automatiquement un nouvel enregistrement.

Cinq timbres de base donnent plusieurs interprétations par modulation de hauteur, débit et acoustique. Les pensées ont une légère réverbération. `studio.js` associe les noms d’affichage aux variantes dans `voices` et fournit les exemples d’écoute via `previewSound()`.

| Rôle | Positions de voix dans l’ordre |
|---|---|
| Narration `Z` | 0 Claire, 1 Gilles, 2 Pierre, 3 Jessica |
| Bernard `B` | 0 Tom, 1 Pierre, 2 Gilles |
| John `J` | 0 Pierre, 1 Tom, 2 Gilles |
| Lenina `L` | 0 Jessica, 1 Claire |
| Linda `N` | 0 Jessica, 1 Claire |
| Helmholtz `W` | 0 Tom, 1 Pierre |
| Menier `M` | 0 Pierre, 1 Gilles |
| Autres rôles parlés | Deux variantes chacun. Vérifier le libellé et écouter l’extrait dans l’édition visée. |

Le nombre de variantes parlées atteint 1 880 côté adulte et 619 côté enfant. Ces 2 499 extraits correspondent aux différentes interprétations des phrases, avec des durées propres. L’album adulte compte 298 narrations, 265 paroles, 24 pensées, 43 silences et 18 effets. L’enfant compte 69 narrations, 129 paroles et 10 pensées.

1. `selection(q)` choisit le numéro de variante pour `q.r`. La position 0 est la première.
2. `calculate()` additionne les `q.d[v]` pour placer les débuts de réplique et les repères de chapitre.
3. `getSound(n)` charge `audio/<n>.js`. `SON[n]` contient une ligne par séquence, puis une chaîne MP3 encodée en base64 par variante. Le lecteur rassemble les extraits choisis dans une seule piste pour la page.
4. `follow()` suit le temps du lecteur audio. `sync()` retrouve la séquence, le personnage, les sous-titres, le bruitage et la position sur la barre de lecture.
5. `snapshot()` et `backToBook()` dans `studio.js` conservent la fraction de réplique déjà entendue. C’est important si la nouvelle interprétation dure plus longtemps.

**Bruitages.** Le registre `fxFiles` de `liseuse.js` utilise `sfx/paper.wav`, `glass.wav`, `bell.wav`, `lock.wav`, `wave.wav`, `heart.wav` et `boom.wav` dans le même dossier. Un `fx` peut accompagner une parole. Une onomatopée imprimée et un son déclenché sont deux choix indépendants. Pour ajouter un son, vérifier le fichier, le registre, son volume de base, son déclenchement et son inclusion dans les éditions à distribuer.

<a id="guide-audio"></a>
### Lecture guidée · options et vérification

Ouvrir **Settings → Lecture** chez l’adulte ou **Réglages → Lecture** chez l’enfant. Dans **Suivi de la lecture**, l’aperçu réagit à chaque interrupteur. Le karaoké reste visible sur la planche même si la transcription séparée est masquée.

| Interrupteur sous Lecture | Résultat visible | Clé locale sans préfixe |
|---|---|---|
| Éclairer la case entière | Un cadre turquoise entoure toute l’illustration, y compris dans une case muette. Les autres cases s’assombrissent. | `guide.case` |
| Éclairer la bulle en cours | Un contour doré suit la forme de la bulle, de la pensée ou du cartouche. | `guide.bulle` |
| Karaoké mot à mot | Le mot prononcé se détache sur fond jaune dans le dessin. Les mots déjà lus sont soulignés. | `guide.karaoke` |

La réinitialisation remet les trois aides de l’édition ouverte en service. Si le navigateur empêche l’enregistrement, les réglages restent utilisables pour la session. Voir la [mémoire locale](#memoire) pour les préfixes des clés.

**Conserver la correspondance avec le dessin.** Dans chaque édition, `compose.js` renvoie les contours et les lignes réellement dessinées dans `guide[j]`, à côté des zones de clic `areas`. Pour Soma néon, `soma-neon/dessin.js` fournit le tracé et le lettrage après cadrage. Conserver les transformations, la police, l’alignement et la largeur du texte. Les aides restent sur un calque transparent dans la liseuse et le zoom. Elles laissent les cases cliquables et ne figurent pas dans les exports fixes.

**Suivre la voix.** `studio.js` gère les interrupteurs. `liseuse.js` associe la réplique à la piste et transmet son avancement à `guideAudio`. Les fichiers communs `guide-audio.js` et `guide-audio.css` dessinent le suivi. `reperes.js` et `enfant/reperes.js` contiennent les minutages respectifs, dans l’ordre page, réplique, variante de voix. Conserver ces dépendances dans toutes les entrées HTML de lecture.

Les repères ont été calculés pour chaque voix à partir des pistes, avec reconnaissance vocale locale par Vosk et estimation entre les mots retrouvés. Ce sont des **centièmes de seconde relatifs au début de la réplique**. Le dernier nombre indique la fin. Pour le lacet, première voix de Bernard, `[24, 75, 93, 138, 181]` donne « lacet » entre 0,93 et 1,38 s. Refaire ces repères si l’on remplace le son ou si l’on change la découpe des mots. Vérifier les apostrophes, traits d’union et espaces insécables.

En cas de décalage après un clic, vérifier que le navigateur connaît les métadonnées de la nouvelle piste avant de fixer `currentTime`. Sur la même page, la liseuse réutilise la piste déjà prête. Un repère de mot exact ne compensera pas un son qui redémarre au début de la page.

<a id="la-lecture"></a>
## 7. Liseuse, famille et mémoire

### Navigation et feuille pliée

`present()` ouvre le lecteur, recalcule les durées et prépare la barre de lecture. `navigate()` orchestre le changement de page, le son et l’affichage. `flip()` anime le pli de la feuille. `display()` installe la page ou la double page. Les images et pistes proches sont mises en mémoire pour limiter les attentes. Après une modification de fichier, recharger le lecteur avant de juger le résultat.

| Action | Comportement à conserver |
|---|---|
| Espace ou bouton central | Lecture / pause. Un premier geste peut être nécessaire si le navigateur bloque le son automatique. |
| ← et → ou balayage horizontal | Déplacement d’une double page en mode livre, d’une page en mode simple ou dans le zoom |
| Clic sur une case | Rejouer la séquence correspondante à partir de `q.at` |
| F | Plein écran. Les contrôles se masquent pendant la lecture et reviennent avec un mouvement ou un toucher. |
| + et − | Vitesse de 0,6× à 2× par pas de 0,1. Cliquer sur la valeur revient à 1×. |
| M | Faire défiler les niveaux de traits des personnages |
| Sommaire, numéro de page, curseur | Aller au chapitre, à la page ou à un instant du livre |
| Marque-page | Conserver une page, sa position audio et sa configuration pour les retrouver ensemble |

En double page, l’audio passe de gauche à droite avant de tourner la feuille. Lorsque l’enchaînement automatique est désactivé, la lecture s’arrête à la fin de la double page ou de chaque page en affichage simple. Le mode de réduction des animations du système peut supprimer le pli.

### Changer de public

- `index.html` tient compte du dernier public mémorisé. `Adulte.html` demande explicitement l’édition adulte et `enfant/index.html` ouvre l’enfant. `Parents.html` est également une entrée adulte dans les fichiers examinés.
- Le choix initial est lu dans le bloc HTML de démarrage, avant les scripts différés. `family.js` gère ensuite le sélecteur, l’arrêt du son, la sauvegarde et le changement de page. `family.css` règle son apparence.
- La bascule du pack famille est **immédiate, sans calcul**. Le sélecteur n’est pas un verrou parental. Pour un appareil laissé à un enfant, préférer le téléchargement `enfant/Enfant.zip`. Une édition marquée `data-solo` masque le passage à l’autre récit.

<a id="memoire"></a>
### Mémoire locale

Le navigateur conserve les valeurs dans `localStorage` si ses autorisations le permettent. L’adulte utilise le préfixe `mondes4.` et l’enfant `mondes4.enfant.`. Le chiffre fait partie des clés déjà enregistrées. Le renommer ferait perdre l’accès aux préférences existantes sans migration.

| Clé ou suffixe | Valeur |
|---|---|
| `mondes4.public` | Choix partagé `adulte` ou `enfant`. Secours limité à l’onglet avec `mondes4.public.onglet` dans `sessionStorage` |
| `edition` | Dessin, découpage, trois intensités et choix des voix par rôle |
| `place4` | Reprise automatique, avec `n`, `t` en secondes sur la page, `finished` et `cue` |
| `favori4` | Signet volontaire, avec `n`, `t` et `cfg` |
| `single`, `auto`, `subtitles`, `speed` | Page simple, enchaînement, transcription et vitesse |
| `fx`, `fxLevel`, `voiceLevel` | Activation et niveau des sons, niveau des voix |
| `jeux` | Indices des bonnes réponses obtenues côté enfant |
| `guide.*` | Trois booléens pour les [aides à la lecture](#guide-audio) |

Les données d’un site, d’un serveur local et d’un fichier ouvert par double-clic peuvent être isolées. Les navigateurs traitent les adresses `file:` différemment. Tester une reprise depuis le même navigateur et la même entrée. Une adresse avec `page=` repart volontairement au début de cette page. Pour un diagnostic, inspecter d’abord `mondes4.place4` et `mondes4.enfant.place4` sans effacer le stockage du navigateur.

<a id="les-aides"></a>
## 8. Analyse, jeux et extraits

### Analyse de l’œuvre

Dans `analyse.js`, `showAnalysis()` construit l’écran et `analysisClick()` traite les choix. Les entrées renvoient à des scènes précises. Une modification de pagination doit aussi être reportée dans ces liens.

| Rubrique adulte | Données et liens |
|---|---|
| À retenir | `recap4`, six idées accompagnées de scènes |
| 18 chapitres | `scenes` dans l’ordre du livre, en relation avec `chapters[i+3]` |
| Lieux clés | `locations4`, Centre p. 6, vestiaire et toits p. 42, Manche p. 69, Réserve p. 82, cinéma p. 138, Park Lane p. 162, bureau de Menier p. 181, phare p. 204 |
| Personnages | `people4`, neuf fiches dont le Directeur, Fanny et Henry. Les liens entre fiches utilisent leur rang dans le tableau. |
| Philosophie | `ideas4`, bonheur et liberté, égalité et fabrication, désir et attachement, soma et pouvoir, conditionnement et vérité, art et titre, science et stabilité |

`unlocked(n)` limite les révélations à partir de la page 162. Le bloc du chapitre VI utilise quatre questions de `notes.js` et des renvois dans `analyse.js` vers 69, 71, 73 et 74. Rechercher aussi les remplacements des numéros « pages 3 et 4 » et « page 5 » issus d’un ancien extrait. Pour développer l’analyse, distinguer la scène, son interprétation et la source proposée au lecteur.

### Jeux de lecture

`enfant/analyse.js` organise `challenges` en listes de sept éléments. L’ordre est image, page, titre, question, trois choix, indice de la bonne réponse à partir de zéro, puis prolongement. Les questions suivent les pages 24, 36, 55, 60, 12 et 28. Modifier l’ordre des questions peut changer la signification des anciens badges. Si le nombre de jeux évolue, contrôler aussi le score et les bornes écrites directement dans `showAnalysis()`.

### Présentation de l’ouvrage

`fiche.json` contient les métadonnées et deux entrées `editions`. **1932** est l’année du roman. **2027** est l’horizon de lecture contemporaine retenu pour la fiche. `angles` associe une question actuelle à une page de la BD. `sources` documente les rapprochements. Par exemple, le silence au-dessus de la Manche, page 69, invite à réfléchir à la lecture automatique.

Les extraits adultes actuels sont les pages 6, 14, 34, 46, 69 et 70. Les extraits enfant sont les pages 6, 8, 11, 23, 27 et 42. `apercu.html?page=6` et `enfant/apercu.html?page=6` composent une page avec les choix par défaut de chaque édition. Les images `pack-famille/adulte.jpg` et `pack-famille/enfant.jpg` sont les couvertures de présentation. Les modifier séparément de la couverture dessinée dans le livre.

<a id="les-fichiers"></a>
## 9. Quel fichier fait foi pour quelle copie ?

### Site et lecture hors connexion

| Copie | D’où viennent les médias ? | Ce qui change lors d’une retouche |
|---|---|---|
| Site adulte | `soma-neon/` fournit directement les dessins du style 13. `medias.js` et `lire-medias.js` chargent les voix et les dessins des autres styles dans `pack-famille/blocs/`. | Le texte, les plans, les scripts et les dessins de Soma néon sont directs. Une modification des médias indexés demande aussi d’actualiser le pack et son index. |
| Site enfant | `enfant/audio/`, `enfant/art/`, `enfant/apercus/` et `enfant/sfx/` | Modifier les ressources de cette édition. Revoir séparément les copies téléchargeables. |
| Pack-famille décompressé | `art/`, `decor/`, `audio/`, `sfx/`, `embedded.js` et le sous-dossier `enfant/` | Ouvrir `index.html` après décompression complète. Une modification dans ce dossier ne change pas le site. |
| Enfant seul | `enfant/Enfant.zip` sur le site | Contrôler le contenu après extraction et l’absence de bascule vers le livre adulte. |

La page `pack-famille/index.html` est l’interface de téléchargement. `pack-famille/manifest.js` contient l’ordre, la taille et les empreintes des blocs. `pack.js` pilote le téléchargement, la reprise et la reconstruction. Le pack de référence examiné fait environ **687 Mo** et son manifeste comporte **905 entrées**. Ces valeurs évolueront si les contenus changent.

Sur le site adulte, un chemin comme `audio/6.js` est une **entrée logique** du pack. `window.MEDIAS` donne le bloc, le décalage et la longueur du contenu compressé. `window.lireMedia` charge le bloc, le décompresse et restitue les données. Un fichier ajouté manuellement à la racine du site ne remplace pas cette entrée. Le navigateur doit prendre en charge la décompression `deflate-raw`.

**Précaution importante.** Les scripts du lecteur en ligne et ceux du dossier décompressé ne chargent pas tous leurs médias de la même façon. Avant de recopier `compose.js` ou `liseuse.js` d’une copie à l’autre, vérifier `data-offline`, `data-child`, `data-adult`, `data-solo`, la présence de `embedded.js` et l’usage de `lireMedia`. Une copie brute peut faire disparaître les dessins ou le son. Pour les deux versions, garder les noms et la casse exacts.

### Modifier et essayer la copie du site sur Mac

Depuis le Terminal, pour servir **seulement le dossier de l’album** sur l’ordinateur local avec Python 3 disponible, utiliser ces deux commandes.

```sh
cd "$HOME/app/code_repos/bds/bds/livres/le-meilleur-des-mondes" &&
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir ensuite l’une de ces adresses. Arrêter le serveur avec Ctrl+C. Pour essayer les liens qui remontent à l’accueil général, servir la racine du site et ajouter `/bds/livres/le-meilleur-des-mondes/` avant le nom du fichier. Ouvrir directement les HTML du site par double-clic ne reproduit pas le chargement HTTP des blocs.

- [Adulte, Soma néon avec Le spectre, page 6](http://127.0.0.1:8000/Adulte.html?livre=1&style=13&rythme=13&page=6&traits=2&objets=2&emotion=2)
- [Adulte, planche 6, dessin 13 et découpage 12](http://127.0.0.1:8000/Adulte.html?livre=1&page=6&style=13&rythme=12&traits=2&objets=2&emotion=3)
- [Enfant, planche 6, dessin 7 et découpage 12](http://127.0.0.1:8000/enfant/index.html?livre=1&page=6&style=7&rythme=12&traits=2&objets=2&emotion=3)
- [Analyse du livre adulte](http://127.0.0.1:8000/Adulte.html?vue=analyse) · [Jeux de l’enfant](http://127.0.0.1:8000/enfant/index.html?vue=analyse)

`style` et `rythme` correspondent au dessin et au découpage. Dans une adresse sans `rythme`, un `style` fourni impose son numéro comme découpage. Ajouter `livre=1` évite qu’un ancien lien vers un extrait adulte ne redirige une page de 1 à 10 vers le chapitre VI. Les paramètres de dessin peuvent être mémorisés à l’ouverture. Faire les essais dans un profil de navigateur distinct si la lecture en cours doit rester intacte.

<a id="sorties"></a>
### PDF, image et archive

- **PDF du site.** `export-pdf.js` est commun aux deux éditions du livre. `enfant/` le charge par `../export-pdf.js`. Il recompose chaque page avec `PRESS.render()` et les choix `s, l, m, o, e`. Le résultat est une suite d’images fixes sans son ni interaction.
- **Double page en JPEG.** `saveSpread` dans `liseuse.js` assemble les deux pages à partir du numéro impair. Vérifier la marge centrale et les bords. Si le nombre de pages devient impair, contrôler le traitement de la dernière page seule.
- **Restaurer le ZIP existant.** Depuis le dossier du livre sur le site, avec Python 3.11 ou plus récent et les blocs disponibles, exécuter `python3 outils/restaurer.py "$HOME/Downloads/Pack-famille-restaure.zip"`. Le nom de destination doit être libre. Le script contrôle les empreintes et reconstitue exactement l’archive d’origine. Les retouches faites dans les fichiers du site ne sont pas incorporées par cette commande.
- **Réindexer un ZIP modifié.** Sur une copie de travail sauvegardée, `python3 outils/indexer_pack.py "/chemin/vers/Pack-famille.zip"` écrit les blocs, `pack-famille/manifest.js` et `medias.js`. Remplacer le chemin d’exemple. Dans le ZIP, `art/`, `decor/`, `audio/` et `enfant/` doivent être à la racine, sans dossier parent supplémentaire. Les entrées indexées utilisent la compression ZIP Deflate. L’outil travaille sur un ZIP déjà préparé. Il ne fabrique ni les voix ni les dessins.
- **Vérifier la diffusion.** Restaurer le nouveau ZIP sous un autre nom, le décompresser, comparer les ressources modifiées et tester les deux livres hors connexion. Garder ensemble l’index, le manifeste et les blocs correspondants. Contrôler séparément le téléchargement Enfant seul.

`credits.txt`, `enfant/credits.txt` et les répertoires `licences/` conservent les attributions relatives aux illustrations, aux enregistrements, aux modèles et aux polices. Les consulter avant de remplacer ou redistribuer un élément.

<a id="les-controles"></a>
## 10. Procédures de modification et contrôles

<a id="retoucher-une-replique"></a>
### A. Retoucher une réplique

1. Retrouver la réplique par ses [indices](#indices) ou [quelques mots](#recherche). Vérifier le rôle et le contexte sur la page voisine.
2. Corriger `q.t` et, pour une page ordinaire, les vingt jeux de `lines`. Respecter les accents et l’espace insécable avant la ponctuation. Revoir `bw`, `bh`, `sz` et `mx` si la nouvelle phrase est plus longue. Pour Soma néon adulte, vérifier aussi les césures de `spectre` quand elles sont présentes.
3. Si la prononciation ou le rythme change, refaire les enregistrements du rôle pour cette séquence, mettre à jour `d`, puis réécouter la fin de la réplique précédente et le début de la suivante. Actualiser les [repères du karaoké](#guide-audio) de chaque voix modifiée.
4. Si le texte apparaît également dans un portrait, un jeu, une note ou un extrait, le corriger à cet endroit. Vérifier la page sur le site et dans les copies que l’on veut distribuer.

### B. Modifier seulement l’illustration

Choisir la procédure adaptée au [dessin adulte Soma néon](#soma-neon-adulte) ou aux [autres dessins](#autres-dessins).

### C. Ajouter une page ou une case

C’est l’intervention qui entraîne le plus de dépendances. Pour une nouvelle case, aligner la séquence, les vingt plans de la page, l’ordre des sons et les éventuels décors indexés par rang. Pour une nouvelle séquence parlée, ajouter les repères de chaque voix dans `reperes.js`. Pour Soma néon, ajouter le dessin inédit et ses coordonnées dans les fichiers de la page. Pour une page entière, vérifier aussi les points suivants.

- Numéros de toutes les pages qui suivent, paires gauche/droite et ordre des chapitres.
- Noms de fichiers audio, indices `SON`, identifiants de décors, repères par mot et règles particulières de `tile()`.
- Renvois de l’analyse ou des jeux, seuil de fin masquée, extraits d’essai vocaux, couverture, fiche et aperçus.
- Totaux écrits dans les textes de présentation, aide, crédits et téléchargements. Tester la reprise d’une ancienne progression et d’un signet.

### D. Vérifier les textes, les découpages et les repères de voix

Le contrôle ci-dessous est en lecture seule. Lancer le bloc dans un Terminal situé dans le dossier du livre, avec Python 3, sur la copie du site ou sur le dossier famille décompressé. Il compare les lignes aux répliques, compte les cases et contrôle les durées. Sur le site, il vérifie aussi le nombre et l’ordre des repères de chaque voix. Les archives plus anciennes peuvent incorporer les repères directement dans la liseuse.

```sh
python3 - <<'PY'
from pathlib import Path
import json
import re

def donnees(fichier, symbole):
    texte = fichier.read_text(encoding="utf-8")
    contenu = texte.split("window." + symbole + "=", 1)[1].lstrip()
    return json.JSONDecoder().raw_decode(contenu)[0]

def normaliser(texte):
    return " ".join(texte.split())

for dossier, ouverture in [(Path("."), 5), (Path("enfant"), 4)]:
    livre = donnees(dossier / "album.js", "BOOK")
    plans = donnees(dossier / "geometrie.js", "PLANS")
    pages = livre["pages"]
    assert len(plans) == 20, (dossier, "découpages", len(plans))
    total = 0
    fichier = dossier / "reperes.js"
    reperes = None
    if fichier.exists():
        reperes = json.loads(fichier.read_text(encoding="utf-8").split("const REPERES =", 1)[1])
        assert len(reperes) == len(pages), dossier
    for numero, page in enumerate(pages, 1):
        if reperes is not None:
            assert len(reperes[numero - 1]) == len(page["cues"]), (dossier, numero)
        for rang, replique in enumerate(page["cues"], 1):
            durees = replique["d"]
            assert durees and all(d > 0 for d in durees), (dossier, numero, rang)
            if reperes is None:
                continue
            voix = reperes[numero - 1][rang - 1]
            assert len(voix) == len(durees), (dossier, numero, rang)
            mots = re.findall(r"[^\W_]+(?:['’\-][^\W_]+)*", replique["t"])
            for v, temps in enumerate(voix):
                cle = (dossier, numero, rang, v)
                if replique["kind"] in ("silence", "effet"):
                    assert not temps, cle
                    continue
                assert len(temps) == len(mots) + 1, cle
                assert 0 <= temps[0] and temps[-1] <= durees[v] * 100, cle
                assert all(a < b for a, b in zip(temps, temps[1:])), cle
    for decoupage, plan in enumerate(plans, 1):
        assert len(plan) == len(pages), (dossier, decoupage, "pagination")
        for numero, page in enumerate(pages, 1):
            if numero <= ouverture:
                continue
            cases = plan[numero - 1]
            repliques = page["cues"]
            assert len(cases) == len(repliques), (dossier, decoupage, numero)
            for rang, (case, replique) in enumerate(zip(cases, repliques), 1):
                dessine = " ".join(case.get("lines") or [])
                if normaliser(dessine) != normaliser(replique["t"]):
                    raise ValueError((dossier, decoupage, numero, rang, dessine, replique["t"]))
                total += 1
    etat = "repères vérifiés" if reperes is not None else "repères à vérifier séparément"
    print(dossier, len(pages), "pages,", total, "cases contrôlées,", etat)
PY
```

À pagination et découpage inchangés, le résultat attendu est **12 560 cases contrôlées** pour les 216 pages adultes et **3 800** pour les 76 pages enfant, tous les plans réunis. Un contrôle réussi ne détecte ni une lettre coupée à l’écran, ni une erreur de prononciation, ni une mauvaise illustration.

Pour **Soma néon adulte**, ce contrôle porte sur les plans communs. Vérifier séparément le résultat de `disposer()` pour chaque case. Les lignes doivent restituer `q.t` et rester à l’intérieur du contour dessiné par `form()`.

<a id="recette"></a>
### E. Recette de lecture

| Essai | Résultat à observer |
|---|---|
| Couverture, préface, portraits, début du chapitre I | Pages 1 à 5 dans les deux éditions, titres lisibles et bons portraits associés aux voix |
| Page 6, troisième case de chaque édition, découpage 12 | Cliquer sur la réplique. Vérifier le rôle et la lisibilité dans le cadre irrégulier. En pause, à la reprise, à vitesse accélérée et en zoom, le cadre suit le dessin, le contour suit la bulle et le mot reste calé sur la voix. |
| Soma néon, Le spectre, p. 6 case 3, p. 7 cases 2 et 3, p. 16 dernière case | Vérifier les [règles de placement](#soma-neon-adulte) en page simple, en double page et dans les scènes de groupe. Comparer les dessins entre chapitres pour repérer les réemplois. |
| Adulte p. 26, cinquième case puis suivante | Le silence garde sa durée. La voix revient au bon moment. Si le suivi est actif, seul le dessin est éclairé pendant le silence. |
| Pensées p. 43 adulte et p. 8 enfant | Nuage, voix intérieure et transcription concordent. |
| Adulte p. 69–74 | Silence, baiser, soma, intimité et dialogue du lendemain restent dans cet ordre. Les liens depuis l’analyse ouvrent les bonnes pages. |
| Changement de voix puis retour au livre | Reprendre à la même fraction de la réplique malgré la nouvelle durée. Essayer aussi le plein écran. |
| Lecture guidée des deux éditions | Essayer les huit combinaisons des trois interrupteurs, puis recharger. Les réglages de l’enfant restent indépendants de ceux de l’adulte. |
| Enfant → Adulte → Enfant | Changement direct, arrêt du son précédent et conservation des deux progressions |
| Dernières pages 216 et 76 | Fin correcte, aucune page fantôme, possibilité de recommencer |
| Sorties distribuées | Vérifier le PDF, une double page, le pack décompressé sans réseau et l’édition enfant seule selon les livrables modifiés. |

### F. Si quelque chose ne correspond plus

| Symptôme | Premier point à examiner |
|---|---|
| Le sous-titre est juste mais la bulle est ancienne | Pour Soma néon, recharger le rendu de `q.t` et vérifier les césures. Pour les autres dessins, contrôler `lines` dans le plan en cours puis les dix-neuf autres. |
| La bulle est juste mais l’ancienne voix continue | Variante `SON[n][j][v]`, copie du pack utilisée et piste mise en mémoire |
| Le mot en jaune se décale au fil de la page | Durées `d` des séquences précédentes, variante choisie, temps relatifs en centièmes |
| L’image est juste en aperçu mais change dans le lecteur | L’aperçu utilise les réglages initiaux. Comparer `s`, `l` et `e` de la session. |
| Une modification enfant change une autre scène | Examiner si le même portrait ou la même vignette d’atlas est réutilisé. |
| Le site adulte affiche « Média indisponible » | Vérifier HTTP, `medias.js`, le bloc demandé et la cohérence du manifeste. |
| La page 6 ouvre le chapitre VI | Ajouter `livre=1` au lien d’essai adulte avec `style`. |
| Le retour adulte échoue | Ouvrir `Adulte.html`, vérifier le dossier complet, `data-solo`, le choix mémorisé et les fichiers de démarrage. |

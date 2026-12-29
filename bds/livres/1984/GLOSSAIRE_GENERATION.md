# Glossaire de génération de la BD

Ce guide suit la fabrication d’une planche, du scénario aux contrôles de l’édition sonore. Les termes techniques correspondent au [moteur de collection](../../../.agents/skills/livre-en-bd/references/collection.md). Les règles de lecture guidée décrivent le résultat à obtenir lors de son intégration.

[Scénario](#scenario) · [Dessin](#dessin) · [Découpage](#decoupage) · [Lettrage](#lettrage) · [Son](#son) · [Lecture guidée](#suivi) · [Contrôles](#controles)

<a id="scenario"></a>
## 1. Du scénario à la case

| Terme | Décision à prendre avant de dessiner |
|---|---|
| Planche | Identifier la page, sa place dans la double page et ce que le lecteur doit découvrir en tournant la feuille. |
| Case | Choisir le point de vue, l’action, les personnes visibles et le geste qui fait avancer la scène. Réserver la place des textes. |
| Séquence ou `cue` | Définir une parole, une pensée, une narration, un effet ou un silence. Une case peut en contenir plusieurs, dans l’ordre de lecture. |
| Gouttière | Régler l’écart entre les cases pour séparer les actions ou laisser une pause. |
| Direction de jeu | Indiquer à qui le personnage s’adresse, son intention et l’émotion qu’il montre ou cherche à dissimuler. |

Pour retrouver une retouche, noter l’édition, la page imprimée, la case, la séquence, le dessin, le découpage et la voix. Conserver la phrase entendue et deux captures prises avec les mêmes réglages avant et après correction.

<a id="dessin"></a>
## 2. Dessin et continuité

**Une illustration par case narrative.** Quand le lieu ou le personnage revient, faire évoluer le geste, le regard, l’expression, la distance ou le point de vue. Un miroir, un zoom, une recoloration ou des traits ajoutés à un dessin existant comptent comme un réemploi. Signaler les éléments volontairement partagés dans `commun`.

**Continuité.** Conserver les traits du visage, les proportions, le costume, les accessoires et les directions de regard. Dessiner les foules, les objets et les décors avec le même soin que les personnages. D’une case à l’autre, suivre la position des mains, la trajectoire des objets et la source de lumière.

**Variantes.** Pour chaque case, préparer les interprétations de `dessins/{s}/<image>` ou indiquer leur chemin avec `dessins`. Vérifier les images côte à côte. Deux fichiers différents peuvent reproduire la même pose. Si une image provient d’un atlas, repérer ses autres usages avant de la remplacer et contrôler les découpes voisines.

| Réglage | Champ | Contrôle |
|---|---|---|
| Dessin | `cfg.s` | Changer le trait, les illustrations et la palette en gardant les cadres. |
| Découpage | `cfg.l` | Changer les cadres en gardant les illustrations et l’ordre des séquences. |
| Gestes | `traits` et `cfg.m` | Placer les traits derrière le membre en mouvement. |
| Objets | `objets` et `cfg.o` | Respecter le sens du déplacement indépendamment des gestes. |
| Expressions | `signes`, `expressions` et `cfg.e` | Vérifier le visage et la posture avec et sans signes dessinés. |

Comparer les intensités 0 et 3 de chaque réglage séparément. La collection permet de combiner 20 dessins et 20 découpages. Ces 400 combinaisons conservent les mêmes cases et la même chronologie sonore.

<a id="decoupage"></a>
## 3. Cadrage et ordre de lecture

Sur la grille de travail de 1 000 × 1 600, un rectangle contient `[gauche, haut, largeur, hauteur]`. L’origine est le coin supérieur gauche. Le `cadre` délimite la case. Le `centre` règle la position de l’image recadrée. La `zone` réserve l’emplacement du texte et la `pointe` désigne la cible de la bulle.

Une entrée de `decoupages` impose un rectangle par case pour la disposition choisie. En son absence, le découpage 1, une page `fixe`, une case unique ou une composition avec insert conservent les cadres du scénario. Pour les autres dispositions, contrôler les bandes calculées par le générateur. Si un visage ou un geste disparaît, préparer un découpage particulier pour la page.

La page `n`, le dessin `s` et le découpage `l` commencent à 1. Les indices de case `i`, de séquence `j` et de voix `v` commencent à 0.

| Élément produit | Où le retrouver |
|---|---|
| Page et cadre | `pg = BOOK.pages[n-1]`, puis `pg.plans[l-1][i]` |
| Case et séquences | `p = pg.panels[i]`, puis `pg.cues.slice(p.first, p.end)` |
| Texte, rôle et type | `q = pg.cues[j]`, puis `q.t`, `q.r` et `q.kind` |
| Zone de clic | `areas[j]` dans le rendu, sur une grille de 500 × 800 |
| Prise et durée | `SON[n][j][v]` et `q.d[v]` en secondes |

Si la première case contient deux répliques et la suivante un silence, les deux premiers boutons rejouent les répliques de la case 1. Le troisième couvre la case 2. Ses indices sont `i = 1` et `j = 2`.

<a id="lettrage"></a>
## 4. Lettrage et placement

1. **Réserver l’espace.** Repérer les yeux, le contour de chaque visage, les lèvres du locuteur et les gestes utiles. Laisser ces détails visibles chez les interlocuteurs aussi. Vérifier les contours des bulles, les cartouches et les effets.
2. **Cadrer avant de pointer.** Après chaque recadrage, reporter les repères dans la case. Le moteur positionne la pointe par rapport au cadre. Il ne repère pas automatiquement les lèvres.
3. **Attribuer la parole.** La pointe part du bord adapté et s’arrête juste à l’extérieur du visage. Son prolongement rejoint les lèvres du bon personnage ou la source du son. Éviter le col, le front et les visages traversés. Pour une voix hors champ, viser le bord d’où vient la voix.
4. **Distinguer les registres.** Une pensée utilise un nuage et de petites bulles. Un cartouche situe ou raconte. Une onomatopée représente un bruit. Un silence laisse le dessin seul pendant la durée prévue.
5. **Mesurer le texte.** Le Canvas recompose les lignes à partir de `q.t` avec la police chargée. Garder les accents et les espaces insécables avant les signes doubles. Si le texte déborde encore à 24 px, déplacer ou élargir la zone, revoir le découpage ou retravailler la réplique.
6. **Vérifier la sortie.** Relire la ponctuation, les césures et l’ordre des bulles sur téléphone, en double page et dans le zoom. Après un changement de police, contrôler de nouveau les lignes, les zones de clic et la position des mots surlignés.

<a id="son"></a>
## 5. Voix, effets et silences

Préparer les variantes vocales par rôle et par séquence. Écouter chaque prise avec sa direction de jeu et sa pause. Conserver une durée positive pour les silences. Une onomatopée imprimée et un effet sonore se règlent séparément. Pour un effet, contrôler le fichier, le déclenchement, le niveau et sa présence dans l’archive.

Après tout changement de voix, recalculer la durée des séquences, leur départ sur la page et la position des pages dans le livre. Reprendre à la même fraction de la réplique. Pour une prise de deux secondes remplacée par une prise de trois secondes, une écoute interrompue à mi-parcours reprend à 1,5 seconde.

<a id="suivi"></a>
## 6. Lecture guidée à intégrer

Prévoir trois aides indépendantes pour chaque dessin et chaque découpage. Les activer au premier lancement, puis respecter les préférences de l’édition. La réinitialisation réactive les trois. Si le stockage est bloqué, les réglages restent utilisables pendant la session.

| Aide | Effet attendu | Clé de préférence |
|---|---|---|
| Case | Cadre turquoise autour de l’illustration, y compris pendant un silence. Les autres cases s’assombrissent. | `guide.case` |
| Bulle | Contour doré autour de la parole, de la pensée ou du cartouche en cours. | `guide.bulle` |
| Karaoké | Mot prononcé sur fond jaune, mots déjà lus soulignés. Le suivi sur la planche reste disponible quand la transcription est masquée. | `guide.karaoke` |

**Dessin.** Conserver pour chaque séquence le contour final, les transformations, les lignes, la police et l’alignement après cadrage. Les rectangles de clic seuls ne suffisent pas à tracer les bulles. Superposer les aides sur un calque transparent dans la liseuse et le zoom. Laisser les clics traverser ce calque et l’exclure des exports fixes.

**Minutage.** Calculer les repères pour chaque prise à partir de son propre son. Le format `REPERES[n-1][j][v]` utilise des centièmes de seconde depuis le début de la séquence. La dernière valeur marque la fin du dernier mot. Pour deux mots, `[12, 48, 96]` situe le second entre 0,48 et 0,96 seconde. Contrôler à l’oreille les limites estimées entre deux mots reconnus.

Vérifier les apostrophes, les traits d’union et les espaces insécables. Refaire les repères si le son ou la segmentation change. Lors d’un saut, attendre les métadonnées de la nouvelle piste avant de fixer `currentTime`. Un retour au début de la page après un clic peut provenir du chargement audio.

<a id="controles"></a>
## 7. Contrôles de fabrication

| Modification | À vérifier avant livraison |
|---|---|
| Réplique | Comparer le texte du scénario, les mots peints et la transcription. Refaire les prises concernées, les durées et les repères. Réécouter les raccords avec les séquences voisines. |
| Illustration seule | Comparer les mêmes réglages avant et après. Conserver les textes, les prises et leur ordre. Recalculer les repères visuels après recadrage. |
| Case ou page ajoutée | Vérifier un cadre par case pour chacun des vingt plans. Les intervalles `[first, end[` doivent couvrir toutes les séquences une seule fois. Revoir les chapitres, la parité, les renvois, les extraits et la reprise. |
| Voix et repères | Vérifier une durée positive par prise. Pour un texte parlé, compter une borne de plus que de mots, dans l’ordre strictement croissant, entre 0 et `q.d[v] × 100`. Laisser les repères vides pour un silence ou un effet sans parole. |
| Suivi | Essayer les huit combinaisons des trois aides, puis la pause, la reprise, le changement de voix, la vitesse accélérée et le zoom. Pendant un silence, seule la case peut rester éclairée. |
| Sorties | Comparer la liseuse, l’aperçu, le PDF et l’image de la double page à réglages identiques. Vérifier la dernière page isolée. Tester l’archive décompressée sans réseau et contrôler les crédits et licences. |

Pour produire une édition, suivre la [préparation des épreuves](../../../.agents/skills/livre-en-bd/references/fabrication.md), puis les [vérifications de la collection](../../../.agents/skills/livre-en-bd/references/verification.md).

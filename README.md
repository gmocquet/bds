# BDS · Bandes dessinées sonores

[Ouvrir la bibliothèque](https://gmocquet.github.io/bds/) · [Utiliser le skill Livre en BD](.agents/skills/livre-en-bd/SKILL.md)

Cherche un album par titre, auteur ou thème. Clique sur la couverture pour feuilleter des planches sans déplacer ta progression. Le titre ouvre le sommaire et les réglages. **Lire** lance la liseuse sonore. **En 2027** relie les scènes à des questions de société et présente des lectures du roman.

## Organisation du dépôt

Le dossier `bds/` regroupe deux collections.

- `livres/<œuvre>/` contient une adaptation, sa fiche et ses éditions. Les versions adulte et jeunesse du roman de Huxley restent ensemble.
- `sports/<discipline>/<cours>/` accueillera les cours de sport. Le dossier `sports/snowboard/` est réservé au snowboard.

Le catalogue des livres parcourt uniquement `bds/livres/`. Un dossier de sport vide ne crée aucune entrée dans la bibliothèque.

## Les albums

- [Le Meilleur des mondes](bds/livres/le-meilleur-des-mondes/Adulte.html), d’après Aldous Huxley (1932). Une adaptation pour adultes en 216 pages qui aborde l’intimité, la violence et le suicide.
- [Le Cerf-volant rouge](bds/livres/le-meilleur-des-mondes/enfant/), une réécriture en 76 pages dès 7 ans. Le cerf-volant et la fin sont propres à cette adaptation.

[Télécharger le pack famille](https://gmocquet.github.io/bds/bds/livres/le-meilleur-des-mondes/pack-famille/) · [Télécharger uniquement l’édition enfant](https://gmocquet.github.io/bds/bds/livres/le-meilleur-des-mondes/enfant/Enfant.zip) · [Mettre à jour un pack](https://gmocquet.github.io/bds/bds/livres/le-meilleur-des-mondes/mise-a-jour/)

Décompresse entièrement le ZIP puis ouvre `index.html`. Sur un appareil confié à un enfant, utilise le ZIP enfant seul. Le pack famille permet de changer librement d’édition.

## Liseuse

Les voix françaises ont été préparées avec Piper. Les préférences et la progression sont enregistrées par le navigateur lorsqu’il le permet. Les PDF sont générés sur l’appareil.

| Commande | Fonction |
| --- | --- |
| Espace | Lecture ou pause |
| ← et → | Reculer ou avancer dans le livre |
| F | Plein écran |
| + et − | Vitesse de la narration |
| Clic sur une case | Réécouter une réplique ou une pensée |

## Trois skills pour créer une BD

Dans Codex, choisir le point d’entrée adapté au projet.

- [`$bd`](.agents/skills/bd/SKILL.md) réalise les planches, les bulles, le studio graphique, les voix Piper, la liseuse et les exports à partir d’un scénario.
- [`$livre-en-bd`](.agents/skills/livre-en-bd/SKILL.md) prépare l’adaptation, ses repères littéraires et sa fiche de bibliothèque.
- [`$cours-de-sport-en-bd`](.agents/skills/cours-de-sport-en-bd/SKILL.md) structure les attentes de chaque niveau, les gestes observables et les corrections. Le modèle snowboard demande l’âge avant de proposer les intitulés du parcours enfants ou adultes. Aucun cours n’est publié.

Les deux spécialités utilisent [le même scénario](.agents/skills/bd/assets/scenario.json), [le même atelier](.agents/skills/bd/references/fabrication.md) et [la même liseuse configurable](.agents/skills/bd/references/collection.md). Pour une installation ailleurs, copier le moteur `bd` et la spécialité souhaitée côte à côte dans `.agents/skills/`. Les albums de référence restent utiles pour comparer le rythme des adaptations.

## Ajouter une œuvre

Consulter [les repères tirés des albums produits](.agents/skills/livre-en-bd/references/albums-produits.md) et [les contrôles de lecture](.agents/skills/bd/references/verification.md).

Exemple de demande

> $livre-en-bd Adapte le roman de mon EPUB en BD sonore, prépare sa fiche et montre-moi le nouvel accueil avant publication.

Chaque œuvre est regroupée dans `bds/livres/<slug>/` avec une fiche et toutes ses éditions. Le [contrat des fiches](.agents/skills/livre-en-bd/references/catalogue.md) détaille les champs et les chemins.

```sh
outil=.agents/skills/livre-en-bd/scripts/catalogue.py
python3 "$outil" init "Un nouveau livre"
# Compléter la fiche et ajouter les fichiers avant la génération
python3 "$outil" build
python3 "$outil" check
```

Pour une copie existante du projet, lance `python3 -m http.server 3000` à la racine puis ouvre [localhost:3000](http://localhost:3000/). GitHub Pages publie la racine de `main` avec `.nojekyll`. Avant d’ajouter les médias d’un nouvel album, vérifie le poids du site publié au regard des [limites de GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/github-pages-limits).

## Médias et licences

Depuis `bds/livres/le-meilleur-des-mondes/`, `python3 outils/restaurer.py` reconstitue le pack et vérifie les empreintes des blocs (Python 3.11+). `python3 outils/indexer_pack.py chemin/vers/Pack-famille.zip` indexe une nouvelle archive. La liseuse adulte charge à la demande les illustrations et les voix depuis les fragments de `pack-famille/blocs`. L’édition enfant dispose de ses propres médias.

[Crédits de l’édition adulte](bds/livres/le-meilleur-des-mondes/credits.txt) · [Crédits de l’édition enfant](bds/livres/le-meilleur-des-mondes/enfant/credits.txt) · [Licences](bds/livres/le-meilleur-des-mondes/licences/)

# Liseuse configurable

La [fabrication de collection](collection.md) crée un album autonome. [moteur.py](../scripts/moteur.py) copie les fichiers de [la liseuse](../assets/collection/index.html), les licences et les préférences, puis remplit le titre, le public, la rubrique et les crédits. Aucun autre album n’est requis.

## Du découpage à la lecture

1. `album.js` fournit `BOOK.roles`, `BOOK.chapters` et `BOOK.pages`. Une page contient les répliques `cues`. `t` porte le texte, `r` le rôle, `kind` la nature de la bulle et `d` les durées des distributions. `BOOK.analyse` alimente les rubriques interactives et `BOOK.extrait` la première comparaison graphique.
2. `catalog.js` est le profil graphique interne. `compose.js` charge les illustrations locales et compose les cases et les bulles. Tester `await PRESS.page(n, PRESS.defaults, 1.4)`. Contrôler que chaque zone de `areas` est associée à sa réplique et reste dans l’image `src`. Un aperçu doit composer la page sans changer le marque-page.
3. Charger `liseuse.js`, `interface.js` et `studio.js` dans l’ordre du modèle HTML. Vérifier les préférences, les commandes, les sélecteurs de voix et la rubrique interactive. Le retour vers la bibliothèque est prévu pour la lecture en ligne.
4. `famille.py` travaille sur les deux éditions autonomes pour ajouter les changements de public. Garder les sorties autonomes disponibles séparément.

Pour maintenir les éditions historiques, vérifier les chemins des fragments du pack famille utilisés par `medias.js` et `lire-medias.js` dans le livre adulte. La jeunesse possède ses propres médias. Garder les enregistrements, les clés de progression et les téléchargements de chaque édition séparés. Le catalogue général `catalogue.js` vit à la racine du dépôt.

## Recette minimale

- Comparer le total des pages, les débuts de chapitre et les fiches du catalogue. Parcourir tous les numéros de page, toutes les voix et les pistes d’effets pour détecter les fichiers absents.
- Vérifier les premières et dernières pages, une scène avec une pensée et une scène parlée à plusieurs voix. Tester les vitesses extrêmes, pause et reprise, passage de chapitre, changement de dessin et export.
- Ouvrir un extrait depuis une nouvelle session puis depuis une lecture déjà entamée. Vérifier qu’aucun des deux cas ne déplace le marque-page.
- Tester les deux sens du changement de public, y compris si le stockage est bloqué. Sur la version enfant seule, chercher toute référence aux ressources adultes et retirer les liens qui permettent de quitter le pack.

## Passer du scénario de l’atelier à la collection

Utiliser le numéro de planche comme indice à partir de 1. Dans chaque page, parcourir les cases puis les bulles dans l’ordre indiqué. Associer `role` à `r`, `texte` à `t` et `type` à `kind`. Reporter le premier numéro de page de chaque chapitre. Associer les dessins et les attitudes à de nouveaux identifiants. Les zones du scénario utilisent une grille 1000 × 1600. Pour un découpage modifiable, faire recalculer les zones par le compositeur en fonction des cases.

Pour chaque variante vocale, générer une piste par réplique, déterminer sa durée après encodage, puis construire `SON[n][i][v]` et `cues[i].d[v]` avec le même ordre. Utiliser un tableau de longueur 1 pour un silence. La lecture concatène les prises sélectionnées. Un MP3 qui mixe déjà une page entière ne peut pas remplacer les variantes. Garder les effets séparés pour autoriser leur désactivation. Au changement de voix, invalider le cache audio et recalculer les temps. Vérifier la diction à chaque changement de rôle.

Le script [epreuves.cjs](../scripts/epreuves.cjs) attend le module d’aperçu de chaque édition et applique les réglages de [profil.json](../assets/profil.json). Les codes de style sont indépendants des codes de planche. Pour la reprise des réglages, consulter [verification.md](verification.md).

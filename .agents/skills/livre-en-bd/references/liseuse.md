# Repères pour intégrer un autre livre

Consulter l’édition de référence dans `bds/livres/le-meilleur-des-mondes/`. Pour produire un album avec le moteur du dépôt, commencer par [collection.md](collection.md). Les détails qui suivent servent à contrôler la compatibilité des données et à maintenir le moteur. Travailler dans le nouveau dossier, sans modifier les données du livre de départ.

## Du découpage à la lecture

1. Dans `album.js`, `BOOK.roles` associe les codes aux personnages, `BOOK.chapters` donne les pages de début et `BOOK.pages` suit l’ordre physique des pages. Une page contient les répliques `cues`. Relever les champs utilisés par la liseuse de l’édition choisie. `t` porte le texte, `r` le rôle, `kind` la nature de la bulle, `at` le départ en secondes, `d` les durées des distributions, `fx` l’effet, `k` et `b` les indications visuelles. Régénérer les repères depuis les nouveaux enregistrements.
2. Examiner `cast.js` pour les distributions, `catalog.js` pour les styles et `geometrie.js` pour les cases. `catalog.js` est interne à la BD. Le catalogue général `catalogue.js` vit à la racine du dépôt. Remplacer les références aux personnages, noms de fichiers, codes de scène et numéros de page codés dans `compose.js`. Séparer à terme les données de mise en scène du moteur partagé.
3. Pour chaque page, tester `await PRESS.page(n, PRESS.defaults, 1.4)`. Le résultat fournit `src` et les zones `areas`. Contrôler que chaque bulle est associée à sa réplique, dans la page et dans l’ordre prévu. Pour les extraits, appeler le compositeur seul, sans le lecteur, ses écritures ni la lecture automatique.
4. Vérifier `liseuse.js`, `studio.js`, `family.js` et le script initial du HTML ensemble. Une ouverture explicite de la bonne édition prime sur l’ancienne préférence. Garder l’option en ligne pour revenir à la bibliothèque sans créer de lien cassé dans le pack autonome. Adapter `analyse.js`, les crédits, l’export PDF, les liens d’aide, les noms de ZIP et les clés de stockage.
5. Le livre adulte de référence lit des fichiers dans les fragments du pack famille via `medias.js` et `lire-medias.js`. L’édition enfant possède ses propres médias. Vérifier les chemins du manifeste quand le dossier change. Pour un autre livre, générer ses propres ressources et index. Ne jamais réutiliser les anciens enregistrements en changeant seulement les textes.

## Recette minimale

- Comparer le total des pages, les débuts de chapitre et les fiches du catalogue. Parcourir tous les numéros de page, toutes les voix et les pistes d’effets pour détecter les fichiers absents.
- Vérifier les premières et dernières pages, une scène avec une pensée et une scène parlée à plusieurs voix. Tester les vitesses extrêmes, pause et reprise, passage de chapitre, changement de dessin et export.
- Ouvrir un extrait depuis une nouvelle session puis depuis une lecture déjà entamée. Vérifier qu’aucun des deux cas ne déplace le marque-page.
- Tester les deux sens du changement de public, y compris si le stockage est bloqué. Sur la version enfant seule, chercher toute référence aux ressources adultes et retirer les liens qui permettent de quitter le pack.

## Passer du scénario de l’atelier à la collection

Utiliser le numéro de planche comme indice à partir de 1. Dans chaque page, parcourir les cases puis les bulles dans l’ordre indiqué. Mapper `role` sur `r`, `texte` sur `t` et `type` sur `kind`. Reporter le premier numéro de page de chaque chapitre. Associer les dessins et les attitudes à de nouveaux identifiants. Les zones de l’atelier utilisent une grille 1000 × 1600 et le moteur de référence travaille sur 500 × 800. Pour une planche fixe, diviser les coordonnées par deux. Pour un découpage modifiable, faire recalculer les zones par le compositeur en fonction des cases.

Pour chaque variante vocale, générer une piste par réplique, déterminer sa durée après encodage, puis construire `SON[n][i][v]` et `cues[i].d[v]` avec le même ordre. Utiliser un tableau de longueur 1 pour un silence. La lecture concatène les prises sélectionnées. Un MP3 qui mixe déjà une page entière ne peut pas remplacer les variantes. Garder les effets séparés pour autoriser leur désactivation. Au changement de voix, invalider le cache audio et recalculer les temps. Vérifier la diction à chaque changement de rôle.

Le script [epreuves.cjs](../scripts/epreuves.cjs) attend le module d’aperçu de chaque édition et applique les réglages de [profil.json](../assets/profil.json). Les codes de style sont indépendants des codes de planche. Pour la reprise des réglages, consulter [verification.md](verification.md).

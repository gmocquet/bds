# Contrat du catalogue

Le skill est installé pour ce dépôt dans `.agents/skills/livre-en-bd/`. Ouvrir le dépôt dans Codex, puis appeler `$livre-en-bd` en indiquant le livre, le public, la source et le résultat souhaité. En cas d’installation manuelle ailleurs, copier le dossier entier au même emplacement dans le dépôt cible. Les commandes déterminent la racine à partir de ce chemin.

Le générateur lit `bds/livres/*/fiche.json` dans l’ordre des dossiers et conserve l’ordre des éditions de chaque fiche. `init` crée une ébauche vide sans écraser un dossier existant. `build` valide toutes les fiches avant d’écrire `catalogue.js`. `check` vérifie la même chose et compare le résultat au fichier versionné sans le modifier. Il refuse un dossier incomplet. Garder les travaux inachevés sur une branche de travail. S’il n’y a pas encore de dossier `bds/livres/`, commencer par `init`. Pour une première migration, déplacer le livre existant et fournir sa fiche avant de remplacer l’accueil. Le script ne modifie ni la liseuse ni la page d’accueil.

## Une œuvre

- `slug` correspond au nom du dossier, en minuscules ASCII avec chiffres et tirets.
- `titre`, `auteur` et `annee` désignent l’œuvre d’origine et la date de première publication. `horizon` indique l’année choisie pour la réflexion contemporaine.
- `editions` contient une ou plusieurs entrées. Conserver un identifiant distinct par adaptation, même lorsque les fichiers sont regroupés.

Pour préparer le glossaire et le résumé avant la première édition, compléter les métadonnées de l’œuvre et indiquer `"brouillon": true` avec `"editions": []`. Le catalogue vérifie les métadonnées et laisse le livre hors de l’accueil. Retirer `brouillon` au moment de renseigner la première édition. Ce statut ne rend aucun fichier privé.

## Une édition

- `id`, `titre`, `public`, `pages`, `audio` et `couleur` indiquent l’identifiant, le titre de la BD, l’âge, le nombre réel de planches, la langue de narration et une teinte de fond au format #RRGGBB.
- `couverture` est une image verticale. `scene` est un détail de planche sans texte utilisable en bandeau. `accueil` ouvre les réglages et le sommaire de l’édition. `lecture` accepte `?livre=1&page=N` et `?lecture=1` pour reprendre. `progression` est une clé localStorage unique donnant un objet `{n, t, finished}` pour la page, le temps et la fin. Préserver les anciennes clés lors d’un déplacement.
- `apercu` accepte `?page=N` et affiche la planche seule sans son et sans écriture de progression. `extraits` contient les numéros à feuilleter, à partir de 1. Choisir des pages lisibles et représentatives qui préservent les révélations.
- `telechargement` est facultatif. Il pointe vers le livre complet ou vers la page des éditions complètes disponibles. Tous les chemins désignent des fichiers existants relatifs au dossier du livre, sans requête ni fragment.
- Écrire un `resume` qui donne envie de lire. Ajouter des `themes` pour la recherche et une `question` contemporaine. Chaque entrée de `angles` contient `titre`, `texte` et `page`. Lier cette page à un dilemme actuel précis. Dans `sources`, documenter chaque emprunt avec une `reference` complète et un `lien` HTTPS si disponible. Distinguer une source sur l’œuvre originale d’une source sur sa réinterprétation.

Le contrôle valide la structure et les chemins. Il faut encore contrôler la justesse des références, la lisibilité et la restitution audio dans un navigateur. Servir le fichier généré avant le code de l’accueil. Construire les URL à partir de `bds/livres/` et du slug. Afficher les textes de la fiche avec `textContent`.

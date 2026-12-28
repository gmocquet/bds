# Vérifications de l’atelier

## Profils réutilisables

[profil.json](../assets/profil.json) décrit les vingt associations graphiques et les choix initiaux de la collection, sans prétendre connaître les réglages du navigateur de l’utilisateur. Les valeurs `s` et `l` sélectionnent le dessin et la mise en page de 1 à 20. Les niveaux `m`, `o` et `e` règlent de 0 à 3 le geste, le mouvement des objets et l’expression. Les préférences d’un album priment sur les réglages communs. Les changements de style ne doivent jamais réécrire ses textes, son historique ou son audio.

La liseuse embarque [preferences.js](../assets/preferences.js). Sur une même origine, `bds.sport.profil.1.adulte` et `bds.sport.profil.1.jeunesse` isolent les réglages des deux publics sportifs. Les pages, favoris et choix de voix restent propres au cours grâce à la clé `sport.<discipline>.<slug>.<edition>.place`. Changer de style doit conserver ces données. Si le navigateur bloque le stockage, la lecture doit fonctionner dans l’onglet. Les origines file:// et HTTPS peuvent rester séparées.

## Épreuves des éditions configurables

Ces commandes visent le moteur de collection avec `PRESS`, `BOOK`, `SON` et `apercu.html`. Pour la sortie fixe de l’atelier, utiliser les séries JPEG de la commande `planches`. Servir uniquement le dossier public du cours préparé selon [le guide de collection](collection.md).

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$HOME/Atelier-BD/sport/projet/collection-01/album"
```

Depuis un autre terminal à la racine, avec Node.js récent, npm et Chrome installés, choisir de nouveaux dossiers de sortie. Adapter `CHROME` au poste. Sur Linux, la valeur par défaut est `/usr/bin/google-chrome`.

```sh
S="$PWD/.agents/skills/cours-de-sport-en-bd"
T="$HOME/Atelier-BD/sport"
npm install --prefix "$T/qa" --no-audit --no-fund --ignore-scripts playwright-core@1.66.1
export NODE_PATH="$T/qa/node_modules"
# Sur macOS
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
url=http://127.0.0.1:8765/
# Pour un cours jeunesse ajouter ,jeunesse à la fin de la liste des options
node "$S/scripts/epreuves.cjs" "$url" "$T/epreuves-01" 1 audio,integrale,decoder
```

Le quatrième argument est une liste sans espace. `integrale` compose toutes les planches du profil par défaut. `audio` compare les variantes et les durées déclarées et contrôle la présence des données. `decoder` ajoute le décodage de chaque fichier sonore. `jeunesse` choisit le profil enfant. Le nombre 1 lance la comparaison sur les dix premières pages ou sur le cours complet s’il est plus court. La galerie générée est consultable hors ligne par son `index.html`. Le paramètre d’environnement `PROFIL_BD` peut désigner une copie privée du profil. Garder les vingt identifiants alignés sur ceux du moteur.

Le contrôle compare les zones et le nombre de répliques. Il ne garantit ni la qualité du dessin ni la justesse du jeu vocal. Examiner les vingt séries sur deux tailles d’écran. Au minimum, vérifier ensuite une séquence par chapitre, les dernières pages, les silences, les transitions, les planches sans dialogue et les bilans. Tester quelques combinaisons croisées en plus des vingt associations recommandées.

## Recette de l’édition autonome

Dans l’environnement Python préparé selon le [guide de fabrication](fabrication.md), prévoir également les variables Node ci-dessus. L’exemple de test utilise des formes de contrôle. Il ne sert pas de référence artistique.

```sh
export MODELES_TEST="$HOME/Atelier-BD/voix"
export SORTIE_TEST="$HOME/Atelier-BD/sport/essai-zip-01"
# Sous macOS, indiquer un fichier TTF existant
export POLICE_TEST="/System/Library/Fonts/Supplemental/Arial.ttf"
python "$S/tests/niveaux.py"
node "$S/tests/preferences.cjs"
python "$S/tests/recette.py"
node "$S/tests/lecture.cjs"
```

Le test de synthèse a besoin du modèle `fr_FR-siwis-medium` et de FFmpeg. Les autres contrôles Python fonctionnent sans modèle. Relancer avec un chemin de sortie neuf. Tester aussi le sommaire, les niveaux, la gestion du plein écran sur les appareils visés, le son effectivement entendu et l’ouverture du ZIP sur un second appareil.

## Budget et diffusion

```sh
python "$S/scripts/budget.py"
# Estimation avant d’ajouter un nouvel album
python "$S/scripts/budget.py" --ajout "$T/projet/tirage-01/album"
```

Le calcul porte sur les fichiers du répertoire, hors métadonnées Git et caches Python. Les mêmes octets placés sous deux chemins distincts comptent deux fois. Le plafond indicatif par défaut de 1 000 000 000 octets se règle avec `--plafond`. Vérifier les [limites de GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/github-pages-limits) et les restrictions de chaque hébergeur avant diffusion. Si la marge est trop faible, mesurer les médias réutilisables, conserver le lecteur léger et prévoir une distribution adaptée des packs. Ne pas déplacer des fichiers privés vers un service tiers sans autorisation.

Après l’accord demandé sur l’accueil, contrôler la branche publiée, la réussite de Pages, les chemins sous le préfixe du dépôt, la réponse HTTP, puis le chargement effectif d’une image et d’une voix pour chaque édition. Distinguer tests de développement, vérification en ligne et essai sur le Mac. Un test sous Linux ne valide pas Safari.

## Tester les cours configurables

Avec ce skill et les utilitaires techniques, les variables `S`, `MODELES_TEST`, `NODE_PATH` et `CHROME` définies plus haut et le modèle d’essai, exécuter

```sh
export ESSAI_COLLECTION="$HOME/Atelier-BD/sport/controle-collection-01"
python "$S/tests/essai_collection.py"
python "$S/scripts/bilan_bd.py" "$ESSAI_COLLECTION/seul-adulte/album.js"
for f in "$ESSAI_COLLECTION"/seul-*/*.js; do node --check "$f"; done
node "$S/tests/collection.cjs"
```

Les tests génèrent deux cours fictifs de six planches et ouvrent leurs ZIP décompressés. Pour chaque public, ils vérifient les 400 croisements de styles et de découpages sur la cinquième planche, les quatre intensités des trois effets, les voix, le PDF et les renvois vers la correction. Ils contrôlent aussi les chemins de retour à la bibliothèque, une question à choix unique et la lecture jeunesse sur un écran mobile simulé sans stockage. Aucune de ces vérifications ne valide un niveau réel.

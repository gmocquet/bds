# Vérifications de l’atelier

## Profils réutilisables

[profil.json](../assets/profil.json) décrit les vingt associations graphiques et les choix initiaux de la collection, sans prétendre connaître les réglages du navigateur de l’utilisateur. Les valeurs `s` et `l` sélectionnent le dessin et la mise en page de 1 à 20. Les niveaux `m`, `o` et `e` règlent de 0 à 3 le geste, le mouvement des objets et l’expression. Les préférences d’un album priment sur les réglages communs. Les changements de style ne doivent jamais réécrire ses textes, son historique ou son audio.

Le générateur intègre déjà les préférences. Pour une intégration manuelle, copier [preferences.js](../assets/preferences.js) dans le répertoire public de son moteur. Charger le module avant les réglages. À l’initialisation, résoudre les valeurs avec `BDSPreferences.apply(publicId, defaults, preferencesDeCeLivre)`. Après une modification volontaire, appeler par exemple `BDSPreferences.remember("adulte", {s:13,l:7,m:2,o:1,e:3,fx:true,speed:1.1,narrateur:"fr_FR-siwis-medium"})`. Conserver les clés historiques du livre existant et utiliser le profil commun pour initialiser un nouveau livre.

Le module distingue `adulte` et `jeunesse`. Il transmet les réglages compatibles sur la même origine, sans partager pages, favoris ou codes de personnages. Associer le narrateur par identifiant de modèle s’il existe. La sélection des autres voix reste liée aux rôles de chaque œuvre. Si le navigateur bloque le stockage, la lecture doit fonctionner dans l’onglet. Les origines file:// et HTTPS peuvent rester séparées.

## Épreuves des éditions configurables

Les URL d’exemple visent les deux livres publiés. Pour un nouveau titre, adapter les chemins et le numéro de première page. Ces commandes visent la liseuse de collection avec `PRESS`, `BOOK`, `SON` et `apercu.html`. Pour la sortie fixe de l’atelier, utiliser les séries JPEG de la commande `planches`. Ouvrir un terminal à la racine du dépôt.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Depuis un autre terminal à la racine, avec Node.js récent, npm et Chrome installés, choisir de nouveaux dossiers de sortie. Adapter `CHROME` au poste. Sur Linux, la valeur par défaut est `/usr/bin/google-chrome`.

```sh
S="$PWD/.agents/skills/livre-en-bd"
T="$HOME/Atelier-BD"
npm install --prefix "$T/qa" --no-audit --no-fund --ignore-scripts playwright-core@1.66.1
export NODE_PATH="$T/qa/node_modules"
# Sur macOS
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
url=http://127.0.0.1:8765/bds/livres/le-meilleur-des-mondes/
node "$S/scripts/epreuves.cjs" "$url" "$T/adulte-01" 6 audio,integrale,decoder
node "$S/scripts/epreuves.cjs" "${url}enfant/" "$T/jeunesse-01" 6 audio,integrale,decoder,jeunesse
```

Le quatrième argument est une liste sans espace. `integrale` compose toutes les planches du profil par défaut. `audio` compare les variantes et les durées déclarées et contrôle la présence des données. `decoder` ajoute le décodage de chaque fichier sonore. `jeunesse` choisit le profil enfant. Le nombre 6 fixe la première des dix pages de comparaison. La galerie générée est consultable hors ligne par son `index.html`. Le paramètre d’environnement `PROFIL_BD` peut désigner une copie privée du profil. Garder les vingt identifiants alignés sur ceux du moteur.

Le contrôle compare les zones et le nombre de répliques. Il ne garantit ni la qualité du dessin ni la justesse du jeu vocal. Examiner les vingt séries sur deux tailles d’écran. Au minimum, vérifier ensuite une séquence par chapitre, les dernières pages, les silences, les transitions, les planches sans dialogue et les révélations. Tester quelques combinaisons croisées en plus des vingt associations recommandées.

## Recette de l’édition autonome

Dans l’environnement Python préparé selon le [guide de fabrication](fabrication.md), prévoir également les variables Node ci-dessus. L’exemple de test utilise des formes de contrôle. Il ne sert pas de référence artistique.

```sh
export MODELES_TEST="$HOME/Atelier-BD/voix"
export SORTIE_TEST="$HOME/Atelier-BD/essai-zip-01"
# Sous macOS, indiquer un fichier TTF existant
export POLICE_TEST="/System/Library/Fonts/Supplemental/Arial.ttf"
python -S "$S/tests/source_livre.py"
node "$S/tests/preferences.cjs"
python "$S/tests/recette.py"
node "$S/tests/lecture.cjs"
```

Le test de synthèse a besoin du modèle `fr_FR-siwis-medium` et de FFmpeg. Les autres contrôles Python fonctionnent sans modèle. Relancer avec un chemin de sortie neuf. Tester aussi le sommaire, l’analyse, la gestion du plein écran sur les appareils visés, le son effectivement entendu et l’ouverture du ZIP sur un second appareil.

## Budget et diffusion

```sh
# Lorsque les fiches du catalogue existent
python "$S/scripts/catalogue.py" check
python "$S/scripts/budget.py"
# Estimation avant d’ajouter un nouvel album
python "$S/scripts/budget.py" --ajout "$T/mon-livre/adulte/tirage-01/album"
```

Le calcul porte sur les fichiers du répertoire, hors métadonnées Git et caches Python. Les mêmes octets placés sous deux chemins distincts comptent deux fois. Le plafond indicatif par défaut de 1 000 000 000 octets se règle avec `--plafond`. Vérifier les [limites de GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/github-pages-limits) et les restrictions de chaque hébergeur avant diffusion. Si la marge est trop faible, mesurer les médias réutilisables, conserver le lecteur léger et prévoir une distribution adaptée des packs. Ne pas déplacer des fichiers privés vers un service tiers sans autorisation.

Après l’accord demandé sur l’accueil, contrôler la branche publiée, la réussite de Pages, les chemins sous le préfixe du dépôt, la réponse HTTP, puis le chargement effectif d’une image et d’une voix pour chaque édition. Distinguer tests de développement, vérification en ligne et essai sur le Mac. Un test sous Linux ne valide pas Safari.

## Tester la collection et la bascule famille

Sans avoir besoin d’albums publiés, avec les variables `S`, `MODELES_TEST`, `NODE_PATH` et `CHROME` définies plus haut et le modèle d’essai, exécuter

```sh
export ESSAI_COLLECTION="$HOME/Atelier-BD/controle-collection-01"
python "$S/tests/essai_collection.py"
python "$S/scripts/bilan.py" "$ESSAI_COLLECTION/seul-adulte/album.js"
for f in "$ESSAI_COLLECTION"/seul-*/*.js; do node --check "$f"; done
node "$S/tests/collection.cjs"
```

Le test compile deux livres d’essai de quatre pages à partir de dessins de contrôle, décompresse leurs ZIP et prépare le pack famille. Il parcourt, pour chaque édition, les 400 croisements de styles et de découpages sur la deuxième planche. Il vérifie les quatre intensités de chacun des trois réglages, les voix, le PDF, les jeux, les raccourcis et les bascules répétées avec stockage interdit. Il vérifie aussi le retour au catalogue à deux profondeurs sur un site simulé et son absence en lecture locale. Le contrôle associé aux deux albums publiés est distinct. Il recompose toutes leurs pages au réglage de référence et produit vingt séries de dix extraits par édition.

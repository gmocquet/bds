# bd-le-meilleur-des-mondes
Le Meilleur des mondes — Adaptation interactive en BD du roman d’Aldous Huxley. Éditions adulte et enfant, narration en français, 20 styles graphiques et analyse de l’œuvre.

[**Lire la BD en ligne**](https://gmocquet.github.io/bd-le-meilleur-des-mondes/) · [Édition enfant](https://gmocquet.github.io/bd-le-meilleur-des-mondes/enfant/) · [Télécharger le pack famille](https://gmocquet.github.io/bd-le-meilleur-des-mondes/pack-famille/)

## Les deux éditions

La liseuse propose deux récits avec leurs propres voix, illustrations et marque-pages.

- **Le Meilleur des mondes** comprend 216 pages, une préface, des portraits, 18 chapitres et une analyse interactive. Cette adaptation libre aborde la sexualité, la violence et le suicide.
- **Le Cerf-volant rouge** est une adaptation de 76 pages pour les enfants à partir de 7 ans. Pour un appareil confié à un enfant, privilégier [le pack enfant seul](https://gmocquet.github.io/bd-le-meilleur-des-mondes/enfant/Enfant.zip). Le pack famille permet de passer librement d’un livre à l’autre.

Dans **Settings**, choisis ton dessin, ta mise en page, les traits de mouvement, les expressions, les voix et les bruitages. Les préférences et la progression sont enregistrées dans le navigateur lorsqu’il le permet.

| Commande | Fonction |
| --- | --- |
| Espace | Lecture ou pause |
| ← et → | Reculer ou avancer dans le livre |
| F | Plein écran |
| + et − | Vitesse de la narration |
| Clic sur une case | Réécouter une réplique ou une pensée |

Les voix françaises ont été préparées avec Piper. Le lecteur ne demande aucune clé d’API. Les PDF sont générés sur l’appareil avec les réglages choisis.

## Lire hors connexion

Décompresse entièrement le pack famille et ouvre `index.html`. Les boutons **Adulte** et **Enfant** changent immédiatement de livre. Pour ouvrir directement l’édition adulte, utilise `Adulte.html`.

[Mettre à jour un pack déjà téléchargé](https://gmocquet.github.io/bd-le-meilleur-des-mondes/mise-a-jour/) dans Chrome ou Edge sur ordinateur. Après sélection du dossier, l’outil sauvegarde les fichiers à remplacer et vérifie leur contenu après la mise à jour. Les livres, les médias et les préférences restent sur l’appareil.

## Exécuter le site depuis le dépôt

Dans le dossier du dépôt, lance `python3 -m http.server 3000` puis ouvre [localhost:3000](http://localhost:3000/). Le site utilise des chemins relatifs et la décompression native des navigateurs récents. GitHub Pages publie la racine de la branche `main`, avec un fichier `.nojekyll`.

Le dossier `pack-famille/blocs` contient les fragments du ZIP. Le lecteur en ligne charge à la demande les illustrations et les voix de cette même archive. Le téléchargement permet de reprendre après une interruption. Le dossier `enfant` contient la liseuse jeunesse et ses médias indépendants.

Pour reconstituer le pack depuis une copie complète du dépôt, exécute `python3 outils/restaurer.py` (Python 3.11 ou plus récent). Le script vérifie les empreintes SHA-256 des blocs et du ZIP. Pour réindexer une nouvelle archive, utilise `python3 outils/indexer_pack.py chemin/vers/Pack-famille.zip`.

Voir les [crédits de l’édition adulte](credits.txt), les [crédits de l’édition enfant](enfant/credits.txt) et les [licences](licences/).

# Préparer la BD et fabriquer les épreuves

Les commandes partent de la racine du dépôt. Choisir un répertoire privé hors du dépôt. Les scénarios, caches, modèles et textes sources y restent. Aucun service de synthèse distant n’est nécessaire. Le premier téléchargement des outils et des modèles exige une connexion.

Pour une BD de collection, utiliser ce guide pour les fichiers de travail et les épreuves. Après la validation artistique, passer à [la fabrication de la collection](collection.md) pour le lecteur configurable et l’export PDF.

## Préparer le poste

Prévoir Python 3.11, FFmpeg avec ffprobe et une police TTF avec les accents français. Sur macOS avec Homebrew, la commande est `brew install python@3.11 ffmpeg`. Sous Linux, utiliser les paquets du système. Installer les modèles dans le répertoire privé. Vérifier leurs licences et fiches de crédits avant diffusion.

```sh
S="$PWD/.agents/skills/cours-de-sport-en-bd"
A="$S/scripts"
T="$HOME/Atelier-BD/sport/projet"
M="$HOME/Atelier-BD/voix"
mkdir -p "$M"
python3.11 -m venv "$HOME/Atelier-BD/venv"
. "$HOME/Atelier-BD/venv/bin/activate"
python -m pip install -r "$S/requirements.txt"
(cd "$M" && python -m piper.download_voices fr_FR-siwis-medium)
```

Le modèle SIWIS sert à la recette. Pour un cours, choisir plusieurs voix françaises féminines et masculines adaptées aux rôles. Produire des essais courts et les écouter avant de distribuer les voix. On peut réutiliser les fichiers `.onnx` et `.onnx.json` déjà installés localement. Politique de référence et crédits dans [la documentation de Piper](https://github.com/OHF-Voice/piper1-gpl) et [le répertoire de voix françaises](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR).

## Préparer le scénario et les dessins

Générer le dossier privé `$T` avec [cours.py](../scripts/cours.py) suivant [les étapes du cours](../SKILL.md). Conserver ensemble `scenario.json` et `source.json`, avec la même `discipline`. L’audit contrôle aussi les deux fichiers après réécriture. La vérification des noms connus ne couvre ni les illustrations ni le contenu des liens.

Pour un essai technique uniquement, `atelier.py init` fournit [deux planches fictives](../assets/scenario.json). Créer à côté un `source.json` contenant `{"discipline":"essai","sections":[{"id":"S001","titre":"Observation"}]}`. Les tests préparent cette démonstration automatiquement.

- `id` est un identifiant sans accents, unique pour l’édition. `progression` est une clé unique de la forme `sport.<discipline>.<slug>.<edition>.place`. `credits` contient les attributions réelles, avec origine des textes, visuels, voix, bruitages et polices. `style` et `decoupage` décrivent les choix visuels retenus.
- `roles` rassemble nom, portrait stable, direction vocale, modèle et débit. `locuteur` sélectionne un intervenant dans un modèle multivoix compatible. Réutiliser les mêmes codes sur toute l’édition. Indiquer aussi les personnages qui restent muets à l’image.
- Pour chaque page, renseigner `section`, `chapitre`, `traitement`, `note` et `cases`. Garder les repères générés pour la couverture, la sécurité, les objectifs, les démonstrations, les exercices et les bilans. La note explique le choix de mise en scène. Dans `source.json`, expliquer toute `omission` au lieu de retoucher l’index pour cacher un passage manquant.
- Pour chaque case, indiquer `plan`, `jeu`, `personnes` et le chemin relatif du dessin sans texte dans `image`. Le cadrage par défaut est centré. `centre` donne le point d’intérêt entre 0 et 1. `traits` ajoute des segments [x1,y1,x2,y2] pour souligner un geste. `insert` autorise une case en superposition. Un `rappel` explique une réutilisation volontaire de l’image.
- La planche mesure 1000 × 1600. `cadre` et `zone` sont des rectangles absolus [gauche,haut,largeur,hauteur] en pixels. Les contours des bulles doivent rester dans leur case. `pointe` désigne la bouche ou le visage. `taille_min` fixe le seuil typographique de 24 à 40 px. Raccourcir la réplique ou agrandir la case si le texte déborde.
- Ranger les `bulles` dans l’ordre d’écoute. Types possibles `parole`, `pensée`, `narration`, `effet` et `silence`. Pour les trois premiers, renseigner le rôle, le texte et la `direction`. Celle-ci guide la réalisation humaine. Piper applique les paramètres numériques. `prononciation` remplace seulement le texte dit, `debit` multiplie la vitesse, `gain` module le niveau et `pause` règle le silence après la réplique en secondes. `prise` permet de substituer un enregistrement dirigé. Les pensées reçoivent une légère réverbération. `son` déclenche un bruitage à l’entrée de la bulle. `ambiance` boucle discrètement pendant la page. Les fichiers son doivent être lisibles par FFmpeg. Une case muette utilise une bulle de type `silence` avec une durée dans `pause`.
- Chaque entrée d’`analyse` révèle un titre, une observation, une référence et une page accessible au clic. Seuls ces textes publics, les rôles affichés, les textes des bulles, repères horaires et fichiers finaux entrent dans le lecteur.

## Contrôler et exporter

```sh
python "$A/atelier.py" audit "$T/scenario.json" "$T/controle-01"
# Après génération des dessins et choix d’une police située dans le dossier privé
python "$A/atelier.py" planches "$T/scenario.json" "$T/essai-01" --limite 10
python "$A/atelier.py" edition "$T/scenario.json" "$T/tirage-01" --modeles "$M"
```

Chaque commande crée une sortie neuve. Pour une nouvelle passe, choisir un nom libre. `--police` accepte un fichier TTF du système à la place du fichier local. `--strict` transforme les avertissements en erreurs. Les voix calculées sont réutilisées depuis `.cache-sons` tant que les données pertinentes restent identiques. Ne pas versionner ce cache.

1. Lire `correspondance.csv`, `plans.md` et `alertes.json`. L’audit vérifie la couverture des repères déclarés. Vérifier le résultat en regard des sources du projet. Les plans servent de consignes pour produire les dessins. L’atelier compose les images fournies. Il ne dessine pas les scènes à partir des mots.
2. Examiner les séries `serie-0001.jpg`, `serie-0011.jpg`, etc. Les alertes de ressemblance utilisent une empreinte perceptuelle et peuvent donner des faux positifs. Examiner les plans, les recadrages et les visages.
3. Vérifier le lecteur de l’édition dans `album/index.html` et le ZIP autonome décompressé. Le paquet conserve une combinaison de dessin, découpage et mixage, utile pour valider une version ou livrer un tirage fixe. La collection interactive complète conserve en plus les 20 styles, 20 découpages, voix et effets modifiables du compositeur. Construire cette édition avec [collection.py](../scripts/collection.py).
4. Préparer un dossier et une archive par cours et par public. Vérifier la lisibilité des consignes et les liens entre les gestes et leur correction avant diffusion.

## Variantes sélectionnables de la collection

Pour un rôle, ajouter un tableau `alternatives`. Chaque entrée hérite de la voix initiale et peut remplacer `modele`, `locuteur`, `debit` et `libelle`. Choisir des libellés différents. Exemple pour une autre interprétation avec le même modèle acoustique

```json
{"alternatives":[{"libelle":"Jeu plus retenu","debit":0.84}]}
```

```sh
python "$A/distributions.py" "$T/scenario.json" "$T/variantes-01" --modeles "$M"
```

Le dossier produit contient `audio/N.js` au format de la collection et `distribution.json` pour préparer les rôles et les durées des bulles. La commande `collection.py` reproduit cette étape et associe les listes `d` aux choix de voix selon [le guide de la liseuse](liseuse.md). La durée est calculée sur le MP3 à débit constant. Vérifier la concaténation et la synchronisation finale dans le moteur. Les effets et ambiances restent à part. Les bulles qui imposent une `prise` conservent cet enregistrement unique, quel que soit le profil choisi.

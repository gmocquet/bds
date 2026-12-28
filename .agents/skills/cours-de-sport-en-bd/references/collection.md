# Créer une BD de la collection

La [liseuse embarquée](../assets/collection/index.html) fournit les commandes, le pli de page, le décor, trois polices, le bruit de page et l’export PDF. Le scénario, les illustrations, les effets de scène, les voix et la rubrique interactive viennent du projet.

Pour les nouveaux cours, `cours-de-sport-en-bd/assets/collection/` fait foi. Une correction de la liseuse s’applique aux cours régénérés avec ce modèle. Les versions déjà distribuées restent autonomes.

## Avec quoi commencer

Préparer l’environnement, la fiche du cours et le scénario en suivant [le guide de fabrication](fabrication.md). Utiliser un dossier et une clé de progression par public. Ne pas publier les images géométriques de la recette.

Renseigner les champs du [scénario](../assets/scenario.json), notamment `edition`, `auteur`, `resume` et le rôle de narration `Z`. `edition` vaut `adulte` ou `jeunesse`. Dans `credits`, mentionner les attributions vérifiées, notamment celles des voix. Les trois polices de base sont accompagnées de leurs licences. Ajouter les autres textes à joindre dans `licences`, une liste de chemins relatifs vers des documents .txt ou .md. Vérifier les droits de chaque ressource avant diffusion.

## Scénario de production

- Préparer les pages d’ouverture avec `traitement` égal à `paratexte`. Dans le corps du cours, les pages consécutives de même `chapitre` forment un seul niveau. Un titre commun au paratexte et à un niveau ne les regroupe pas. La couverture et la sécurité gardent le numéro 0. Le premier niveau commence au numéro 1. Le lecteur demande deux planches au minimum. Vérifier la dernière page isolée si le total est impair.
- Choisir une page `extrait` comprise entre 1 et l’avant-dernière page incluse. Sélectionner une scène qui différencie les styles et les découpages. Les réglages initiaux `s, l, m, o, e` peuvent être précisés dans `reglages`. Les réglages enregistrés pour le cours ou le public ont priorité sur les valeurs initiales.
- Utiliser `image` pour le dessin de travail. Produire les 20 interprétations propres à la case sous `dessins/1/geste.jpg` à `dessins/20/geste.jpg` si l’image de travail est `geste.jpg`. Le champ `dessins` peut indiquer un autre patron comme `planches/{s}/geste.png`. Le générateur cherche ces fichiers existants, les convertit en images pour le lecteur hors ligne et réutilise les doublons binaires. Décrire dans `commun` la raison d’un élément délibérément partagé. Vérifier la différence de trait et de mise en scène à l’œil. Une différence de fichier ne prouve pas une différence de dessin.
- Les cases utilisent les coordonnées de la page de travail. `traits` suit un geste, `objets` une trajectoire d’objet. Chacun est une liste de segments [x1,y1,x2,y2]. `signes` contient des triplets [x,y,signe] avec !, ?, ?!, …, éclair, sueur ou surprise. Le réglage à zéro enlève ces marques. `expressions` permet de changer le dessin du visage ou de la posture en fournissant des fichiers par niveau. Exemple, `"expressions": {"0":"retenue/{s}/main.jpg","3":"stupeur/{s}/main.jpg"}`. Les autres niveaux utilisent les dessins ordinaires.
- Le découpage 1 conserve les cases écrites. Pour les autres, le générateur propose lignes, colonnes et cadres asymétriques en respectant l’ordre de lecture. Les planches à une case, les pages marquées `fixe` et les compositions avec insert gardent leurs cadres. Pour imposer une autre géométrie, définir `decoupages` sur la page, avec le numéro de disposition en clé et une liste de rectangles [x,y,largeur,hauteur] en valeur, un par case. Préférer un découpage conçu pour la scène lorsque le recadrage automatique masque un visage. Revoir aussi la position des pointes, les zones masquées par le texte et les collisions visuelles.
- Les zones du fichier de travail guident le placement. Le lecteur mesure les lignes dans la police embarquée et adapte les bulles. Si la place manque à 24 px sur la grille 1000 × 1600, il faut retravailler le texte ou le découpage. Chaque zone reste cliquable pour réécouter la pensée ou la réplique.
- Préparer les `alternatives` des rôles et les pauses selon [le guide de fabrication](fabrication.md). Chaque édition de collection produit les variantes de voix une seule fois indépendamment des styles. Les bruitages et les ambiances sont séparés du dialogue. Utiliser des ambiances courtes qui bouclent sans heurt. La combinaison graphique est composée à la demande à partir des illustrations préparées.
- Vérifier les entrées d’`analyse` générées par `cours.py`. Dans la rubrique « Niveaux », chaque onglet reprend le nom d’un niveau. Les champs `titre`, `question`, `texte`, `source` et `page` présentent un objectif, un geste ou un bilan. `precision` sert de titre à la correction dans `objection`. Les numéros de planches dans `liens` permettent de revoir les gestes. Pour une question à choix unique, ajouter deux à six propositions distinctes dans `choix` et l’indice de la bonne réponse dans `reponse` en partant de zéro. Une bonne réponse ne valide pas un niveau.

## Construire la liseuse et le ZIP

Depuis la racine du dépôt, après avoir activé l’environnement de fabrication et fourni le scénario, les dessins et les modèles, choisir la commande correspondant à l’édition.

```sh
A="$PWD/.agents/skills/cours-de-sport-en-bd/scripts"
T="$HOME/Atelier-BD/sport/projet"
M="$HOME/Atelier-BD/voix"
# Édition adulte
python "$A/collection.py" "$T/scenario.json" "$T/collection-01" --modeles "$M"
# Ou édition jeunesse
python "$A/collection.py" "$T/scenario.json" "$T/collection-01" --modeles "$M" --jeunesse

python "$A/bilan_bd.py" "$T/collection-01/album/album.js" --rapport "$T/bilan-01.json"
```

La commande vérifie la cohérence du public avec `edition` et produit `album/`, le ZIP complet et les rapports privés de l’atelier. L’option `--strict` transforme les avertissements en erreurs. Choisir un dossier neuf à chaque essai.

## Retour à la bibliothèque

Le lien par défaut `../../../../index.html` suppose que le contenu public de `album/` est sous `bds/sports/<discipline>/<cours>/`. Pour une autre profondeur, utiliser par exemple `--retour ../index.html`. Le lien doit être relatif et viser une page HTML. Vérifier sa destination sur le serveur de test. L’accueil du cours le masque quand on ouvre un fichier local.

Effectuer la [recette complète](verification.md) avant publication sur serveur et dans le ZIP entièrement décompressé. Vérifier les combinaisons atypiques, l’ordre des bulles, le PDF, les retours du sommaire et des niveaux, ainsi que la lecture sans stockage.

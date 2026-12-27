# Créer une BD de la collection

La [liseuse embarquée](../assets/collection/index.html) fournit les commandes, le pli de page, le décor, trois polices, le bruit de page et l’export PDF. Le scénario, les illustrations, les effets de scène, les voix et la rubrique interactive viennent du projet.

Pour les nouvelles BD, `bd/assets/collection/` fait foi. Les éditions déjà publiées conservent leur propre lecteur. Lorsqu’une correction concerne aussi les nouveaux albums, la reporter dans ce modèle et tester la génération des deux éditions. La livraison d’un nouveau modèle ne modifie aucun livre publié.

## Avec quoi commencer

Préparer l’environnement, l’index privé et le scénario en suivant [le guide de fabrication](fabrication.md). Utiliser un dossier et une clé de progression par public. Ne pas publier les images géométriques de la recette.

Renseigner les champs du [scénario](../assets/scenario.json), notamment `edition`, `auteur`, `resume` et le rôle de narration `Z`. `edition` vaut `adulte` ou `jeunesse`. Dans `credits`, mentionner les attributions vérifiées, notamment celles des voix. Les trois polices de base sont accompagnées de leurs licences. Ajouter les autres textes à joindre dans `licences`, une liste de chemins relatifs vers des documents .txt ou .md. Vérifier les droits de chaque ressource avant diffusion.

## Scénario de production

- Préparer les pages d’ouverture avec `traitement` égal à `paratexte`. Les noms de `chapitre` qui se suivent à l’identique forment un seul chapitre. Deux pages de portraits portent donc le même nom. Prévoir au minimum deux pages pour la double page. Pour un livre destiné à la publication, examiner aussi la couverture, la préface, les portraits et la fin. Vérifier la dernière page isolée si le total est impair.
- Choisir une page `extrait` comprise entre 1 et l’avant-dernière page incluse. Sélectionner une scène qui différencie les styles et les découpages. Les réglages initiaux `s, l, m, o, e` peuvent être précisés dans `reglages`. Les réglages enregistrés pour le livre ou le public ont priorité sur les valeurs initiales.
- Utiliser `image` pour le dessin de travail. Produire les 20 interprétations propres à la case sous `dessins/1/rue.jpg` à `dessins/20/rue.jpg` si l’image de travail est `rue.jpg`. Le champ `dessins` peut indiquer un autre patron comme `planches/{s}/toit.png`. Le générateur cherche ces fichiers existants, les convertit en images pour le lecteur hors ligne et réutilise les doublons binaires. Décrire dans `commun` la raison d’un élément délibérément partagé. Vérifier la différence de trait et de mise en scène à l’œil. Une différence de fichier ne prouve pas une différence de dessin.
- Les cases utilisent les coordonnées de la page de travail. `traits` suit un geste, `objets` une trajectoire d’objet. Chacun est une liste de segments [x1,y1,x2,y2]. `signes` contient des triplets [x,y,signe] avec !, ?, ?!, …, éclair, sueur ou surprise. Le réglage à zéro enlève ces marques. `expressions` permet de changer le dessin du visage ou de la posture en fournissant des fichiers par niveau. Exemple, `"expressions": {"0":"retenue/{s}/main.jpg","3":"stupeur/{s}/main.jpg"}`. Les autres niveaux utilisent les dessins ordinaires.
- Le découpage 1 conserve les cases écrites. Pour les autres, le générateur propose lignes, colonnes et cadres asymétriques en respectant l’ordre de lecture. Les planches à une case, les pages marquées `fixe` et les compositions avec insert gardent leurs cadres. Pour imposer une autre géométrie, définir `decoupages` sur la page, avec le numéro de disposition en clé et une liste de rectangles [x,y,largeur,hauteur] en valeur, un par case. Préférer un découpage conçu pour la scène lorsque le recadrage automatique masque un visage. Revoir aussi la position des pointes, les zones masquées par le texte et les collisions visuelles.
- Les zones du fichier de travail guident le placement. Le lecteur mesure les lignes dans la police embarquée et adapte les bulles. Si la place manque à 24 px sur la grille 1000 × 1600, il faut retravailler le texte ou le découpage. Chaque zone reste cliquable pour réécouter la pensée ou la réplique.
- Préparer les `alternatives` des rôles et les pauses selon [le guide de fabrication](fabrication.md). Chaque édition de collection produit les variantes de voix une seule fois indépendamment des styles. Les bruitages et les ambiances sont séparés du dialogue. Utiliser des ambiances courtes qui bouclent sans heurt. La combinaison graphique est composée à la demande à partir des illustrations préparées.
- Renseigner une ou plusieurs entrées d’`analyse`. Pour un roman adulte, proposer « À retenir », « Chapitres », « Lieux clés », « Personnages » et « Philosophie » dans `rubrique`. Chaque entrée utilise un `titre`, une `question`, un `texte`, une `source` et une `page`. `objection` ouvre une seconde interprétation et `liens` donne d’autres numéros de page. Pour les jeux jeunesse, fournir `choix` avec deux à six propositions et `reponse` avec l’indice de la réponse correcte en partant de zéro. Après une erreur, le lecteur invite à observer la scène. Après une réussite, ouvrir une discussion. Les réponses aux jeux n’interviennent jamais dans la sélection du public.

## Construire les éditions et les ZIP

Depuis la racine du dépôt, après avoir activé l’environnement de fabrication et fourni les deux scénarios, les dessins et les modèles

```sh
A="$PWD/.agents/skills/bd/scripts"
L="$HOME/Atelier-BD/mon-livre"
M="$HOME/Atelier-BD/voix"
python "$A/collection.py" "$L/adulte/scenario.json" "$L/adulte/livre-01" --modeles "$M"
python "$A/collection.py" "$L/jeunesse/scenario.json" "$L/jeunesse/livre-01" --modeles "$M" --jeunesse
python "$A/famille.py" "$L/adulte/livre-01/album" "$L/jeunesse/livre-01/album" "$L/famille-01"
python "$A/bilan_bd.py" "$L/adulte/livre-01/album/album.js" --rapport "$L/adulte/bilan-01.json"
```

Le résultat de chaque construction contient `album/`, le ZIP complet et les rapports privés de l’atelier. L’option `--strict` transforme les avertissements en erreurs. Les épreuves générées sont à examiner manuellement, y compris les pages de transition et de fin. Utiliser de nouveaux noms de dossier à chaque essai.

`famille.py` rassemble les deux dossiers produits dans `famille-01/famille/` et `Pack-famille.zip`. Le pack s’ouvre sur l’édition jeunesse à la première utilisation. Le choix précédent est repris si le navigateur le permet. Le lien dans le bandeau du studio ouvre directement le fichier de l’autre édition. Les deux ZIP autonomes restent séparés. Distribuer le ZIP jeunesse autonome quand l’accès aux autres éditions doit être exclu.

## Rubrique et diffusion

Le champ `rubrique` du scénario donne le titre de la section interactive, par défaut « Analyse » ou « Jeux ». Chaque élément d’`analyse` porte sa propre `rubrique` pour le regroupement. Le champ `precision` personnalise le titre du complément `objection`. Pour un parcours sportif, regrouper les observations par niveau et relier le geste à sa correction par les numéros de planches.

Dans `collection.py`, `--retour ../index.html` permet de choisir le chemin de la bibliothèque depuis le dossier de l’album. Le chemin doit être relatif et pointer vers une page HTML. Par défaut, le lien `../../../../index.html` suppose une liseuse à la profondeur de `bds/livres/<œuvre>/<édition>/index.html` ou de `bds/sports/<discipline>/<cours>/index.html`. Placer seulement le contenu public de `album/` au bon niveau. Le skill appelant gère l’intégration à sa collection. Pour les deux versions de la sortie famille, copier les sous-dossiers produits ensemble pour garder le sélecteur. Vérifier les liens à la profondeur réelle, la place disponible et les licences.

Effectuer la [recette complète](verification.md) avant publication sur le serveur local et dans le ZIP entièrement décompressé. Vérifier les combinaisons atypiques, l’ordre des bulles, le PDF, les retours du sommaire et de la rubrique interactive, ainsi que la lecture sans stockage.

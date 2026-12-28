# Créer une BD de la collection

Utiliser cette sortie pour une demande du type « refaire la même expérience avec un autre roman ». La [liseuse embarquée](../assets/collection/index.html) fournit les commandes, la courbure de la feuille, les styles CSS, le décor de fond, trois polices, le bruit de page et l’export PDF. Le scénario, les autres illustrations, les effets de scène, les timbres et l’analyse viennent de la nouvelle production.

## Avec quoi commencer

Pour les nouveaux livres, `livre-en-bd/assets/collection/` fait foi. Les éditions publiées gardent leur propre liseuse. Reporter ici toute correction qui doit aussi s’appliquer aux prochaines adaptations et tester les deux publics.

Préparer l’environnement, l’index privé et le scénario en suivant les premières sections de [fabrication.md](fabrication.md). Utiliser un dossier et une clé de progression par public. Lire les [deux albums produits](albums-produits.md) pour comprendre le niveau de détail attendu. Ne pas publier les images géométriques de la recette.

Renseigner les champs du [scénario](../assets/scenario.json), notamment `edition`, `auteur`, `resume` et le rôle de narration `Z`. `edition` vaut `adulte` ou `jeunesse`. Dans `credits`, mentionner les attributions vérifiées, notamment celles des voix. Les trois polices de base sont accompagnées de leurs licences. Ajouter les autres textes à joindre dans `licences`, une liste de chemins relatifs vers des documents .txt ou .md. Vérifier les droits de chaque ressource avant diffusion.

## Scénario de production

- Préparer les pages d’ouverture avec `traitement` égal à `paratexte`. Les noms de `chapitre` qui se suivent à l’identique forment un seul chapitre. Deux pages de portraits portent donc le même nom. Prévoir au minimum deux pages pour la double page. Pour un livre destiné à la publication, examiner aussi la couverture, la préface, les portraits et la fin. Vérifier la dernière page isolée si le total est impair.
- Choisir une page `extrait` comprise entre 1 et l’avant-dernière page incluse. Sélectionner une scène qui différencie les styles et les découpages. Les réglages initiaux `s, l, m, o, e` peuvent être précisés dans `reglages`. Les réglages enregistrés pour le livre ou le public ont priorité sur les valeurs initiales.
- Utiliser `image` pour le dessin de travail. Produire les 20 interprétations propres à la case sous `dessins/1/rue.jpg` à `dessins/20/rue.jpg` si l’image de travail est `rue.jpg`. Le champ `dessins` peut indiquer un autre patron comme `planches/{s}/toit.png`. Le générateur cherche ces fichiers existants, les convertit en images pour le lecteur hors ligne et réutilise les doublons binaires. Décrire dans `commun` la raison d’un élément délibérément partagé. Vérifier la différence de trait et de mise en scène à l’œil. Une différence de fichier ne prouve pas une différence de dessin.
- Les cases utilisent les coordonnées de la page de travail. `traits` suit un geste, `objets` une trajectoire d’objet. Chacun est une liste de segments [x1,y1,x2,y2]. `signes` contient des triplets [x,y,signe] avec !, ?, ?!, …, éclair, sueur ou surprise. Le réglage à zéro enlève ces marques. `expressions` permet de changer le dessin du visage ou de la posture en fournissant des fichiers par niveau. Exemple, `"expressions": {"0":"retenue/{s}/main.jpg","3":"stupeur/{s}/main.jpg"}`. Les autres niveaux utilisent les dessins ordinaires.
- Le découpage 1 conserve les cases écrites. Pour les autres, le générateur propose lignes, colonnes et cadres asymétriques en respectant l’ordre de lecture. Les planches à une case, les pages marquées `fixe` et les compositions avec insert gardent leurs cadres. Pour imposer une autre géométrie, définir `decoupages` sur la page, avec le numéro de disposition en clé et une liste de rectangles [x,y,largeur,hauteur] en valeur, un par case. Préférer un découpage conçu pour la scène lorsque le recadrage automatique masque un visage. Revoir aussi la position des pointes, les zones masquées par le texte et les collisions visuelles.
- Les zones du fichier de travail guident le placement. Le lecteur mesure les lignes dans la police embarquée et adapte les bulles. Si la place manque à 24 px sur la grille 1000 × 1600, il faut retravailler le texte ou le découpage. Chaque zone reste cliquable pour réécouter la pensée ou la réplique.
- Préparer les `alternatives` des rôles et les pauses selon [le guide de fabrication](fabrication.md). Chaque édition de collection produit les variantes de voix une seule fois indépendamment des styles. Les bruitages et les ambiances sont séparés du dialogue. Utiliser des ambiances courtes qui bouclent sans heurt. La combinaison graphique est composée à la demande à partir des illustrations préparées.
- Le champ `rubrique` du scénario nomme la section interactive, par défaut « Analyse » ou « Jeux ». Renseigner une ou plusieurs entrées d’`analyse`. Pour les adultes, proposer « À retenir », « Chapitres », « Lieux clés », « Personnages » et « Philosophie » dans `rubrique`. Chaque entrée utilise un `titre`, une `question`, un `texte`, une `source` et une `page`. `objection` ouvre une seconde interprétation dont `precision` personnalise le titre. `liens` donne d’autres numéros de page. Pour les jeux jeunesse, fournir `choix` avec deux à six propositions et `reponse` avec l’indice de la réponse correcte en partant de zéro. Après une erreur, le lecteur invite à observer la scène. Après une réussite, ouvrir une discussion. Les réponses aux jeux n’interviennent jamais dans la sélection du public.

## Construire les éditions et les ZIP

Depuis la racine du dépôt, après avoir activé l’environnement de fabrication et fourni les deux scénarios, les dessins et les modèles

```sh
A="$PWD/.agents/skills/livre-en-bd/scripts"
L="$HOME/Atelier-BD/mon-livre"
M="$HOME/Atelier-BD/voix"
python "$A/collection.py" "$L/adulte/scenario.json" "$L/adulte/livre-01" --modeles "$M"
python "$A/collection.py" "$L/jeunesse/scenario.json" "$L/jeunesse/livre-01" --modeles "$M" --jeunesse
python "$A/famille.py" "$L/adulte/livre-01/album" "$L/jeunesse/livre-01/album" "$L/famille-01"
python "$A/bilan.py" "$L/adulte/livre-01/album/album.js" --rapport "$L/adulte/bilan-01.json"
```

Le résultat de chaque construction contient `album/`, le ZIP complet et les rapports privés de l’atelier. L’option `--strict` transforme les avertissements en erreurs. Les épreuves générées sont à examiner manuellement, y compris les pages de transition et de fin. Utiliser de nouveaux noms de dossier à chaque essai.

`famille.py` rassemble les deux dossiers produits dans `famille-01/famille/` et `Pack-famille.zip`. Le pack s’ouvre sur l’édition jeunesse à la première utilisation. Le choix précédent est repris si le navigateur le permet. Le lien dans le bandeau du studio ouvre directement le fichier de l’autre édition. Les deux ZIP autonomes restent séparés. Distribuer le ZIP jeunesse autonome quand l’accès aux autres éditions doit être exclu.

## Mettre en ligne et contrôler

Utiliser les dossiers de la sortie famille pour avoir le sélecteur entre éditions sur le site. Placer les dossiers publics `adulte/` et `jeunesse/` sous `bds/livres/<slug>/`. Le retour à la bibliothèque utilise par défaut `../../../../index.html`. Pour un album placé directement dans `bds/livres/<slug>/`, ajouter `--retour ../../../index.html` à la commande `collection.py`. Pour un autre emplacement, indiquer un chemin relatif vers la page HTML du catalogue. Vérifier le lien depuis le site servi localement. Le lecteur le masque en mode fichier.

Déclarer pour chaque édition les chemins vers `index.html` dans `accueil` et `lecture`, `apercu.html` dans `apercu` et la même clé de progression que dans le scénario. Renseigner `fiche.json` à partir des [consignes du catalogue](catalogue.md). Mesurer le poids avant toute copie. Éviter de dupliquer sur Pages les médias présents dans un ZIP autonome.

Effectuer la [recette complète](verification.md) avant publication. Contrôler chaque édition sur le serveur local et dans le ZIP entièrement décompressé. Vérifier les combinaisons atypiques, l’ordre des bulles, le PDF, les retours du sommaire et de l’analyse et la reprise avec le stockage désactivé. Dans ce dernier cas, la navigation et la lecture doivent fonctionner, même quand les préférences ne persistent pas. Pour une nouvelle œuvre, adapter les tests au livre cible. Les scénarios synthétiques et les tests sur Huxley ne suffisent pas à certifier une adaptation littéraire.

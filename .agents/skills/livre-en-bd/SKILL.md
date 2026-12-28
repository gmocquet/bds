---
name: livre-en-bd
description: Adapter un livre en BD interactive et sonore en français, créer ses éditions adulte ou jeunesse, préparer les voix Piper, les planches et l’analyse, ou intégrer une BD existante et sa lecture contemporaine à la bibliothèque gmocquet/bds.
metadata:
  version: "2.1.0"
---

# Du livre à la BD · V2.1

Utiliser le français par défaut. Pour un ajout au catalogue, aller directement à « Bibliothèque ». Pour un livre, produire les éléments demandés et vérifier le résultat. Préserver les œuvres précédentes, leurs liens et leurs réglages. Ne pas traiter une épreuve comme un livre fini.

Exemple d’appel

> $livre-en-bd Adapte Le Tour du monde en quatre-vingts jours à partir de mon EPUB. Prépare une édition adulte et une autre dès 7 ans, une analyse et la fiche pour 2027. Montre-moi la bibliothèque avant publication.

Pour travailler dans un autre dépôt, copier `.agents/skills/livre-en-bd/` et les utilitaires `tools/bd-common/` aux mêmes emplacements. Le skill contient les deux liseuses, les polices et leurs licences. Il peut fabriquer un premier livre dans un dépôt sans catalogue ni albums.

## Partir des BD déjà produites

Pour « fais la même chose avec ce livre », prendre comme référence l’expérience complète des deux albums de la bibliothèque. Lire [les observations et les choix du lecteur](references/albums-produits.md) avant le découpage. Retrouver la voix propre du nouveau livre et ses situations. Les nombres de pages, de chapitres et de répliques observés servent de points de comparaison. Préserver les préférences explicites de la demande courante.

Le livrable de référence est la [collection configurable](references/collection.md). Pour une commande famille, réunir les deux récits complets et conserver deux éditions autonomes. Vérifier la sélection du public dans les deux sens sans calcul, y compris si le stockage est bloqué. Pour une modification purement visuelle, ne pas réécrire les textes ou la distribution vocale déjà approuvés. Pour la validation artistique, présenter les mêmes dix pages à travers vingt propositions, avec un aperçu indépendant du dessin, de la disposition, des gestes, des objets et des émotions.

## Choisir les outils

1. **Découper le livre.** Lire [la direction éditoriale et artistique](references/direction.md). Utiliser [l’indexeur](scripts/source.py) sur une copie privée et établir une correspondance chapitre par chapitre. Prévoir des repères fins pour les passages difficiles. Séparer omissions, inventions, citations et réécritures.
2. **Préparer les planches.** Suivre [le guide de fabrication](references/fabrication.md) et créer un scénario avec `atelier.py init` pour chaque public. Faire `audit` avant de produire les dessins. Relire le tableau de correspondance et les indications de jeu. Produire des illustrations originales à partir des plans validés, avec les outils de dessin disponibles et les références de continuité. Composer les épreuves avec `planches`.
3. **Construire le lecteur.** Employer [collection.py](scripts/collection.py) pour les 20 dessins et 20 découpages combinables, les réglages, les variantes Piper, le pli de page, les commandes, les jeux ou l’analyse et l’export PDF. Générer les dessins à partir du carnet de réalisation avant assemblage. Contrôler les licences des ressources utilisées. Utiliser [famille.py](scripts/famille.py) pour réunir les éditions. Réserver `atelier.py edition` aux épreuves sonores ou à une demande de tirage fixe. La [documentation du moteur](references/liseuse.md) détaille les contrats à préserver.
4. **Réutiliser les préférences et contrôler le livre.** Suivre [le guide de vérification](references/verification.md) pour le profil de collection, les 20 séries de 10 planches, les sorties mobiles, le décodage audio, les tests hors ligne et le budget. Le [scénario exemple](assets/scenario.json) et les images géométriques des tests sont des exemples techniques. Les remplacer avant livraison.
5. **Intégrer.** Pour les éditions prêtes uniquement, compléter les fiches publiques, régénérer le catalogue et vérifier l’accueil. Garder hors du dépôt le livre source, le scénario de travail, les modèles vocaux et les caches.

## Établir le récit

1. Lire les consignes du dépôt, son README et, si elle existe, la fiche d’un album. Réutiliser les conventions utiles. Respecter les décisions déjà prises sur les éditions, l’âge, la longueur, les validations et la diffusion.
2. Identifier l’œuvre, l’année de première publication, la langue, le traducteur et l’édition réellement consultée. Préférer un EPUB sans verrou pour retrouver le texte dans l’ordre du sommaire. Pour un PDF, vérifier les colonnes, l’OCR et les sauts de chapitre. Ne jamais déposer le fichier source privé ni ses extraits de travail sur GitHub. Si une édition manque, préciser la limite, avancer sur les éléments indépendants et demander le fichier si la fidélité au texte l’exige.
3. Dresser une correspondance chapitre → événement → point de vue → décision du personnage → conséquence → pages BD. Repérer les omissions, les anachronismes et les révélations prématurées. Distinguer citation, dialogue réécrit, invention et commentaire. Vérifier les droits de diffusion de la traduction, des dessins, des polices, des modèles et des sons avant mise en ligne.
4. Écrire des répliques brèves et jouables. Montrer les règles du monde par leurs conséquences sur les personnages. Pour la collection actuelle, viser environ 200 pages pour l’édition adulte si la matière le justifie. Prévoir couverture, préface, portraits des principaux personnages sur deux pages maximum, chapitres, crédits et analyse interactive reliée aux scènes.
5. Pour les enfants dès 7 ans, écrire une histoire compréhensible seule avec des enjeux concrets. Expliquer les mots difficiles, préserver les choix et les émotions, adapter les passages sensibles et signaler les inventions ou la fin modifiée. Séparer dessins, répliques, audio, analyse et téléchargements. Tester le pack enfant isolé. Le sélecteur familial change directement d’édition, sans opération de calcul. Il ne constitue pas un contrôle parental.

## Dessiner, mettre en scène et sonoriser

- Fixer les silhouettes, proportions, costumes, palettes, décors et gestes de chaque rôle. Éprouver le style sur dix planches contrastées, entre scène calme, foule, action et silence. Varier les surfaces, la direction du regard et le rythme des doubles pages. Composer les bulles d’après leur contenu, avec queues lisibles, pensées en nuage, signes d’émotion, ombres et traits de mouvement. Contrôler chaque débordement à la taille de lecture.
- Pour une édition de la collection, proposer 20 directions de dessin et 20 découpages réellement distincts, combinables et prévisualisés. Préparer les illustrations et les sons à l’avance. Assembler la combinaison choisie à la demande. Prévoir des réglages séparés pour gestes, objets en mouvement, émotions, voix par rôle, volume et bruitages. Conserver les préférences et la page par livre et par édition.
- Distribuer des voix françaises locales Piper identifiables. Vérifier les licences de chaque modèle. Générer chaque réplique, narration et pensée avec un identifiant stable. Contrôler la prononciation des noms, normaliser les niveaux, mesurer les durées et aligner la surbrillance, les ambiances et le changement de page sur l’audio réel. Ne pas superposer deux voix lors d’un saut de page. Garder la lecture silencieuse utilisable.
- Lire [les conventions de la liseuse](references/liseuse.md) avant de reprendre du code existant. Remplacer toutes les références propres à l’œuvre précédente. Vérifier les deux pages côte à côte sur ordinateur, la page unique sur téléphone, le pli au changement, le plein écran, la lecture continue, les flèches, Espace, la vitesse, le retour au catalogue et la reprise.
- Dans l’analyse, proposer des parcours par personnage, lieu, idée et dilemme. Relier chaque interprétation à une scène précise, protéger les révélations et indiquer les sources consultées. Ajouter des questions à discuter ainsi qu’une synthèse accessible.

## Bibliothèque

Exécuter les commandes depuis la racine du dépôt avec Python 3.10 ou plus récent. La gestion du catalogue utilise uniquement la bibliothèque standard de Python. Pour la fabrication sonore et graphique, installer les dépendances décrites dans le guide de fabrication. Pour les instructions d’installation et les champs, lire [la fiche](references/catalogue.md).

```sh
outil=.agents/skills/livre-en-bd/scripts/catalogue.py
python3 "$outil" init "Titre du livre"
# Compléter bds/livres/<slug>/fiche.json et placer les fichiers de l’album dans ce dossier.
python3 "$outil" build
python3 "$outil" check
```

Créer un seul dossier par œuvre et une entrée par édition. Pour chaque présentation, séparer l’intrigue de la lecture contemporaine. Relier un détail du récit à une expérience identifiable, poser une question et citer des commentateurs ou institutions vérifiables avec œuvre, année et repère. Pour une année future, présenter des pistes de réflexion. Éviter les prédictions déguisées en faits et les classements sans données.

## Vérifier et livrer

- Vérifier le diff Git, le catalogue généré, chaque image, les liens relatifs, la navigation clavier et les URL sous le préfixe du dépôt. Servir la racine avec `python3 -m http.server 3000` et tester sur téléphone et ordinateur. En cas de migration, maintenir les liens de lecture et les marque-pages existants.
- Mesurer le rythme avec [bilan.py](scripts/bilan.py), contrôler les pages et les pistes automatiquement, puis vérifier un échantillon de voix et de combinaisons par chapitre. Tester à froid, en reprise, après un changement de public, en plein écran et hors ligne dans les packs décompressés.
- Comparer le poids du site construit et des médias aux limites actuelles de l’hébergeur. Pour GitHub Pages, anticiper la limite de 1 Go du site publié. Découper un ZIP ne réduit pas son poids total. Ne pas ajouter un second exemplaire de ressources déjà servies.
- Publier selon les consignes de l’utilisateur. Pour une validation de l’accueil, montrer un rendu ordinateur et mobile sur une branche de travail et attendre l’accord avant de modifier l’accueil public. Vérifier ensuite le déploiement, le titre, une planche et une piste. Fournir les liens utiles et les limites encore ouvertes.

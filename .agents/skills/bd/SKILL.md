---
name: bd
description: Créer, composer, sonoriser, tester ou exporter une BD interactive à partir d’un scénario. Moteur partagé pour les planches, les bulles, le studio graphique configurable, les voix Piper, les liseuses hors ligne, les ZIP et les PDF.
metadata:
  version: "1.0.0"
---

# Réaliser une BD sonore

Travailler en français par défaut. Prendre en entrée un scénario et un index de sections. Pour une histoire originale, les préparer directement. Si la demande commence par un livre ou une progression sportive, utiliser respectivement `$livre-en-bd` ou `$cours-de-sport-en-bd` pour préparer ces données. Dès que les deux fichiers existent, traiter le scénario ici sans rappeler le skill de départ. Le moteur s’utilise indépendamment du catalogue et des albums publiés.

## Préparer le travail

1. Lire [la fabrication](references/fabrication.md). Conserver `source.json`, `scenario.json`, les références, les modèles Piper et les caches dans un dossier privé par édition. N’initialiser un [scénario](assets/scenario.json) que si aucun n’a été transmis. Remplacer toutes les données d’exemple.
2. Exécuter `scripts/atelier.py audit`. Relire `correspondance.csv`, les plans et les alertes avec les exigences du projet. Vérifier la lisibilité à voix haute, les repères, la continuité et la place de chaque bulle. Un audit réussi ne garantit ni la fidélité d’une adaptation ni l’exactitude d’un geste sportif.
3. Suivre [la direction graphique et sonore](references/direction.md). Créer des références de personnages, des illustrations originales sans texte et des voix françaises distinctes. Garder les voix et les textes approuvés quand le changement est uniquement graphique. Composer les épreuves avec `atelier.py planches`.
4. Dimensionner les bulles selon le texte. Préparer les pensées en nuage, la narration, les effets, les silences et les zones à réécouter. Varier taille et nombre de cases, gros plans, gestes, signes de surprise, ombres et traits de vitesse. Vérifier à taille réelle les corps, objets en mouvement et regards.

## Composer et écouter

- Pour la [collection configurable](references/collection.md), préparer les images des 20 directions de dessin et les 20 découpages combinables. Comparer les mêmes dix planches contrastées, ou toutes les pages si le projet est plus court. Prévoir des aperçus séparés pour mouvement des personnages, objets et émotions. Préserver les préférences et la progression par édition.
- Générer les répliques, pensées et narrations avec Piper en local. Écouter les noms et vérifier les variantes, les niveaux, le placement des effets et les transitions au changement de vitesse. Fournir des commandes de volume et de bruitages. Vérifier les droits sur les voix, images, polices et sons avant diffusion.
- Utiliser `scripts/collection.py` pour la liseuse configurable. Réserver `atelier.py edition` au tirage fixe. La rubrique interactive est pilotée par le scénario. Pour deux éditions familiales, tester chaque ZIP autonome puis les assembler avec `scripts/famille.py`. Tester le changement dans les deux sens sans calcul, même sans stockage.
- Lire [le fonctionnement de la liseuse](references/liseuse.md). Tester le défilement automatique, les doubles pages, la page unique sur téléphone, le pli de feuille, les flèches, Espace, la vitesse, le plein écran, la reprise et l’export PDF.

## Vérifier et livrer

Suivre [la procédure de vérification](references/verification.md). Vérifier sur navigateur et hors ligne dans les ZIP extraits. Contrôler chaque page et chaque piste, puis examiner des échantillons par chapitre. Utiliser [bilan_bd.py](scripts/bilan_bd.py) pour les mesures et [budget.py](scripts/budget.py) avant copie. Rendre au projet appelant les fichiers publics, les mesures et les limites observées. Respecter les validations demandées pour la mise en ligne.

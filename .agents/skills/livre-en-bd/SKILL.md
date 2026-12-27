---
name: livre-en-bd
description: Adapter un livre en BD interactive et sonore en français, créer ses éditions adulte ou jeunesse, préparer les voix Piper, les planches et l’analyse, ou intégrer une BD existante et sa lecture contemporaine à la bibliothèque gmocquet/bds.
metadata:
  version: "3.0.0"
---

# Du livre à la BD

Utiliser le français par défaut. Pour un ajout au catalogue, aller directement à « Bibliothèque ». Ce skill utilise le moteur [$bd](../bd/SKILL.md) situé à côté de lui. Pour un livre, produire les éléments demandés et vérifier le résultat. Préserver les œuvres précédentes, leurs liens et leurs réglages. Ne pas traiter une épreuve comme un livre fini.

Exemple d’appel

> $livre-en-bd Adapte Le Tour du monde en quatre-vingts jours à partir de mon EPUB. Prépare une édition adulte et une autre dès 7 ans, une analyse et la fiche pour 2027. Montre-moi la bibliothèque avant publication.

## De la source au scénario

1. Lire [les observations sur les albums](references/albums-produits.md) et [la direction littéraire](references/direction.md). S’appuyer sur ces références pour le niveau de finition et respecter les choix spécifiques au nouveau livre.
2. Préparer un dossier privé par édition. L’initialisation et l’audit fonctionnent avec la bibliothèque standard. Pour un PDF, installer `pdftotext` de Poppler. Avant la composition des images et la synthèse, suivre [Préparer le poste](../bd/references/fabrication.md#préparer-le-poste). Avec Python 3.11 depuis la racine, créer un index de travail et le scénario du moteur commun.

```sh
T="$HOME/Atelier-BD/mon-livre/adulte"
L=.agents/skills/livre-en-bd/scripts
A=.agents/skills/bd/scripts
python3 "$L/source.py" "$HOME/Livres/mon-livre.epub" "$T/source.json"
python3 "$A/atelier.py" init "$T/scenario.json"
```

L’indexeur suit l’ordre de lecture des fichiers XHTML dans l’EPUB, les pages PDF avec `pdftotext`, ou les sections du TXT UTF-8. Comparer les titres, le sommaire, les préfaces et les annexes. Corriger les repères privés en conservant les identifiants. Chaque section relie les pages de la BD à la source ou justifie une omission.

## Établir le récit

1. Lire les consignes du dépôt, son README et la fiche d’un album existant. Réutiliser les conventions utiles. Respecter les décisions déjà prises sur les éditions, l’âge, la longueur, les validations et la diffusion.
2. Identifier l’œuvre, l’année de première publication, la langue, le traducteur et l’édition réellement consultée. Préférer un EPUB sans verrou pour retrouver le texte dans l’ordre du sommaire. Pour un PDF, vérifier les colonnes, l’OCR et les sauts de chapitre. Ne jamais déposer le fichier source privé ni ses extraits de travail sur GitHub. Si une édition manque, préciser la limite, avancer sur les éléments indépendants et demander le fichier si la fidélité au texte l’exige.
3. Dresser une correspondance chapitre → événement → point de vue → décision du personnage → conséquence → pages BD. Repérer les omissions, les anachronismes et les révélations prématurées. Distinguer citation, dialogue réécrit, invention et commentaire. Vérifier les droits de diffusion de la traduction, des dessins, des polices, des modèles et des sons avant mise en ligne.
4. Écrire des répliques brèves et jouables. Montrer les règles du monde par leurs conséquences sur les personnages. Pour la collection actuelle, viser environ 200 pages pour l’édition adulte si la matière le justifie. Prévoir couverture, préface, portraits des principaux personnages sur deux pages maximum, chapitres, crédits et analyse interactive reliée aux scènes.
5. Pour les enfants dès 7 ans, écrire une histoire compréhensible seule avec des enjeux concrets. Expliquer les mots difficiles, préserver les choix et les émotions, adapter les passages sensibles et signaler les inventions ou la fin modifiée. Séparer dessins, répliques, audio, analyse et téléchargements. Tester le pack enfant isolé. Le sélecteur familial change directement d’édition, sans opération de calcul. Il ne constitue pas un contrôle parental.

## Confier le scénario à $bd

Lire et suivre [le moteur partagé](../bd/SKILL.md) pour chaque `scenario.json` et son `source.json`. Utiliser ses [commandes de fabrication](../bd/references/fabrication.md), sa [collection configurable](../bd/references/collection.md) et ses [vérifications](../bd/references/verification.md). Conserver le texte et les voix approuvés pour une révision purement visuelle. Pour une commande famille, fabriquer les éditions autonomes puis les réunir avec `famille.py`.

Dans l’analyse, proposer des parcours par personnage, lieu, idée et dilemme. Relier chaque interprétation à une scène précise, protéger les révélations et indiquer les sources littéraires et pédagogiques consultées. Ajouter des questions à discuter ainsi qu’une synthèse accessible.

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
- Mesurer le rythme avec [bilan.py](scripts/bilan.py) ou [bilan_bd.py](../bd/scripts/bilan_bd.py) en l’absence des deux albums de référence, contrôler les pages et les pistes automatiquement, puis vérifier un échantillon de voix et de combinaisons par chapitre. Tester à froid, en reprise, après un changement de public, en plein écran et hors ligne dans les packs décompressés.
- Comparer le poids du site construit et des médias aux limites actuelles de l’hébergeur. Pour GitHub Pages, anticiper la limite de 1 Go du site publié. Découper un ZIP ne réduit pas son poids total. Ne pas ajouter un second exemplaire de ressources déjà servies.
- Publier selon les consignes de l’utilisateur. Pour une validation de l’accueil, montrer un rendu ordinateur et mobile sur une branche de travail et attendre l’accord avant de modifier l’accueil public. Vérifier ensuite le déploiement, le titre, une planche et une piste. Fournir les liens utiles et les limites encore ouvertes.

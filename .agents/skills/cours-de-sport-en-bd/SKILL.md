---
name: cours-de-sport-en-bd
description: Préparer un cours de sport en BD, expliquer les attentes de chaque niveau et relier gestes, observations et corrections à des planches sonores. Assembler les illustrations, les voix, la liseuse et les exports du cours.
metadata:
  version: "1.0.0"
---

# Des niveaux sportifs à une BD pédagogique

Préparer la progression en français. Une demande de structure seule laisse le répertoire des cours vide.

Utiliser les scripts, les ressources et les tests de ce dossier. Pour une installation minimale, copier `.agents/skills/cours-de-sport-en-bd/` et `tools/bd-common/` aux mêmes emplacements sous une racine neuve. Les utilitaires prennent en charge les fichiers et le traitement audio. Aucun autre skill ni album publié n’est nécessaire.

## Un seul sport par cours

Identifier une seule discipline dès le début. Si la demande couvre plusieurs sports, préparer des cours séparés. Utiliser un identifiant unique dans `discipline` et réserver `bds/sports/<discipline>/<cours>/` à chaque publication. Une discipline peut avoir plusieurs publics, niveaux et séances. Son nom reste cohérent dans le titre, le résumé, les métadonnées et les liens.

Dans le cours, parler exclusivement de la discipline retenue. Vérifier les dessins, bulles, pensées, voix, textes alternatifs, exemples, consignes, bilans, crédits, fichiers d’aide, liens, PDF et ZIP. Écarter les comparaisons, visuels ou liens vers d’autres sports. Réserver le choix entre disciplines à la bibliothèque. Le script détecte les métadonnées contradictoires et les noms de disciplines connus. Compléter cette vérification par une relecture de tous les supports, y compris les contenus derrière les liens.

## Identifier le bon public

Utiliser la discipline, les objectifs, le public et la source déjà donnés. Pour un cours de snowboard destiné à un enfant, demander d’abord **« Quel âge aura la personne au moment du cours de snowboard, en années révolues ? »** si l’âge manque. Attendre la réponse avant de proposer des niveaux. Si l’âge est déjà donné, utiliser cette information directement. Pour un parcours explicitement destiné aux adultes, préparer la fiche sans demander d’âge. Ne demander ni nom ni date de naissance.

Pour le snowboard, choisir le parcours enfants avant 13 ans et le parcours adultes dès 13 ans inclus. Cette règle vient du projet. Elle sert à sélectionner les intitulés, pas à déduire le niveau technique. Garder une explication adaptée aux adolescents. Conserver uniquement le parcours dans la sortie. Pour toute autre discipline, consulter son propre référentiel.

Le [modèle de snowboard](assets/snowboard-esf.json) reprend les deux listes des captures fournies le 27 décembre 2026 de la page [ESF Méribel](https://www.esf-meribel.com/evaluez-mon-niveau/). La date décrit les captures. Chaque entrée contient un lien `fiche` vers la source de son niveau. Garder la page générale dans le dossier documentaire privé. Citer les fiches du seul cours retenu dans la BD. Respecter les libellés, leur groupe et l’ordre affiché. « 2e Snowboard » existe dans les deux parcours. Pour les intitulés ambigus, contrôler la fiche de la discipline avant rédaction. Ne pas déduire d’équivalence ni de progression obligatoire à partir de la seule présentation des insignes.

### Premier exemple de snowboard

Pour *Lizy raconte Goomie Rider*, confirmer le parcours enfants à partir de l’âge révolu. Dans la copie privée du modèle, garder uniquement le niveau `goomie-rider`, nommer le guide `G` Lizy et consulter [la fiche du niveau](https://services.msem.tech/api/esf-wiki/fr/fiche/snow-kids-goomierider). Donner un `slug` propre à ce cours. Conserver les conditions de groupe dans le texte du bilan. Le lecteur ne calcule pas de réussite globale. Le prototype est hors dépôt.

## Préparer le dossier privé

Depuis la racine du dépôt avec Python 3.11, choisir une seule initialisation.

```sh
A=.agents/skills/cours-de-sport-en-bd/scripts
C="$A/cours.py"
T="$HOME/Atelier-BD/sport"
python3 "$C" init "$T/cours.json"
# Ou, pour le snowboard avec l’âge renseigné dans AGE
python3 "$C" init "$T/cours.json" --snowboard --age "$AGE"
# Ou, pour un cours adultes explicitement demandé
python3 "$C" init "$T/cours.json" --snowboard --parcours adultes
```

En terminal interactif, `--snowboard` seul pose la question et déduit le groupe. `--parcours enfants` exige aussi un âge. Si le groupe explicite et l’âge se contredisent, corriger la demande. Pour d’autres sports, utiliser [le modèle général](assets/cours.json). Retirer les niveaux non demandés du modèle avant de remplir les autres, chacun avec son propre identifiant et au moins un attendu. Définir les rôles `Z` pour la narration et `G` pour le guide. Conserver les sources de travail hors du dépôt.

## Expliquer chaque niveau

- Identifier le référentiel, son type (`officiel`, `personnel` ou `libre`), sa version ou date de consultation et sa source. Pour un référentiel officiel, documenter le `repere` du niveau et celui de chaque exigence. Vérifier chaque énoncé sur la fiche concernée. Les intitulés seuls ne suffisent pas. Laisser en attente tout critère qui manque.
- Distinguer les acquis à l’entrée, les conditions de pratique, l’objectif de fin de niveau et les limites. Utiliser `nature` pour classer chaque point en `entree`, `objectif`, `evaluation` ou `pedagogie`. Signaler les exercices ajoutés comme des propositions. Ne pas attribuer de seuil à une école sans source.
- Pour chaque compétence, montrer position de départ, geste et arrivée. Indiquer ce que le lecteur peut observer, une difficulté fréquente, la correction visible et un critère compréhensible. Garder le point de vue, le sens de déplacement et la latéralité cohérents. Vérifier appuis, proportions, trajectoires, matériel et protections.
- Rendre visibles la zone de pratique, les consignes, les motifs d’arrêt et la place de l’encadrement. Faire vérifier les consignes techniques et la sécurité avant diffusion. Le bilan aide à se situer, sans décerner de niveau.

## Fabriquer et vérifier le cours

```sh
python3 "$C" build "$T/cours.json" "$T/projet"
python3 "$A/atelier.py" audit "$T/projet/scenario.json" "$T/controle-01"
```

Le générateur prépare `source.json` et `scenario.json` avec les correspondances, les cases à illustrer, les voix et la rubrique « Niveaux ». La couverture et la page de sécurité sont des pages de paratexte sans numéro de chapitre. Le premier niveau ouvre le chapitre 1. Vérifier les liens après toute modification de l’ordre des planches. Recomposer les cadres de travail, varier les points de vue entre les séquences et placer les bulles hors des gestes.

Suivre [la direction des dessins et des voix](references/direction.md) puis [le guide de fabrication](references/fabrication.md). Utiliser `atelier.py edition` pour un tirage fixe ou [la collection configurable](references/collection.md) pour les choix de dessin, de découpage, de mouvement, de voix et l’export PDF. Vérifier [la liseuse](references/liseuse.md) et [l’archive décompressée](references/verification.md). Vérifier le retour depuis chaque correction et le bilan de chaque niveau. Pour une publication demandée, copier uniquement les fichiers publics dans le dossier du cours.

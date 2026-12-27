---
name: cours-de-sport-en-bd
description: Préparer un cours de sport en BD, expliquer les attentes de chaque niveau et relier gestes, observations et corrections à des planches sonores. Utilise le moteur bd pour les illustrations, la lecture et les exports.
metadata:
  version: "1.0.0"
---

# Des niveaux sportifs à une BD pédagogique

Préparer la progression en français. Lire le [moteur commun $bd](../bd/SKILL.md) et utiliser ses outils pour la fabrication. Une demande de structure seule laisse le répertoire des cours vide.

## Identifier le bon public

Utiliser la discipline, les objectifs, le public et la source déjà donnés. Pour un cours de snowboard destiné à un enfant, demander d’abord **« Quel âge aura l’enfant au moment du cours de snowboard, en années révolues ? »** si l’âge manque. Attendre la réponse avant de proposer des niveaux. Si la personne a donné son âge, utiliser cette information directement. Ne demander ni nom ni date de naissance.

Pour la bibliothèque, choisir le parcours enfants avant 13 ans et le parcours adultes dès 13 ans inclus. Cette règle vient du projet. Elle sert à sélectionner les intitulés, pas à déduire le niveau technique. Garder une explication adaptée aux adolescents. Ne pas confondre le parcours sportif avec l’accès aux éditions littéraires. Conserver uniquement le parcours dans la sortie.

Le [modèle de snowboard](assets/snowboard-esf.json) reprend les deux listes des captures de la page [ESF Méribel](https://www.esf-meribel.com/evaluez-mon-niveau/). Respecter les libellés, leur groupe et l’ordre affiché. « 2e Snowboard » existe dans les deux parcours. Pour les intitulés ambigus, contrôler la fiche de la discipline avant rédaction. Ne pas déduire d’équivalence ni de progression obligatoire à partir de la seule présentation des insignes.

## Préparer le dossier privé

Depuis la racine du dépôt avec Python 3.11, choisir une seule initialisation.

```sh
C=.agents/skills/cours-de-sport-en-bd/scripts/cours.py
A=.agents/skills/bd/scripts
T="$HOME/Atelier-BD/sport"
python3 "$C" init "$T/cours.json"
# Ou, pour le snowboard avec l’âge renseigné dans AGE
python3 "$C" init "$T/cours.json" --snowboard --age "$AGE"
```

En terminal interactif, `--snowboard` seul pose la question. Pour d’autres sports, utiliser [le modèle général](assets/cours.json). Remplir uniquement les niveaux demandés, chacun avec son propre identifiant et au moins un attendu. Conserver les sources de travail hors du dépôt.

## Expliquer chaque niveau

- Identifier le référentiel, son type (`officiel`, `personnel` ou `libre`), sa version ou date de consultation et sa source. Pour un référentiel officiel, documenter le `repere` du niveau et celui de chaque exigence. Vérifier chaque énoncé sur la fiche concernée. Les intitulés seuls ne suffisent pas. Laisser en attente tout critère qui manque.
- Distinguer les acquis à l’entrée, les conditions de pratique, l’objectif de fin de niveau et les limites. Utiliser `nature` pour classer chaque point en `entree`, `objectif`, `evaluation` ou `pedagogie`. Signaler les exercices ajoutés comme des propositions. Ne pas attribuer de seuil à une école sans source.
- Pour chaque compétence, montrer position de départ, geste et arrivée. Indiquer ce que le lecteur peut observer, une difficulté fréquente, la correction visible et un critère compréhensible. Garder le point de vue, le sens de déplacement et la latéralité cohérents. Vérifier appuis, proportions, trajectoires, matériel et protections.
- Rendre visibles la zone de pratique, les consignes, les motifs d’arrêt et la place de l’encadrement. Faire vérifier les consignes techniques et la sécurité avant diffusion. Le bilan aide à se situer, sans décerner de niveau.

## Passer la main à $bd

```sh
python3 "$C" build "$T/cours.json" "$T/projet"
python3 "$A/atelier.py" audit "$T/projet/scenario.json" "$T/controle-01"
```

Le générateur prépare `source.json` et `scenario.json` avec les correspondances, les cases à illustrer, les voix et la rubrique « Niveaux ». Vérifier les liens après toute modification de l’ordre des planches. Recomposer les cadres de travail, varier les points de vue entre les séquences et placer les bulles hors des gestes. Suivre [la fabrication](../bd/references/fabrication.md), [la collection configurable](../bd/references/collection.md) puis [les vérifications](../bd/references/verification.md) de `$bd`. Vérifier le retour depuis chaque correction et le bilan de chaque niveau. Pour une publication demandée, réserver `bds/sports/<discipline>/<cours>/` au contenu public. Ne pas ajouter de fausse fiche de roman.

# Lire les deux éditions de référence avant de concevoir la suivante

Le lecteur visé aime la BD, écoute volontiers un livre et peut perdre le fil. L’album doit l’aider à comprendre ce qui se passe en voyant une décision, un geste ou une conséquence. Vérifier ce point même quand les contrôles techniques sont au vert.

## Ce que montrent les albums du dépôt

La base de comparaison est `bds/livres/le-meilleur-des-mondes/` et son sous-dossier `enfant/`. Les chiffres ci-dessous viennent des deux `album.js`. Pour comparer une nouvelle livraison, lancer depuis la racine du dépôt

```sh
T="$HOME/Atelier-BD/mon-livre/adulte"
bilan=.agents/skills/livre-en-bd/scripts/bilan.py
base=bds/livres/le-meilleur-des-mondes
if [ ! -f "$base/album.js" ] || [ ! -f "$base/enfant/album.js" ]; then
  bilan=.agents/skills/bd/scripts/bilan_bd.py
fi
python3 "$bilan" "$T/livre-01/album/album.js" --rapport "$T/rythme-01.json"
```

| Mesure observée | Le Meilleur des mondes | Le Cerf-volant rouge |
| --- | ---: | ---: |
| Public | Adultes | Dès 7 ans |
| Pages | 216 | 76 |
| Chapitres | 18 | 18 |
| Rôles | 26 | 11 |
| Unités de lecture | 648 | 208 |
| Narrations, paroles, pensées | 298, 265, 24 | 69, 129, 10 |
| Silences et effets autonomes | 43 et 18 | 0 et 0 |
| Déclenchements de bruitages sur les répliques | 95 | 18 |
| Pistes avec les variantes | 1 941 | 619 |
| Durée cumulée des premiers choix | 45 min 46 s | 11 min 02 s |
| Médiane des mots par texte lu | 12 | 7 |
| Neuf textes lus sur dix font au plus | 18 mots | 10 mots |

Une unité de lecture est une entrée `cue`. Une case peut accueillir plusieurs entrées. Le comptage des mots exclut les silences et les effets isolés. Le temps entendu dépend des voix, de la vitesse et des pauses. Les 26 rôles adultes et 11 rôles jeunesse exploitent chacun cinq timbres de base selon les crédits. Vérifier les écoutes à l’aveugle avant d’annoncer des voix réellement distinctes.

Ces mesures servent à repérer les écarts de rythme. Conserver la structure propre au livre suivant. Dans la référence, les deux albums commencent par la couverture, une préface et deux pages de portraits. L’histoire démarre p. 5. Les 18 chapitres jeunesse occupent quatre pages chacun. Chez l’adulte, le premier chapitre prend à lui seul 22 pages pour que le monde soit compréhensible. Sur une autre œuvre, laisser la difficulté des scènes guider le nombre de pages.

## Sept comparaisons à faire en production

1. **Entrer dans l’univers.** Aux pages 6 et 14 de la BD adulte, la visite de l’établissement, les travailleurs et le registre éclairent les règles de la société. Dans la version jeunesse, un lacet défait suffit à interrompre la marche collective, p. 6–8. Pour le prochain livre, expliquer une institution adulte en action et trouver un incident à la portée d’un enfant. Préserver la spécificité du roman.
2. **Montrer l’effet d’une règle.** La répétition des jugements sur les couleurs, p. 34, devient dans la version jeunesse la question de la veste que l’on voudrait porter, p. 11. Montrer d’abord le détail visuel. Laisser ensuite un personnage remettre en cause ce qu’il voit.
3. **Faire revenir un motif en le transformant.** Le soma est offert à Bernard p. 46 et distribué collectivement p. 172. Le passage de l’expérience personnelle à la décision politique donne au motif sa portée. Pour chaque objet central du nouveau livre, relever sa première apparition, ses effets visibles, une autre utilisation et ce qu’il finit par révéler. Décrire ce qui change dans les corps, les gestes et les liens entre les personnes.
4. **Raconter aussi par le son.** Aux pages 69–72, Bernard éteint la radio au-dessus de la mer. Le silence rapproche ou éloigne selon le personnage. Le passage jeunesse p. 27 invite à écouter. Préparer l’ambiance, sa coupure, la réaction des visages et la première phrase après le silence. Éviter la narration qui répète ce que montrent déjà l’image et le son.
5. **Garder les tensions de l’œuvre.** Chez les adultes, l’intimité et la peur de s’attacher éclairent la société du livre. Suivre la demande de chacun, son regard, les hésitations et les conséquences de la rencontre. Pour les enfants, p. 60, rapprocher une chaise raconte le choix de rester auprès d’un ami. L’adaptation jeunesse est un récit à part entière. Ne jamais réutiliser les médias sensibles, même cachés.
6. **Donner une fonction à l’invention.** Le cerf-volant déchiré et réparé, p. 23–24, offre une alternative à la règle de jeter. Il donne une image concrète au geste de désobéir. Enregistrer toute invention et son rôle dans la correspondance. Prévenir les adultes de tout dénouement réinventé.
7. **Revenir au livre.** Dans l’analyse adulte, relier « À retenir », chapitres, lieux, personnages et philosophie par des scènes accessibles. Pour les plus jeunes, partir d’un détail visible, laisser chercher, donner un indice, puis poser une question ouverte en famille. Lien vers la page avant et après la réponse. Pour « En 2027 », partir d’une scène et d’un lecteur ou texte critique identifiable, puis distinguer ce que dit ce texte de la comparaison contemporaine.

## Retours du lecteur à conserver

- Conserver les dialogues, l’ordre des scènes et les voix quand la commande concerne le dessin. Ne pas remplacer un album entier par un extrait destiné à la validation. Le travail de validation porte sur les mêmes pages sous différentes directions graphiques.
- La diversité se voit en miniature. Regarder la séquence de dix pages à la fois, puis les doubles pages ouvertes. Repérer les successions de bandes identiques, les visages sans réaction et les cartouches de taille uniforme. Corriger la composition autant que la palette. Revenir aux proportions de la page entière après avoir regardé les détails.
- Les traits doivent suivre la trajectoire d’une main, d’une course ou d’un véhicule. Différencier geste du personnage et déplacement de l’objet. Pour une expression, changer aussi l’attitude et la silhouette quand le dialogue le demande. Une goutte de sueur isolée ne traduit pas toutes les émotions.
- Conserver la lecture en français des pensées, un aperçu audible avant le choix de voix, la lecture continue, le pli de la feuille, Espace, les flèches, le plein écran, la vitesse, le marque-page, la reprise et l’export PDF avec les options choisies. Garder les réglages indépendants pour chaque public.
- Le passage entre éditions du pack famille doit être direct, même après un rechargement et avec le stockage bloqué. Aucun calcul. Tester aussi le ZIP jeunesse autonome, sans lien vers le livre adulte. Sur un appareil confié à un enfant, recommander ce dernier pack.
- Sur la page d’accueil, afficher les deux œuvres dérivées séparément. Préserver les favoris, la recherche, la lecture contemporaine, les extraits sans audio ni déplacement du marque-page et les téléchargements. Si une nouvelle présentation de la bibliothèque est prévue, montrer les versions ordinateur et mobile pour validation.
- Garder les numéros de version dans le skill et l’historique de développement. Les titres, les menus et le nom du livre visible dans la liseuse se rapportent à l’œuvre. Ne jamais donner pour testé sur macOS un résultat obtenu sous Linux.

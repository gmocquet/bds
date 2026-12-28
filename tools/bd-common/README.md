# Utilitaires techniques

Copier ce dossier à la racine du projet sous `tools/bd-common/`. Le fichier `scripts/bd_core.py` de chaque skill trouve le paquet Python à partir de sa propre position. Aucune installation du paquet ni configuration de `PYTHONPATH` n’est nécessaire.

- [Les contrôles et les fichiers](bd_common/__init__.py) utilisent la bibliothèque standard. Les sources et résultats privés restent hors du dépôt. Les ressources doivent être des fichiers non vides contenus dans le répertoire indiqué.
- [L’audio](bd_common/audio.py) charge une voix Piper à la demande, normalise une prise avec FFmpeg et encode du MP3 mono à débit constant. Le choix des rôles, des effets, des pauses, des repères temporels et des formats de livraison appartient à chaque skill.

Pour tester les utilitaires depuis la racine, avec FFmpeg dans le chemin de recherche, lancer `python3 -S -m unittest discover -s tools/bd-common -v`. Les recettes de chaque produit vérifient également la synthèse avec un modèle vocal réel.

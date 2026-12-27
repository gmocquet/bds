# Réglages du dépôt en tant que code

La configuration GitHub du dépôt (réglages, rulesets, collaborateurs externes, clés de déploiement) est versionnée dans `repo-settings.json` et validée par `repo-settings.schema.json`. Le moteur est un petit projet [uv](https://docs.astral.sh/uv/) qui pilote l'API GitHub via `gh`. Il est repris du dépôt `gmocquet/neo`.

## Commandes

Depuis la racine du dépôt (`gh` doit être authentifié, avec un jeton qui a la permission Administration) :

```sh
repo="uv run --project .github/repo-settings .github/repo-settings/scripts/repo_settings.py"
$repo export     # dépôt réel -> repo-settings.json (à lancer à la main après un changement dans l'interface)
$repo validate   # valide repo-settings.json avec le schéma
$repo diff       # écart entre repo-settings.json et le dépôt réel
$repo apply      # repo-settings.json -> dépôt réel
```

Ajoute `--repo propriétaire/nom` pour viser un autre dépôt (par défaut `gmocquet/bds`). Les tests tournent avec `bash .github/repo-settings/scripts/repo-settings-tests.sh`.

## GitOps

Un push qui touche `.github/repo-settings/**` déclenche `.github/workflows/repo-settings.yml` :

- sur une branche autre que `main`, le workflow affiche l'écart (aperçu de ce que la fusion va changer) ;
- sur `main`, il applique `repo-settings.json` au dépôt ;
- il peut aussi être lancé à la main sur `main` depuis l'onglet Actions.

L'export reste manuel.

## Jeton `REPO_SETTINGS_TOKEN`

Le `GITHUB_TOKEN` intégré ne peut pas recevoir la permission Administration, donc il ne peut ni lire ni écrire les rulesets. Il faut un secret Actions `REPO_SETTINGS_TOKEN` : un jeton fine-grained limité à ce dépôt, avec Administration en lecture (diff) ou en lecture/écriture (apply). Tant que le secret est absent, le job échoue avec un message explicite.

1. Crée le jeton sur <https://github.com/settings/personal-access-tokens/new> (nom `ci-gh-pat-token-bds`, Repository access : Only select repositories, puis `bds` ; Administration : Read and write ; ajoute Secrets : Read and write dès qu'une clé de déploiement est déclarée).
2. Enregistre-le : `gh secret set REPO_SETTINGS_TOKEN --repo gmocquet/bds` (la valeur est demandée, jamais passée en argument).
3. Relance le job `repo-settings` en échec, ou pousse à nouveau.

## Clés de déploiement

Aucune n'est déclarée pour `bds`, et aucun workflow du dépôt n'utilise de secret pour l'instant. Seules les clés SSH peuvent être générées automatiquement : GitHub ne permet pas de créer un PAT par API, donc `REPO_SETTINGS_TOKEN` reste à poser à la main une fois. Pour en ajouter une, il suffit de la nommer dans `deploy_keys` (`title`, `read_only`, `secret`) : `apply` génère la paire de clés, enregistre la moitié publique sur le dépôt et envoie la moitié privée dans le secret Actions, sans jamais l'afficher. Le jeton doit alors aussi avoir la permission Secrets (lecture et écriture).

## Différences avec neo

- Description et page d'accueil du dépôt propres à `bds`, et `has_projects` / `has_wiki` laissés à `true` comme sur le dépôt réel.
- Pas de clé de déploiement (neo en a une pour son workflow de release).
- Le ruleset `main` reprend celui de neo sans le contrôle de statut `pre-commit`, qui n'existe pas dans `bds`.

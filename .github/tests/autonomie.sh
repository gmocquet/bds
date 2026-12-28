#!/usr/bin/env bash
# Recette depuis une installation minimale, sans autre skill ni album de référence.
set -euo pipefail

case "${1:-}" in
  livre-en-bd) commandes=(source catalogue bilan famille); bilan=bilan ;;
  cours-de-sport-en-bd) commandes=(cours bilan_bd); bilan=bilan_bd ;;
  *) echo "Usage : bash $0 livre-en-bd|cours-de-sport-en-bd" >&2; exit 2 ;;
esac
: "${MODELES_TEST:?Dossier absolu contenant la voix fr_FR-siwis-medium}"
: "${NODE_PATH:?Dossier absolu contenant playwright-core}"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
racine="$tmp/projet"
skill="$racine/.agents/skills/$1"
mkdir -p "$racine/.agents/skills" "$racine/tools"
cp -R ".agents/skills/$1" "$skill"
cp -R tools/bd-common "$racine/tools/"
cd "$racine"
unset PYTHONPATH
export PYTHONDONTWRITEBYTECODE=1
export SORTIE_TEST="$tmp/fixe" ESSAI_COLLECTION="$tmp/collection"

python -S "$skill/scripts/atelier.py" init "$tmp/brouillon/scenario.json"
python -S "$skill/scripts/distributions.py" --help > /dev/null
for commande in atelier budget collection "${commandes[@]}"; do
  python "$skill/scripts/$commande.py" --help > /dev/null
done
if [[ $1 == livre-en-bd ]]; then
  python -S "$skill/tests/source_livre.py"
else
  python -S "$skill/scripts/cours.py" init "$tmp/enfant.json" --snowboard --age 12
  python -S "$skill/scripts/cours.py" init "$tmp/adulte.json" --snowboard --parcours adultes
  python "$skill/tests/niveaux.py"
fi
for script in "$skill"/assets/*.js "$skill"/assets/{collection,lecteur}/*.js "$skill"/{scripts,tests}/*.cjs; do
  node --check "$script"
done
node "$skill/tests/preferences.cjs"
python "$skill/tests/recette.py"
node "$skill/tests/lecture.cjs"
python "$skill/tests/essai_collection.py"
python "$skill/scripts/$bilan.py" "$ESSAI_COLLECTION/seul-adulte/album.js" --rapport "$tmp/rapport.json"
for edition in "$ESSAI_COLLECTION"/seul-{adulte,jeunesse}; do
  for script in "$edition"/*.js; do
    node --check "$script"
  done
done
node "$skill/tests/collection.cjs"

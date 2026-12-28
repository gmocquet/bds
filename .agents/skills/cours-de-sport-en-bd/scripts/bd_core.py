"""Raccorder les commandes du skill aux utilitaires du dépôt, même sous python -S."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[4]
COMMON = ROOT / "tools" / "bd-common"
if not (COMMON / "bd_common" / "__init__.py").is_file():
    raise SystemExit(f"Utilitaires absents. Copier tools/bd-common/ dans {ROOT}/tools/.")

sys.path.insert(0, str(COMMON))
from bd_common import asset, list_of, private, require, string, write_json, write_new

ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")

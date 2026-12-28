"""Contrôles de valeurs et accès aux fichiers du projet."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def write_json(obj):
    return json.dumps(obj, indent=2, ensure_ascii=False) + "\n"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def string(obj, field):
    require(isinstance(obj, dict), f"objet attendu pour {field}")
    val = obj.get(field)
    require(isinstance(val, str) and val.strip(), f"{field} doit être renseigné")
    return val


def list_of(obj, field):
    require(isinstance(obj, dict), f"objet attendu pour {field}")
    items = obj.get(field)
    require(isinstance(items, list) and items, f"{field} doit être une liste non vide")
    return items


def private(path):
    path = Path(path).expanduser().resolve()
    require(not path.is_relative_to(ROOT), "conserver les sources et brouillons hors du dépôt")
    return path


def write_new(path, obj):
    path = private(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def asset(base, path):
    f = (base / path).resolve()
    require(f.is_relative_to(base.resolve()) and f.is_file() and f.stat().st_size,
            f"ressource manquante ou hors dossier {path}")
    return f

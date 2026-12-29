#!/usr/bin/env python3
"""Construire le catalogue statique depuis bds/livres/*/fiche.json. Python 3.10+."""
import argparse
import json
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[4]
ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def write_json(obj):
    return json.dumps(obj, indent=2, ensure_ascii=False) + "\n"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def string(obj, field):
    val = obj.get(field)
    require(isinstance(val, str) and val.strip(), f"{field} doit être renseigné")
    return val


def list_of(obj, field):
    items = obj.get(field)
    require(isinstance(items, list) and items, f"{field} doit être une liste non vide")
    return items


def path_check(folder, name):
    url = urlsplit(name)
    require(not (url.scheme or url.netloc or url.query or url.fragment)
            and re.fullmatch(r"[a-zA-Z0-9_./-]+", name)
            and not name.startswith("/") and ".." not in name.split("/"),
            f"chemin relatif attendu dans l’album pour {name!r}")
    item = folder / name
    require(item.resolve().is_relative_to(folder.resolve()) and item.is_file()
            and item.stat().st_size, f"fichier absent ou vide {name!r}")


def init(root, title):
    norm = unicodedata.normalize("NFKD", title.lower().replace("œ", "oe").replace("’", "-").replace("æ", "ae"))
    slug = re.sub("[^a-z0-9]+", "-", norm.encode("ascii", "ignore").decode()).strip("-")
    require(slug, "titre sans identifiant utilisable")
    folder = root / "bds" / "livres" / slug
    require(folder.resolve().is_relative_to(root), "dossier hors dépôt")
    folder.mkdir(parents=True, exist_ok=False)
    data = {
        "slug": slug, "titre": title, "auteur": "", "annee": None, "horizon": 2027,
        "editions": [{
            "id": "adulte", "titre": title, "public": "Adulte", "pages": None,
            "audio": "Français", "couleur": "#453068", "couverture": "couverture.jpg",
            "scene": "scene.jpg", "accueil": "index.html", "lecture": "lire.html",
            "progression": slug + ".adulte.place", "apercu": "apercu.html",
            "extraits": [], "resume": "", "themes": [], "question": "",
            "angles": [{"titre": "", "texte": "", "page": 1}],
            "sources": [{"reference": "", "lien": ""}]
        }]
    }
    out = folder / "fiche.json"
    out.write_text(write_json(data), encoding="utf-8")
    print(f"Fiche à compléter dans {out}")


def validate(folder, book, keys):
    require(isinstance(book, dict), "objet JSON attendu")
    require(folder.name == string(book, "slug") and ID.fullmatch(folder.name), "slug incorrect")
    for field in ("titre", "auteur"):
        string(book, field)
    for field in ("annee", "horizon"):
        require(type(book.get(field)) is int and 0 < book[field] < 10000, f"{field} invalide")
    if book.get("brouillon") is True:
        require(book.get("editions") == [], "retirer le statut brouillon avant d’ajouter une édition")
        return
    ids = set()
    for ed in list_of(book, "editions"):
        require(isinstance(ed, dict), "édition invalide")
        uid = string(ed, "id")
        require(ID.fullmatch(uid) and uid not in ids, f"édition en double ou invalide {uid}")
        ids.add(uid)
        for field in ("titre", "public", "audio", "resume", "question"):
            string(ed, field)
        key = string(ed, "progression")
        require(key not in keys, f"progression partagée {key}")
        keys.add(key)
        require(re.fullmatch(r"#[a-fA-F0-9]{6}", string(ed, "couleur")), "couleur attendue #RRGGBB")
        for field in ("couverture", "scene", "accueil", "lecture", "apercu"):
            path_check(folder, string(ed, field))
        if "telechargement" in ed:
            path_check(folder, string(ed,"telechargement"))
        # Vérifier également les fichiers annexes déclarés par d’autres éditions.
        for field,value in ed.items():
            if field not in ("accueil","lecture","apercu","telechargement") and isinstance(value,str):
                if value.lower().endswith((".html",".zip")):
                    path_check(folder,value)
        n = ed.get("pages")
        require(type(n) is int and n > 0, "nombre de pages invalide")
        pages = list_of(ed, "extraits")
        require(all(type(p) is int and 1 <= p <= n for p in pages)
                and len(set(pages)) == len(pages), "extraits en double ou hors livre")
        for term in list_of(ed, "themes"):
            require(isinstance(term, str) and term.strip(), "thème vide")
        for angle in list_of(ed, "angles"):
            require(isinstance(angle, dict), "angle invalide")
            string(angle, "titre")
            string(angle, "texte")
            require(type(angle.get("page")) is int and 1 <= angle["page"] <= n, "scène hors livre")
        for src in list_of(ed, "sources"):
            require(isinstance(src, dict), "référence invalide")
            string(src, "reference")
            link = src.get("lien", "")
            require(isinstance(link, str) and (not link or
                    (urlsplit(link).scheme == "https" and urlsplit(link).hostname)), "lien HTTPS attendu")


def collect(root):
    books, keys = [], set()
    base = root / "bds" / "livres"
    require(base.resolve().is_relative_to(root), "bibliothèque hors dépôt")
    require(base.is_dir(), "aucun dossier bds/livres/")
    for folder in sorted(base.iterdir()):
        if not folder.is_dir() or folder.name.startswith("."):
            continue
        file = folder / "fiche.json"
        try:
            require(file.resolve().is_relative_to(root), "fiche hors dépôt")
            book = json.loads(file.read_text(encoding="utf-8"))
            validate(folder, book, keys)
        except (ValueError, OSError) as exc:
            raise ValueError(f"{file.relative_to(root)} — {exc}") from exc
        if book["editions"]:
            books.append(book)
    require(books, "aucune fiche à publier")
    return books


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subs = parser.add_subparsers(dest="action", required=True)
    subs.add_parser("init").add_argument("titre")
    subs.add_parser("build")
    subs.add_parser("check")
    args = parser.parse_args()
    if args.action == "init":
        init(ROOT, args.titre)
        return
    books = collect(ROOT)
    data = "window.CATALOGUE = " + write_json(books).rstrip() + ";\n"
    dest = ROOT / "catalogue.js"
    require(not dest.is_symlink(), "catalogue.js doit être un fichier normal")
    if args.action == "build":
        dest.write_text(data, encoding="utf-8", newline="\n")
    else:
        require(dest.is_file() and dest.read_text(encoding="utf-8") == data,
                "catalogue.js absent ou obsolète, exécuter build")
    print(f"{len(books)} œuvre(s), {sum(len(b['editions']) for b in books)} édition(s) — OK")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as error:
        sys.exit(str(error))

"""Installer la liseuse embarquée sans lire un album ni dépendre de son contenu."""
from html import escape
from pathlib import Path
import re
import shutil

ASSETS = Path(__file__).resolve().parents[1] / "assets"
UI = ASSETS / "collection"


def install(album, book):
    shutil.copytree(UI, album, dirs_exist_ok=True, ignore=shutil.ignore_patterns("index.html"))
    shutil.copyfile(ASSETS / "preferences.js", album / "preferences.js")
    values = {
        "TITRE": book["titre"],
        "PUBLIC": book["public"],
        "RUBRIQUE": book.get("rubrique") or ("Jeux" if book["jeune"] else "Analyse"),
    }
    template = (UI / "index.html").read_text(encoding="utf-8")
    page = re.sub(r"\{\{([A-Z]+)\}\}", lambda m: escape(values[m[1]]), template)
    (album / "index.html").write_text(page, encoding="utf-8")
    (album / "credits.txt").write_text(book["credits"] + "\n", encoding="utf-8")

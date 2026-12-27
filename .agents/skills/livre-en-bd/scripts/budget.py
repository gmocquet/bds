#!/usr/bin/env python3
"""Mesure prévisionnelle des fichiers publiés sur Pages, ZIP compris."""
import argparse
from pathlib import Path
import sys
from catalogue import ROOT

LIMIT = 1_000_000_000
BIG = 100 * 1024**2


def files(folder):
    if folder.is_file():
        yield folder
        return
    if not folder.is_dir():
        raise FileNotFoundError(folder)
    for path in folder.rglob("*"):
        if not path.is_symlink() and path.is_file() and not {".git","__pycache__"} & set(path.relative_to(folder).parts):
            yield path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=ROOT)
    parser.add_argument("--ajout", type=Path, action="append", default=[])
    parser.add_argument("--plafond", type=int, default=LIMIT, help="octets")
    args = parser.parse_args()
    sizes = {p.resolve():p.stat().st_size for folder in [args.site,*args.ajout] for p in files(folder)}
    total = sum(sizes.values())
    big = [p for p, n in sizes.items() if n > BIG]
    print(f"{len(sizes)} fichiers · {total/1e6:.2f} Mo prévus · marge {(args.plafond-total)/1e6:.2f} Mo")
    if total > .85*args.plafond:
        print("Vigilance, plus de 85 % du budget. Vérifier les doublons et les téléchargements.")
    for p in big:
        print(f"Fichier au-delà de 100 Mio — {p}")
    return int(bool(big) or total>args.plafond)


if __name__=="__main__":
    sys.exit(main())

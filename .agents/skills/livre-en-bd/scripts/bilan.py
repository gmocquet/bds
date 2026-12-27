#!/usr/bin/env python3
"""Comparer le rythme d’une adaptation aux deux livres de référence."""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "bd" / "scripts"))
from bd_core import ROOT, write_new
from bilan_bd import inspect


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("album",type=Path,nargs="?",help="album.js à comparer aux deux éditions produites")
    parser.add_argument("--rapport",type=Path,help="fichier local neuf hors dépôt")
    args=parser.parse_args()
    base=ROOT/"bds/livres/le-meilleur-des-mondes"
    result={"adulte":inspect(base/"album.js"),"jeunesse":inspect(base/"enfant/album.js")}
    if args.album:
        result["candidat"]=inspect(args.album)
    for name,d in result.items():
        print(f"{name} · {d['pages']} pages · {d['chapitres']} chapitres · {d['roles']} rôles · "
              f"{d['unites']} unités · {d['pistes']} pistes · médiane {d['mots_mediane']:g} mots · "
              f"90e centile {d['mots_p90']} mots")
    if args.rapport:
        write_new(args.rapport,result)


if __name__=="__main__":
    main()

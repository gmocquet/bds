#!/usr/bin/env python3
"""Mesurer le rythme d’une édition sans exécuter son JavaScript ni publier son texte."""
import argparse
from collections import Counter
import json
from math import ceil, isfinite
from pathlib import Path
import re
from statistics import median

from bd_core import ROOT, require, write_new


def inspect(path):
    text=Path(path).read_text(encoding="utf-8")
    m=re.match(r"^\s*window\.SON\s*=\s*\{\s*\};\s*window\.BOOK\s*=\s*",text)
    require(m is not None, "album.js de la collection attendu")
    book=json.loads(text[m.end():].strip().removesuffix(";"))
    pages=book["pages"]
    chapters=book["chapters"]
    starts=[ch["start"] for ch in chapters]
    require(starts and starts[0]==1 and starts==sorted(set(starts)) and starts[-1]<=len(pages),
            "sommaire incohérent")
    spoken = {"pensée","parole","narration"}
    lengths, durations, types, alerts = [], [], Counter(), []
    sound_count=variants=0
    for i,p in enumerate(pages,1):
        require(p["cues"],f"p.{i} sans durée")
        t=0
        for q in p["cues"]:
            length=len(q["t"].split())
            if q["kind"] in spoken:
                require(length and q["r"] in book["roles"],f"p.{i} texte ou rôle manquant")
                lengths.append(length)
            types[q["kind"]]+=1
            require(q["d"] and all(isfinite(d) and d>0 for d in q["d"]),f"p.{i} durée invalide")
            t+=q["d"][0]
            variants+=len(q["d"])
            sound_count+=bool(q.get("fx"))
        durations.append(t)
    require(lengths,"aucune réplique ou narration")
    lengths.sort()
    blocks=[]
    for j,ch in enumerate(chapters):
        if not ch.get("number"):
            continue
        a=ch["start"]-1
        b=starts[j+1]-1 if j+1<len(chapters) else len(pages)
        blocks.append(dict(numero=ch["number"],debut=a+1,fin=b,secondes=round(sum(durations[a:b]),2)))
    if not any(k=="pensée" for k in types):
        alerts.append("Aucune pensée lue. Examiner le point de vue intérieur.")
    if not sound_count:
        alerts.append("Aucun effet ponctuel déclaré dans les bulles.")
    return dict(pages=len(pages),chapitres=len(blocks),roles=len(book["roles"]),
                unites=sum(types.values()),types=dict(types),effets_declenches=sound_count,
                pistes=variants,secondes_premieres_voix=round(sum(durations),2),
                mots_mediane=median(lengths),mots_p90=lengths[ceil(.9*len(lengths))-1],
                parcours=blocks,points_de_relecture=alerts)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("album",type=Path,nargs="?",help="album.js à mesurer, avec comparaison si les deux éditions de référence sont présentes")
    parser.add_argument("--rapport",type=Path,help="fichier local neuf hors dépôt")
    args=parser.parse_args()
    base=ROOT/"bds/livres/le-meilleur-des-mondes"
    result={}
    if (base/"album.js").is_file() and (base/"enfant/album.js").is_file():
        result={"adulte":inspect(base/"album.js"),"jeunesse":inspect(base/"enfant/album.js")}
    elif not args.album:
        parser.error("Indiquer un album.js à mesurer en l’absence des deux éditions de référence.")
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

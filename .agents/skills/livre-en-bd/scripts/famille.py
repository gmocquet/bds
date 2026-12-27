#!/usr/bin/env python3
"""Réunir deux albums de collection, sans jamais modifier les ZIP autonomes."""
import argparse
import json
from pathlib import Path
import shutil
import tempfile

from catalogue import require
from collection import create_archive
from source import private


def info(src, young):
    src=private(src)
    data=(src/"album.js").read_text(encoding="utf-8")
    start="window.SON={};window.BOOK="
    require(data.startswith(start),"album.js non reconnu, lancer collection.py")
    book=json.loads(data[len(start):].strip().rstrip(";"))
    require(book["jeune"] is young,"ordre des éditions incorrect")
    require(not any(f.is_symlink() for f in src.rglob("*")), "lien symbolique dans le livre")
    return book


def bundle(adult,child,target):
    adult,child,target=map(private,(adult,child,target))
    require(not target.exists(),"sortie déjà présente")
    a,k=info(adult,False),info(child,True)
    require(a["id"]!=k["id"] and a["progression"]!=k["progression"],"séparer les éditions et les progressions")
    require(not any(target.is_relative_to(src) for src in (adult,child)),"sortie dans une édition")
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        stage=Path(tmp)/"sortie"
        base=stage/"famille"
        base.mkdir(parents=True)
        key=json.dumps("bds.famille."+a["id"])
        for src,kind,other,label in [(adult,"adulte","jeunesse","Enfant"),(child,"jeunesse","adulte","Adulte")]:
            dest=base/kind
            shutil.copytree(src,dest)
            html=(dest/"index.html").read_text(encoding="utf-8")
            require('class="brand4"' in html and 'id="versions"' in html,"interface de collection manquante")
            link=(f'<a class="choix-public" href="../{other}/index.html" '
                  f'aria-label="Passer en mode {label}">{label}</a>')
            css="""<style>
#studio a.choix-public{display:inline-flex;align-items:center;color:#16161f;background:#ffa477;padding:8px 13px;font:600 16px system-ui}
@media(max-width:850px){#studio .brand4{display:none!important}}
@media(max-width:580px){#studio .barIn{gap:5px}#studio a.choix-public{font-size:13px;padding:8px}#studio .links{gap:8px}#studio .links button[data-route=home]{display:inline-flex!important}}
</style>"""
            html=html.replace('<button class="brand4"',link+'<button class="brand4"',1)
            code=f'<script>try{{localStorage.setItem({key},"{kind}")}}catch{{}}</script>'
            html=html.replace("</head>",css+code+"</head>")
            (dest/"index.html").write_text(html,encoding="utf-8")
        (base/"index.html").write_text(f"""<!doctype html><html lang="fr"><meta charset="utf-8">
<title>Choisir une édition</title>
<a href="jeunesse/index.html">Enfant</a> · <a href="adulte/index.html">Adulte</a>
<script>
let edition="jeunesse"
try{{if(localStorage.getItem({key})==="adulte")edition="adulte"}}catch{{}}
location.replace(edition+"/index.html")
</script></html>""",encoding="utf-8")
        create_archive(base,stage/"Pack-famille.zip")
        stage.rename(target)
    print("Deux éditions autonomes conservées. Pack créé dans",target)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("adulte")
    p.add_argument("jeunesse")
    p.add_argument("sortie")
    args=p.parse_args()
    try:
        bundle(args.adulte,args.jeunesse,args.sortie)
    except (OSError,ValueError,TypeError,KeyError) as err:
        p.error(str(err))

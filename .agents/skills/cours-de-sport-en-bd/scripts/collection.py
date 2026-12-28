#!/usr/bin/env python3
"""Fabriquer une BD de collection configurable à partir d’un scénario illustré."""
import argparse
import base64
import hashlib
from io import BytesIO
import json
import re
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import zipfile

from PIL import Image, ImageOps
from atelier import audit, read, report
from bd_core import require, string, private, asset
from decoupage import layout, marks, normalized
from distributions import produce
from moteur import ASSETS, install
from planches import rectangle
from sons import ffmpeg


def js(data):
    return json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(",",":"))


def readings(plan):
    output=[]
    for a in plan.get("analyse",[]):
        require(type(a.get("page")) is int and 1<=a["page"]<=len(plan["pages"]), "renvoi hors du cours")
        row={k:string(a,k) for k in ("titre","texte","source")}
        row.update(page=a["page"],rubrique=a.get("rubrique","À retenir"),question=a.get("question",""))
        if "choix" in a:
            choices=a["choix"]
            require(isinstance(choices,list) and 2<=len(choices)<=6 and
                    all(isinstance(s,str) and s.strip() for s in choices) and len(set(choices))==len(choices),
                    "prévoir des réponses distinctes")
            require(type(a.get("reponse")) is int and 0<=a["reponse"]<len(choices),"réponse du jeu hors liste")
            row.update(choix=choices,reponse=a["reponse"],question=string(a,"question"))
        links=a.get("liens",[])
        require(all(type(n) is int and 1<=n<=len(plan["pages"]) for n in links),"lien d’analyse invalide")
        row.update(precision=a.get("precision",""),objection=a.get("objection",""),liens=links)
        output.append(row)
    require(output, "renseigner les niveaux du cours")
    return output


def portrait(folder,art,filename,known):
    src=asset(folder,filename)
    if src not in known:
        with Image.open(src) as raw:
            img=ImageOps.exif_transpose(raw).convert("RGB")
            img.thumbnail((1800,2400),Image.Resampling.LANCZOS)
            data=BytesIO()
            img.save(data,"JPEG",quality=92,optimize=True)
        binary=data.getvalue()
        key=hashlib.sha256(binary).hexdigest()[:24]
        path=art/(key+".js")
        if not path.exists():
            encoded=base64.b64encode(binary).decode("ascii")
            path.write_text(f'window.ART["{key}"]="data:image/jpeg;base64,{encoded}";\n',encoding="ascii")
        known[src]=key
    return known[src]


def pictures(folder,art,case,known,pattern):
    require("{s}" in pattern or case.get("commun"), "fournir un dessin par style ou justifier le dessin commun")
    result=[portrait(folder,art,pattern.replace("{s}",str(i)),known) for i in range(1,21)]
    require(len(set(result))==20 or case.get("commun"), "dessins identiques entre styles, préciser la raison dans commun")
    return result


def chapter_list(plan):
    chapters=[]
    number=0
    previous = None
    for i, page in enumerate(plan["pages"], 1):
        # Un niveau peut porter le même titre que la page de sécurité.
        front = page["traitement"] == "paratexte"
        group = (front, page["chapitre"])
        if group != previous:
            if not front:
                number += 1
            chapters.append(dict(number=0 if front else number, start=i, title=page["chapitre"]))
            previous = group
    return chapters


def create_archive(album,path):
    with zipfile.ZipFile(path,"x",compression=zipfile.ZIP_DEFLATED) as z:
        for f in sorted(album.rglob("*")):
            if f.is_file():
                z.write(f,f.relative_to(album).as_posix())
    with zipfile.ZipFile(path) as z:
        require(z.testzip() is None,"archive corrompue")


DEFAULT_RETURN = "../../../../index.html"


def return_link(path):
    require(isinstance(path, str) and re.fullmatch(r"(?:(?:\.\.?|[A-Za-z0-9_-]+)/)*[A-Za-z0-9_.-]+\.html?", path),
            "--retour attend un chemin relatif vers une page HTML")
    return path


def publish_data(plan,folder,album,distribution,young,warnings,retour=DEFAULT_RETURN):
    profile=read(ASSETS/"profil.json")
    default=profile["jeunesse" if young else "adulte"].copy()
    default.update(plan.get("reglages",{}))
    for k in ("s","l","m","o","e"):
        require(type(default[k]) is int and default[k] in (range(1,21) if k in ("s","l") else range(4)),f"réglage incorrect {k}")
    count=len(plan["pages"])
    require(count>=2,"la liseuse à deux pages exige au moins deux planches")
    peek=plan.get("extrait",min(5,count-1))
    require(type(peek) is int and 1<=peek<count,"double page d’aperçu incorrecte")
    require("Z" in plan["roles"],"réserver le rôle Z à la narration")
    catalog=[dict(id=t["id"],name=t["dessin"],layout=t["decoupage"],colors=t["palette"],
                  preset=t["reglages"],art=t["dessin"],pace=t["decoupage"]) for t in profile["themes"]]
    (album/"catalog.js").write_text("window.EDITIONS="+js(catalog)+";\n",encoding="utf-8")
    book={k:plan[k] for k in ("titre","public","progression","id","credits")}
    book.update(rubrique=plan.get("rubrique",""),roles={k:v["nom"] for k,v in plan["roles"].items()},voix=distribution["voix"],
                jeune=young,defaut=default,auteur=string(plan,"auteur"),resume=string(plan,"resume"),
                extrait=peek,analyse=readings(plan),retour=retour,exemples={},
                sons={"paper":"Page"},pages=[],chapters=chapter_list(plan))
    art=album/"art"
    art.mkdir()
    sfx=album/"sfx"
    sfx.mkdir()
    known,known_sounds={},{}
    def sound(path,ambient=False):
        if not path:
            return ""
        src=asset(folder,path)
        pair=(src,ambient)
        if pair not in known_sounds:
            num=len(known_sounds)+1
            key=("amb" if ambient else "fx")+str(num)
            known_sounds[pair]=key
            book["sons"][key]=("Ambiance " if ambient else "Effet ")+str(num)
            ffmpeg("-i",src,"-ar",24000,"-ac",1,"-c:a","pcm_s16le",sfx/(key+".wav"))
        return known_sounds[pair]
    for n,page in enumerate(plan["pages"],1):
        try:
            timings=distribution["pages"][n-1]
            record=dict(ambiance=sound(page.get("ambiance"),True),panels=[],cues=[],
                        plans=[layout(page,i) for i in range(1,21)])
            for case in page["cases"]:
                pattern=case.get("dessins","dessins/{s}/"+case["image"])
                center=case.get("centre",[.5,.5])
                require(len(center)==2 and all(0<=v<=1 for v in center),"cadrage incorrect")
                panel=dict(first=len(record["cues"]),centre=center,expressions={},**marks(case))
                panel["images"]=pictures(folder,art,case,known,pattern)
                for level,path in case.get("expressions",{}).items():
                    require(level in ("0","1","2","3"),"niveau d’expression inconnu")
                    panel["expressions"][level]=pictures(folder,art,case,known,path)
                if case.get("commun"):
                    warnings.append(f"p.{n} dessin partagé — {case['commun']}")
                for k,field in (("m","traits"),("o","objets"),("e","signes")):
                    if case.get(field) or (k=="e" and panel["expressions"]):
                        book["exemples"].setdefault(k,min(n,count-1))
                frame=case["cadre"]
                for cue in case["bulles"]:
                    data=timings[len(record["cues"])].copy()
                    data["fx"]=sound(cue.get("son"))
                    if cue["type"]!="silence":
                        x,y,w,h=cue["zone"]
                        rectangle(cue["zone"],rectangle(frame))
                        data["rect"]=normalized([x,y],frame)+[w/frame[2],h/frame[3]]
                        if cue.get("pointe"):
                            data["tip"]=normalized(cue["pointe"],frame)
                    record["cues"].append(data)
                panel["end"]=len(record["cues"])
                record["panels"].append(panel)
            book["pages"].append(record)
        except (ValueError, KeyError, TypeError, OSError) as exc:
            raise ValueError(f"p.{n} — {exc}") from exc
    for key in ("m","o","e"):
        if key not in book["exemples"]:
            warnings.append(f"Aucun exemple pour le réglage {key}")
            book["exemples"][key]=peek
    (album/"album.js").write_text("window.SON={};window.BOOK="+js(book)+";\n",encoding="utf-8")
    install(album,book)
    for i,license_file in enumerate(plan.get("licences",[]),1):
        f=asset(folder,license_file)
        require(f.suffix.lower() in (".txt",".md"), "fournir une licence texte")
        shutil.copyfile(f,album/"licences"/f"source-{i}.txt")


def build(file,target,models,young=False,strict=False,retour=DEFAULT_RETURN):
    retour=return_link(retour)
    file,target,models=map(private,(file,target,models))
    folder=file.parent
    plan=read(file)
    require(not target.exists(),"sortie déjà présente")
    warnings,rows,briefs=audit(plan,read(asset(folder,plan["source"])),folder)
    require(plan.get("edition") in ("adulte","jeunesse"),"indiquer edition adulte ou jeunesse")
    require(young==(plan["edition"]=="jeunesse"),"public incohérent, vérifier --jeunesse")
    target.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as temp:
        tmp=Path(temp)
        stage=tmp/"livraison"
        album=stage/"album"
        album.mkdir(parents=True)
        produce(file,tmp/"voix",models)
        shutil.move(tmp/"voix/audio",album/"audio")
        publish_data(plan,folder,album,read(tmp/"voix/distribution.json"),young,warnings,retour)
        report(stage,warnings,rows,briefs)
        if strict and warnings:
            raise ValueError("\n".join(warnings))
        create_archive(album,stage/(plan["id"]+".zip"))
        stage.rename(target)
    print(f"Collection · {len(plan['pages'])} pages · {len(warnings)} alerte(s) · {target}")


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("scenario")
    p.add_argument("sortie")
    p.add_argument("--modeles",required=True)
    p.add_argument("--jeunesse",action="store_true")
    p.add_argument("--strict",action="store_true")
    p.add_argument("--retour",default=DEFAULT_RETURN,help="chemin relatif vers la page HTML du catalogue")
    args=p.parse_args()
    try:
        build(args.scenario,args.sortie,args.modeles,args.jeunesse,args.strict,args.retour)
    except (OSError,ValueError,TypeError,KeyError,subprocess.CalledProcessError) as err:
        p.error(str(err))

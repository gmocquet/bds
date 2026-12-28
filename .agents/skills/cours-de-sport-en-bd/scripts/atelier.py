#!/usr/bin/env python3
"""Atelier de fabrication. Un dossier de travail privé et un scénario par édition."""
import argparse
import csv
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import zipfile

from bd_core import ID, list_of, require, string, private, write_new, asset
from cours import check_discipline

RESOURCES = Path(__file__).resolve().parents[1] / "assets"
VOICE = {"narration", "pensée", "parole"}


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def audit(plan, source, folder):
    """Le contrôle de présence des repères ne remplace pas la relecture du texte."""
    # Le scénario reste éditable après la génération de la fiche du cours.
    check_discipline(plan)
    require(source.get("discipline") == plan["discipline"], "discipline incohérente avec la source")
    check_discipline(source)
    warnings, rows, briefs, used = [], [], [], set()
    keys = set()
    for part in list_of(source, "sections"):
        key = string(part, "id")
        require(key not in keys, f"repère dupliqué {key}")
        keys.add(key)
    require(ID.fullmatch(string(plan, "id")), "identifiant d’édition invalide")
    for field in ("titre", "public", "style", "decoupage", "credits", "progression"):
        string(plan, field)
    cast = plan.get("roles")
    require(isinstance(cast, dict), "rôles manquants")
    for code in ("Z", "G"):
        require(isinstance(cast.get(code), dict), f"rôle {code} manquant")
    for key, role in cast.items():
        for field in ("nom", "modele", "portrait", "voix"):
            string(role, field)
    signatures = set()
    for code, role in cast.items():
        sig = (role["modele"], role.get("locuteur"), role.get("debit", 1))
        if sig in signatures:
            warnings.append(f"Rôle {code} avec le même profil vocal qu’un autre rôle")
        signatures.add(sig)
    traitements = source.get("traitements", ["paratexte","objectif","démonstration","exercice","bilan"])
    require(isinstance(traitements,list) and all(isinstance(t,str) and t.strip() for t in traitements),
            "traitements attendus sous forme de liste")
    layouts = []
    for n, page in enumerate(list_of(plan, "pages"), 1):
        segment = string(page, "section")
        require(segment in keys or segment == "hors-texte", f"p.{n} repère inconnu {segment}")
        used.add(segment)
        link = string(page, "traitement")
        require(link in traitements,
                f"p.{n} traitement non reconnu")
        note = string(page, "note")
        chapter = string(page, "chapitre")
        rows.append([n, segment, chapter, link, note])
        cases = list_of(page, "cases")
        layouts.append([c["cadre"] for c in cases])
        if n>2 and layouts[-1]==layouts[-2]==layouts[-3]:
            warnings.append(f"p.{n} même découpage depuis au moins trois pages")
        if page.get("ambiance"):
            asset(folder, page["ambiance"])
        for i, case in enumerate(cases, 1):
            cast_list = case["personnes"]
            require(isinstance(cast_list,list) and set(cast_list)<=cast.keys(),f"p.{n} personnage inconnu")
            people = " · ".join(cast[k]["nom"]+" — "+cast[k]["portrait"] for k in cast_list)
            string(case, "image")
            briefs.append(f"## Planche {n}, case {i}\n\n{plan['style']} · {plan['decoupage']}\n\n"
                          f"{people}\n\n{string(case, 'plan')}\n\n{string(case, 'jeu')}\n\n"
                          f"Fichier attendu — {case['image']}\n")
            for cue in list_of(case, "bulles"):
                kind = string(cue, "type")
                require(kind in VOICE | {"effet","silence"}, f"p.{n} type inconnu {kind}")
                if kind in VOICE:
                    require(cue.get("role") in cast, f"p.{n} rôle absent")
                    string(cue, "direction")
                if kind!="silence":
                    string(cue, "texte")
                    require("zone" in cue, f"p.{n} position de bulle absente")
                if cue.get("son"):
                    asset(folder, cue["son"])
                if cue.get("prise"):
                    asset(folder, cue["prise"])
    for part in source["sections"]:
        key = part["id"]
        if key not in used:
            require(part.get("omission","").strip(), f"{key} absent de la BD, justifier ou rétablir")
            rows.append(["", key, "", "omission", part["omission"]])
        else:
            require(not part.get("omission","").strip(), f"{key} déclaré omis et présent à la fois")
    for topic in plan.get("analyse", []):
        for key in ("titre", "texte", "source"):
            string(topic, key)
        links = topic.get("liens", [])
        require(isinstance(links, list) and all(type(n) is int and 1 <= n <= len(plan["pages"])
                for n in [topic.get("page"), *links]), "renvoi hors du cours")
    return warnings, rows, briefs


def report(stage, warnings, rows, briefs):
    write_new(stage / "alertes.json", warnings)
    (stage / "plans.md").write_text("# Carnet de réalisation\n\n"+"\n".join(briefs), encoding="utf-8")
    with (stage / "correspondance.csv").open("w",encoding="utf-8-sig",newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["Planche","Source","Chapitre","Traitement","Décision"])
        for row in rows:
            writer.writerow(["'"+str(x) if str(x).startswith(("=","+","-","@")) else x for x in row])


def pack(album, stage, plan, pages):
    public = {key:plan[key] for key in ("titre","public","progression","credits")}
    public["pages"] = pages
    public["roles"] = {k:v["nom"] for k,v in plan["roles"].items()}
    public["analyse"] = plan.get("analyse", [])
    public["rubrique"] = plan.get("rubrique", "Niveaux")
    (album / "donnees.js").write_text("window.ALBUM = "+json.dumps(public, ensure_ascii=False)+";\n", encoding="utf-8")
    for filename in ("index.html","apercu.html","lecteur.js","lecteur.css"):
        shutil.copyfile(RESOURCES / "lecteur" / filename, album / filename)
    archive = stage / (plan["id"]+".zip")
    with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED) as z:
        for file in sorted(album.rglob("*")):
            if file.is_file():
                z.write(file, file.relative_to(album))
    with zipfile.ZipFile(archive) as z:
        require(z.testzip() is None, "archive endommagée")


def build(action, file, target, models=None, font=None, limit=None, strict=False):
    file, target = private(file), private(target)
    folder = file.parent
    plan = read(file)
    require(not target.exists(), f"sortie déjà présente {target}")
    require(limit is None or (action=="planches" and limit>0), "limite réservée aux épreuves de dessin")
    source = read(asset(folder, plan["source"]))
    warnings, rows, briefs = audit(plan, source, folder)
    if action == "edition":
        require(models is not None, "indiquer le dossier local des voix Piper avec --modeles")
        models = private(models)
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as tmp:
        stage = Path(tmp) / "sortie"
        stage.mkdir()
        if action != "audit":
            from planches import contacts, render
            from sons import page_audio
            font = Path(font).expanduser() if font else asset(folder, plan["police"])
            size = plan.get("taille_min",27)
            require(type(size) is int and 24 <= size <= 40, "plancher de lisibilité attendu entre 24 et 40")
            album = stage / "album"
            album.mkdir()
            seen, paths, pages = [], [], []
            cache = private(folder / ".cache-sons")
            if action == "edition":
                cache.mkdir(exist_ok=True)
            for n, page in enumerate(plan["pages"][:limit],1):
                try:
                    image = render(page, folder, font, seen, warnings, size, n)
                    jpg = album / f"p{n:04}.jpg"
                    image.save(jpg, quality=93, subsampling=0, optimize=True)
                    paths.append(jpg)
                    if action == "edition":
                        audio = album / f"p{n:04}.mp3"
                        cues = page_audio(page,plan["roles"],folder,models,cache,audio)
                        pages.append({"image":jpg.name,"audio":audio.name,
                                      "chapitre":page["chapitre"],"bulles":cues})
                except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as err:
                    raise ValueError(f"planche {n} — {err}") from err
            contacts(paths, stage)
            if action == "edition":
                pack(album, stage, plan, pages)
        report(stage, warnings, rows, briefs)
        if strict and warnings:
            raise ValueError("\n".join(warnings))
        stage.rename(target)
    print(f"{action} — {len(warnings)} alerte(s) à relire dans {target}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("init","audit","planches","edition"))
    parser.add_argument("scenario", type=Path)
    parser.add_argument("sortie", type=Path, nargs="?")
    parser.add_argument("--modeles",type=Path)
    parser.add_argument("--police",type=Path)
    parser.add_argument("--limite",type=int)
    parser.add_argument("--strict",action="store_true")
    args = parser.parse_args()
    try:
        if args.action=="init":
            require(args.sortie is None, "init attend un chemin de scénario")
            write_new(args.scenario, read(RESOURCES / "scenario.json"))
        else:
            require(args.sortie is not None, "indiquer un nouveau dossier de sortie")
            build(args.action,args.scenario,args.sortie,args.modeles,args.police,args.limite,args.strict)
    except (ValueError, OSError, KeyError, TypeError, ImportError) as e:
        parser.error(str(e))


if __name__=="__main__":
    main()

#!/usr/bin/env python3
"""Transformer une progression sportive documentée en scénario éditable pour le skill bd."""
import argparse
from copy import deepcopy
import json
from pathlib import Path
import sys
import tempfile

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE.parent / "bd" / "scripts"))
from bd_core import ID, list_of, private, require, string, write_new


AGE_ADULTES = 13  # Règle de ce projet, distincte des critères techniques de l’école.
QUESTION = "Quel âge aura l’enfant au moment du cours de snowboard (en années révolues) ?"


def snowboard():
    return json.loads((BASE / "assets/snowboard-esf.json").read_text(encoding="utf-8"))


def parcours(age):
    require(type(age) is int and age > 0, QUESTION)
    return "enfants" if age < AGE_ADULTES else "adultes"


def template(snow=False, age=None):
    data = json.loads((BASE / "assets/cours.json").read_text(encoding="utf-8"))
    if not snow:
        require(age is None, "--age s’utilise avec --snowboard")
        return data

    group = parcours(age)
    source = snowboard()
    # On ne conserve que le parcours. Le même intitulé peut exister dans les deux groupes.
    level = data["niveaux"][0]
    data.update(
        discipline="snowboard",
        parcours=group,
        referentiel=source["referentiel"],
        edition="jeunesse" if group == "enfants" else "adulte",
        public="Snowboard " + group,
        slug="niveaux-esf-" + group,
        titre="Snowboard " + group + " · Les niveaux de l’ESF",
        niveaux=[{**deepcopy(level), **n} for n in source["parcours"][group]],
    )
    return data


def check_group(course):
    if "parcours" not in course:
        if course.get("discipline") == "snowboard":
            ref = course.get("referentiel", {})
            preset = snowboard()["referentiel"]
            uses_esf = (ref.get("source") == preset["source"]
                        or "esf" in str(ref.get("nom", "")).casefold().split()
                        or course.get("slug", "").startswith("niveaux-esf-"))
            require(not uses_esf, "Parcours ESF manquant. Reprendre init --snowboard avec l’âge à la date du cours.")
        return
    group = course["parcours"]
    groups = snowboard()["parcours"]
    require(course["discipline"] == "snowboard" and group in groups, "parcours snowboard inconnu")
    expected = "jeunesse" if group == "enfants" else "adulte"
    require(course.get("edition") == expected, "édition incohérente avec le parcours snowboard")
    allowed = {n["id"]: n["nom"] for n in groups[group]}
    for level in list_of(course, "niveaux"):
        require(level.get("id") in allowed and allowed[level["id"]] == level.get("nom"),
                f"niveau absent du parcours snowboard {group}")


def fields(data, keys, context):
    for k in keys.split():
        require(isinstance(data.get(k),str) and data[k].strip(), f"{context} — renseigner {k}")


def prepare(course):
    check_group(course)
    fields(course, "discipline slug titre auteur public objectif materiel securite arret credits style decoupage", "cours")
    for field in ("discipline", "slug"):
        require(ID.fullmatch(course[field]), f"{field} doit être un identifiant sans espace")
    edition = string(course, "edition")
    require(edition in ("adulte","jeunesse"),"édition inconnue")
    uid = f"sport-{course['discipline']}-{course['slug']}-{edition}"
    for code in ("Z","G"):
        fields(course["roles"][code], "nom modele portrait voix", f"rôle {code}")
    ref=course["referentiel"]
    fields(ref,"type nom","référentiel")
    require(ref["type"] in ("officiel","personnel","libre"),"type de référentiel inconnu")
    if ref["type"]=="officiel":
        fields(ref,"version source","référentiel officiel")
    citation=" · ".join(str(item) for item in (ref["nom"],ref.get("version"),ref.get("source")) if item)
    if ref["type"]!="officiel":
        citation=("Progression personnelle" if ref["type"]=="personnel" else "Progression pédagogique libre")+" · "+citation
    sections, pages, topics = [], [], []
    source = {"sections":sections, "traitements":["paratexte","sécurité","objectif","démonstration","exercice","bilan"]}
    plan = {key:course[key] for key in ("titre","auteur","public","style","decoupage","edition","credits","roles")}
    plan.update(id=uid,progression=uid+".place",source="source.json",police="police.ttf",
                rubrique="Niveaux",resume=course["objectif"],pages=pages,analyse=topics)
    plan["credits"]+="\n"+citation
    for key in ("licences","reglages"):
        if key in course:
            plan[key]=course[key]

    def card(code,chapter,phase,goal,panels,reference):
        sections.append({"id":code,"titre":goal,"repere":reference})
        cases=[]
        for i,(label,description,line) in enumerate(panels):
            # Esquisse à recomposer après validation du geste et des dessins.
            h=1580//len(panels)
            y=10+i*h
            caption=phase=="paratexte" or label in ("Sécurité","Arrêt","Bilan","Objectif","Conditions")
            cue={"type":"narration" if caption else "parole","role":"Z" if caption else "G",
                 "texte":line,"zone":[40,y+24,920,min(h-50,210)],
                 "direction":"Articuler la consigne et laisser un temps pour observer le geste.",
                 "pause":.7 if caption else 1.1}
            cases.append({"image":f"{code.lower()}-{i+1}.jpg","cadre":[10,y,980,h-10],
                          "personnes":[] if caption else ["G"],"plan":label+" · "+description,
                          "jeu":goal,"bulles":[cue]})
        pages.append({"section":code,"chapitre":chapter,"traitement":phase,"note":goal,"cases":cases})
        return len(pages)

    card("INTRO","Couverture","paratexte",course["objectif"],
         [("Objectif","Vue générale de la discipline",course["titre"])],citation)
    card("PRE","Avant de commencer","sécurité",course["objectif"],
         [("Sécurité","Montrer les protections et l’environnement",course["materiel"]),
          ("Sécurité","Montrer la zone de pratique et ses limites",course["securite"]),
          ("Arrêt","Montrer un arrêt de la pratique en sécurité",course["arret"])],citation)
    ids, names = set(),set()
    for level in list_of(course,"niveaux"):
        fields(level,"id nom entree objectif terrain limites","niveau")
        key,name=level["id"],level["nom"]
        require(ID.fullmatch(key) and key not in ids and name.casefold() not in names,
                "identifiant ou intitulé de niveau invalide ou en double")
        ids.add(key)
        names.add(name.casefold())
        loc=level.get("repere","")
        if ref["type"]=="officiel":
            require(isinstance(loc,str) and loc.strip(),f"{name} — préciser la référence du niveau")
        ref_level=" · ".join(x for x in (citation,loc) if x)
        start=card("N-"+key,name,"objectif",level["objectif"],
            [("Départ","Ce qui est déjà acquis à l’entrée du niveau",level["entree"]),
             ("Conditions","Montrer le terrain et les conditions de pratique",level["terrain"]),
             ("Objectif","Ce que le pratiquant saura faire en fin de niveau",level["objectif"])],ref_level)
        overview=dict(rubrique=name,titre="En entrant dans ce niveau",question=level["objectif"],
                      texte=" · ".join(level[k] for k in ("entree","terrain","limites")),page=start,
                      source=ref_level,liens=[])
        topics.append(overview)
        checklist=[]
        for j,ex in enumerate(list_of(level,"attendus"),1):
            context=f"{name}, attendu {j}"
            fields(ex,"competence conditions depart geste arrivee erreur correction critere",context)
            nature=string(ex,"nature")
            labels={"entree":"Prérequis","objectif":"Objectif du cours","evaluation":"Critère d’évaluation","pedagogie":"Conseil pédagogique"}
            require(nature in labels,context+" — préciser la nature de l’attendu")
            seen=list_of(ex,"observables")
            require(all(isinstance(item,str) and item.strip() for item in seen),context+" — repère visuel vide")
            markers=" · ".join(seen)
            origin=ex.get("repere")
            if ref["type"]=="officiel" and nature!="pedagogie":
                require(isinstance(origin,str) and origin.strip(),context+" — préciser la référence de l’attendu")
            reference=" · ".join(x for x in (citation,origin) if x)
            if nature=="pedagogie":
                reference="Proposition pédagogique, distincte du référentiel"
            step=card(f"A-{j}-{key}",name,"démonstration",labels[nature]+" — "+ex["competence"],
                [("Départ",ex["conditions"],ex["depart"]),
                 ("Geste",markers,ex["geste"]),
                 ("Arrivée","Conserver le point de vue et la latéralité de la case précédente",ex["arrivee"])],reference)
            overview["liens"].append(step)
            plan.setdefault("extrait",step)
            review=card(f"R-{j}-{key}",name,"exercice",ex["critere"],
                 [("Correction","Montrer uniquement la correction. Erreur à reconnaître — "+ex["erreur"],ex["correction"]),
                  ("Bilan",markers,ex["critere"])],reference)
            summary=" · ".join([ex["conditions"],markers,ex["critere"]])
            if ex.get("exercice"):
                summary+=" · Exercice proposé — "+ex["exercice"]
            topics.append(dict(rubrique=name,titre=ex["competence"],question=labels[nature]+" · Que peut-on observer ?",
                               texte=summary,precision="Erreur courante et correction",objection=ex["erreur"]+" → "+ex["correction"],
                               page=step,liens=[review],source=reference))
            checklist.append(labels[nature]+" — "+ex["critere"])
        finish=card("B-"+key,name,"bilan",level["objectif"],
                    [("Bilan","Faire apparaître la limite du niveau et le moment de s’arrêter",level["limites"])],
                    ref_level)
        topics.append(dict(rubrique=name,titre="Bilan du niveau",question="Qu’est-ce que je sais déjà faire ?",
                           texte=" • ".join(checklist)+(" · Pour la suite — "+level["suite"] if level.get("suite") else ""),
                           page=finish,liens=[start],source=ref_level))
    images = [c["image"].casefold() for p in pages for c in p["cases"]]
    require(len(set(images)) == len(images), "nom de dessin en double")
    require(len({s["id"] for s in sections}) == len(sections), "repère de planche en double")
    return source, plan


def build(path, output):
    path, output=private(path), private(output)
    require(not output.exists(), "sortie déjà présente")
    source, plan=prepare(json.loads(path.read_text(encoding="utf-8")))
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        folder=Path(tmp)/"scenario"
        write_new(folder/"source.json",source)
        write_new(folder/"scenario.json",plan)
        folder.rename(output)
    print(f"{len(plan['pages'])} planches à relire et illustrer · {output}")


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    sub=cli.add_subparsers(dest="action",required=True)
    init=sub.add_parser("init")
    init.add_argument("fichier")
    init.add_argument("--snowboard",action="store_true",help="choisir le parcours ESF Méribel selon l’âge")
    init.add_argument("--age",type=int,help="âge en années révolues à la date du cours")
    builder=sub.add_parser("build")
    builder.add_argument("fichier")
    builder.add_argument("sortie")
    args=cli.parse_args()
    try:
        if args.action=="init":
            if args.snowboard and args.age is None:
                try:
                    args.age = int(input(QUESTION + " "))
                except (ValueError, EOFError):
                    cli.error(QUESTION + " Fournir un nombre entier avec --age.")
            write_new(args.fichier,template(args.snowboard,args.age))
        else:
            build(args.fichier,args.sortie)
    except (ValueError,TypeError,KeyError,OSError) as exc:
        cli.error(str(exc))

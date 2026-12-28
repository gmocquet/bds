#!/usr/bin/env python3
"""Transformer une progression sportive documentée en scénario de cours illustré."""
import argparse
from copy import deepcopy
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import unquote
import tempfile

from bd_core import ROOT, ID, list_of, private, require, string, write_new

BASE = Path(__file__).resolve().parents[1]
AGE_ADULTES = 13  # Règle de ce projet, distincte des critères techniques de l’école.
QUESTION = "Quel âge aura la personne au moment du cours de snowboard, en années révolues ?"


def snowboard():
    return json.loads((BASE / "assets/snowboard-esf.json").read_text(encoding="utf-8"))


def parcours(age):
    require(type(age) is int and age > 0, QUESTION)
    return "enfants" if age < AGE_ADULTES else "adultes"


def template(snow=False, age=None, group=None):
    data = json.loads((BASE / "assets/cours.json").read_text(encoding="utf-8"))
    if not snow:
        require(age is None and group is None, "--age et --parcours s’utilisent avec --snowboard")
        return data

    require(group in (None, "enfants", "adultes"), "parcours snowboard inconnu")
    if age is not None or group != "adultes":
        derived = parcours(age)
        require(group is None or group == derived, "âge incompatible avec le parcours demandé")
        group = derived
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


def words(value):
    ascii_text = unicodedata.normalize("NFKD", unquote(value).casefold())
    return re.findall(r"[a-z0-9]+", "".join(c for c in ascii_text if not unicodedata.combining(c)))


def check_discipline(course):
    """Contrôler les déclarations, les chemins et les noms de disciplines connus."""
    fields(course, "discipline", "cours")
    discipline = course["discipline"]
    require(ID.fullmatch(discipline), "discipline doit être un identifiant unique sans espace")
    # Ces termes amorcent le repérage avant la création du premier dossier.
    # Le catalogue enrichit le contrôle sans restreindre les sports acceptés.
    known = {"snowboard", "hockey", "ski", "tennis", "football", "basketball",
             "natation", "escalade", "cyclisme", "judo", "rugby", "athletisme"}
    base = ROOT / "bds" / "sports"
    if base.is_dir():
        known.update(p.name for p in base.iterdir() if p.is_dir() and ID.fullmatch(p.name))
    expected = " " + " ".join(words(discipline)) + " "
    excluded = {" " + " ".join(words(name)) + " " for name in known}
    mentioned = {term for term in excluded if term in expected}
    require(len(mentioned) < 2 or any(term == expected for term in mentioned),
            "une seule discipline par cours")
    excluded -= mentioned

    def walk(value, path):
        if isinstance(value, dict):
            for key, child in value.items():
                if key in ("discipline", "sport"):
                    require(child == discipline, f"{path}.{key} — discipline incohérente")
                require(key not in ("sports", "disciplines"),
                        f"{path}.{key} — une seule discipline par cours")
                walk(child, f"{path}.{key}")
        elif isinstance(value, list):
            for i, child in enumerate(value):
                walk(child, f"{path}[{i}]")
        elif isinstance(value, str):
            text = " " + " ".join(words(value)) + " "
            for term in sorted(excluded):
                require(term not in text, f"{path} — autre discipline mentionnée ({term.strip()})")
    walk(course, "cours")


def check_group(course):
    if "parcours" not in course:
        if course.get("discipline") == "snowboard":
            ref = course.get("referentiel")
            require(isinstance(ref, dict), "référentiel manquant")
            preset = snowboard()["referentiel"]
            uses_esf = (ref.get("source") == preset["source"]
                        or "esf" in str(ref.get("nom", "")).casefold().split()
                        or str(course.get("slug", "")).startswith("niveaux-esf-"))
            require(not uses_esf, "Parcours ESF manquant. Reprendre init --snowboard avec l’âge à la date du cours ou --parcours adultes.")
        return
    group = course["parcours"]
    groups = snowboard()["parcours"]
    require(course["discipline"] == "snowboard" and isinstance(group, str) and group in groups, "parcours snowboard inconnu")
    expected = "jeunesse" if group == "enfants" else "adulte"
    require(course.get("edition") == expected, "édition incohérente avec le parcours snowboard")
    opposite = {"adultes", "adulte"} if group == "enfants" else {"enfants", "enfant", "jeunesse"}
    for field in ("public", "titre", "slug"):
        require(not opposite.intersection(words(str(course.get(field) or ""))),
                f"{field} incohérent avec le parcours snowboard {group}")
    allowed = {n["id"]: n for n in groups[group]}
    for level in list_of(course, "niveaux"):
        fields(level, "id nom", "niveau")
        require(level.get("id") in allowed and allowed[level["id"]]["nom"] == level.get("nom"),
                f"niveau absent du parcours snowboard {group}")
        require(level.get("fiche") == allowed[level["id"]]["fiche"],
                f"fiche incohérente avec le parcours snowboard {group}")


def fields(data, keys, context):
    require(isinstance(data, dict), f"{context} — objet manquant ou invalide")
    for k in keys.split():
        require(isinstance(data.get(k),str) and data[k].strip(), f"{context} — renseigner {k}")


def prepare(course):
    check_discipline(course)
    check_group(course)
    fields(course, "slug titre auteur public objectif materiel securite arret credits style decoupage", "cours")
    require(ID.fullmatch(course["slug"]), "slug doit être un identifiant sans espace")
    edition = string(course, "edition")
    require(edition in ("adulte","jeunesse"),"édition inconnue")
    uid = f"sport-{course['discipline']}-{course['slug']}-{edition}"
    # Le point sépare sans ambiguïté les identifiants qui contiennent des tirets.
    progression = f"sport.{course['discipline']}.{course['slug']}.{edition}.place"
    roles = course.get("roles")
    require(isinstance(roles, dict), "rôles manquants — définir la narration Z et le guide G")
    for code in ("Z","G"):
        fields(roles.get(code), "nom modele portrait voix", f"rôle {code}")
    ref=course.get("referentiel")
    fields(ref,"type nom","référentiel")
    require(ref["type"] in ("officiel","personnel","libre"),"type de référentiel inconnu")
    if ref["type"]=="officiel":
        fields(ref,"version source","référentiel officiel")
    # Le catalogue général de l’école couvre plusieurs sports. Seules les
    # fiches du parcours retenu figurent dans les contenus destinés au lecteur.
    origin = None if course.get("parcours") else ref.get("source")
    citation=" · ".join(str(item) for item in (ref["nom"],ref.get("version"),origin) if item)
    if ref["type"]!="officiel":
        citation=("Progression personnelle" if ref["type"]=="personnel" else "Progression pédagogique libre")+" · "+citation
    sections, pages, topics = [], [], []
    source = {"discipline":course["discipline"], "sections":sections, "traitements":["paratexte","objectif","démonstration","exercice","bilan"]}
    plan = {key:course[key] for key in ("discipline","titre","auteur","public","style","decoupage","edition","credits","roles")}
    plan.update(id=uid,progression=progression,source="source.json",police="police.ttf",
                rubrique="Niveaux",resume=course["objectif"],pages=pages,analyse=topics)
    plan["credits"]+="\n"+citation
    if "parcours" in course:
        for level in course["niveaux"]:
            plan["credits"]+="\n"+level["nom"]+" · "+level["fiche"]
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
    card("PRE","Avant de commencer","paratexte","Matériel, précautions et arrêt de la pratique",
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
        level_ref=" · ".join(x for x in (citation,level.get("fiche")) if x)
        ref_level=" · ".join(x for x in (level_ref,loc) if x)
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
            reference=" · ".join(x for x in (level_ref,origin) if x)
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
    init.add_argument("--parcours", choices=("enfants", "adultes"),
                      help="adultes dispense de demander un âge, enfants utilise l’âge au cours")
    init.add_argument("--age",type=int,help="âge en années révolues à la date du cours")
    builder=sub.add_parser("build")
    builder.add_argument("fichier")
    builder.add_argument("sortie")
    args=cli.parse_args()
    try:
        if args.action=="init":
            if args.snowboard and args.age is None and args.parcours != "adultes":
                try:
                    args.age = int(input(QUESTION + " "))
                except (ValueError, EOFError):
                    cli.error(QUESTION + " Fournir un nombre entier avec --age.")
            write_new(args.fichier,template(args.snowboard,args.age,args.parcours))
        else:
            build(args.fichier,args.sortie)
    except (ValueError,TypeError,KeyError,OSError) as exc:
        cli.error(str(exc))

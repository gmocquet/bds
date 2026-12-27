"""Créer deux éditions inédites dans le répertoire temporaire de recette."""
import json
import os
from pathlib import Path
import shutil
import sys
import zipfile
from PIL import Image, ImageDraw

SKILL=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(SKILL/"scripts"))
from collection import build, return_link
from famille import bundle
from bd_core import private, write_new
from atelier import read


def sample(root, young):
    kind="jeunesse" if young else "adulte"
    folder=root/kind
    folder.mkdir()
    write_new(folder/"source.json",{"sections":[{"id":"S001"}]})
    plan=read(SKILL/"assets/scenario.json")
    plan.update(edition=kind,public="Dès 7 ans" if young else "Adulte",
                id="exemple-"+kind,progression="essai."+kind+".place")
    if young:
        plan.update(titre="La fenêtre jaune")
        plan["analyse"].append(dict(titre="La lumière",rubrique="À retenir",page=1,
            texte="La lampe est dans la fenêtre. Que vois-tu de chez toi ?",source="Album d’essai",
            question="Qu’est-ce qui brille ?",choix=["Une lune","Une lampe","Une étoile"],reponse=1))
        plan["pages"][0]["cases"][0]["bulles"][0]["texte"]="Il fait nuit. Une lampe brille."
    else:
        plan["rubrique"]="Niveaux"
        plan["analyse"][0].update(rubrique="Observation", precision="Détail à vérifier", objection="Contrechamp")
        plan["roles"]["M"]["alternatives"]=[dict(libelle="Autre lecture",debit=.76)]
    for i,filename in enumerate(("rue.jpg","main.jpg","seuil.jpg")):
        for style in range(1,21):
            out=folder/"dessins"/str(style)
            out.mkdir(parents=True,exist_ok=True)
            pic=Image.new("RGB",(300,480),(8+style*3,40+i*18,70+style*4))
            pen=ImageDraw.Draw(pic)
            x=55+style*4
            pen.rectangle((x,135,x+70,230+17*i),fill="#f7be62")
            pen.line((x+35,135,x+35,230+17*i),fill="#171a22",width=4)
            pic.save(out/filename)
    plan["pages"]=[plan["pages"][0],*plan["pages"][1:]*3]
    for i,p in enumerate(plan["pages"]):
        if i==0:
            p.update(chapitre="Couverture",traitement="paratexte",section="hors-texte")
    write_new(folder/"scenario.json",plan)
    result=folder/"resultat"
    kw={"retour":"../accueil.html"} if young else {}
    build(folder/"scenario.json",result,Path(os.environ["MODELES_TEST"]),young,**kw)
    dest=root/("seul-"+kind)
    with zipfile.ZipFile(result/(plan["id"]+".zip")) as z:
        assert not any(n.endswith((".onnx",".epub",".json",".py")) for n in z.namelist())
        z.extractall(dest)
    book=json.loads((dest/"album.js").read_text(encoding="utf-8").split("window.BOOK=",1)[1].strip().rstrip(";"))
    assert book["retour"]==("../accueil.html" if young else "../../../../index.html")
    for name in ("index.html","album.js","catalog.js","liseuse.js","interface.js","studio.js","export-pdf.js"):
        text=(dest/name).read_text(encoding="utf8")
        for banned in ("mondes4.","Bernard","Lenina","Le Meilleur des mondes","Enfant.zip","Huxley","cerf-volant","Londres","La Réserve"):
            assert banned not in text, (name,banned)
    print("Album autonome",kind,"sans références à l’œuvre précédente")


if __name__=="__main__":
    for invalid in ("javascript:alert(1)", "//example.org/index.html", "/index.html", "page.js", "../"):
        try:
            return_link(invalid)
        except ValueError:
            continue
        raise AssertionError(invalid)
    root=private(os.environ["ESSAI_COLLECTION"])
    root.mkdir()
    sample(root,False)
    sample(root,True)
    bundle(root/"seul-adulte",root/"seul-jeunesse",root/"double")
    with zipfile.ZipFile(root/"double/Pack-famille.zip") as z:
        z.extractall(root/"pack")
    assert "choix-public" not in (root/"seul-jeunesse/index.html").read_text()

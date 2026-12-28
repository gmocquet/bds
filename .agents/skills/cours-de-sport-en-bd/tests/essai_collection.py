"""Créer deux éditions inédites dans le répertoire temporaire de recette."""
import json
import os
from pathlib import Path
import sys
import zipfile
from PIL import Image, ImageDraw

SKILL=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(SKILL/"scripts"))
from collection import build, return_link
from cours import prepare
from niveaux import fixture
from bd_core import private, write_new
from bilan_bd import inspect


def sample(root, young):
    kind="jeunesse" if young else "adulte"
    folder=root/kind
    folder.mkdir()
    course=fixture()
    course.update(edition=kind, public="Enfants" if young else "Adultes", titre="Repères")
    course["niveaux"]=course["niveaux"][:1]
    course["niveaux"][0]["nom"]="Observation"
    course["roles"]["G"].update(modele="fr_FR-siwis-medium.onnx",debit=1.05)
    source,plan=prepare(course)
    write_new(folder/"source.json",source)
    if young:
        plan["analyse"][-1].update(question="Quelle forme as-tu vue ?",
                                    choix=["Un cercle","Un rectangle","Un triangle"],reponse=1)
    else:
        plan["roles"]["G"]["alternatives"]=[dict(libelle="Autre lecture",debit=.76)]
    # La correction comporte deux cases et des exemples des trois effets.
    plan["pages"][4]["cases"][0].update(traits=[[500,450,560,420]],
                                         objets=[[230,540,290,560]],signes=[[690,420,"?"]])
    filenames=[case["image"] for page in plan["pages"] for case in page["cases"]]
    for i,filename in enumerate(filenames):
        for style in range(1,21):
            out=folder/"dessins"/str(style)
            out.mkdir(parents=True,exist_ok=True)
            pic=Image.new("RGB",(300,480),(8+style*3,40+i*12,70+style*4))
            pen=ImageDraw.Draw(pic)
            x=55+style*4
            pen.rectangle((x,135,x+70,230+10*i),fill="#f7be62")
            pen.line((x+35,135,x+35,230+10*i),fill="#171a22",width=4)
            pic.save(out/filename)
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
    assert [chapter["number"] for chapter in book["chapters"]]==[0,0,1]
    assert inspect(dest/"album.js")["chapitres"]==1
    assert book["analyse"][1]["liens"]==[5]
    for file in [*dest.glob("*.html"), *dest.glob("*.js")]:
        text=file.read_text(encoding="utf8")
        for banned in ("mondes4.","Bernard","Lenina","Le Meilleur des mondes","Enfant.zip","Huxley","cerf-volant","Londres","La Réserve"):
            assert banned not in text, (file.name,banned)
    print("Cours autonome",kind,"sans références à une œuvre précédente")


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

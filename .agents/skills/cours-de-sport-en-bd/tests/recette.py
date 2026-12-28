"""Recette locale. Le test sonore accepte un modèle français déjà téléchargé."""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from zipfile import ZipFile
from PIL import Image, ImageDraw

SKILL=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(SKILL / "scripts"))
from bd_core import ROOT, write_new, private
from atelier import build, read
from distributions import produce


class Recette(unittest.TestCase):
    def setUp(self):
        area=tempfile.TemporaryDirectory()
        self.addCleanup(area.cleanup)
        self.folder=Path(area.name)
        ref={"discipline":"essai","sections":[{"id":"S001","titre":"Observation"}]}
        write_new(self.folder/"source.json",ref)
        self.plan=read(SKILL/"assets/scenario.json")
        self.scenario=self.folder/"scenario.json"
        self.font=Path(os.environ.get("POLICE_TEST","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
        for i,k in enumerate(("vue","depart","arrivee")):
            img=Image.new("RGB",(1000,1600), "#1b3750")
            draw=ImageDraw.Draw(img)
            draw.rectangle((50+i*250,400,230+i*250,1080),"#ffba61")
            img.save(self.folder/(k+".jpg"))

    def run_mode(self,action,**kw):
        self.scenario.write_text(json.dumps(self.plan))
        build(action,self.scenario,self.folder/action,font=self.font,**kw)

    def test_sans_ecrasement(self):
        self.run_mode("audit")
        with self.assertRaisesRegex(ValueError,"déjà présente"):
            self.run_mode("audit")
        with self.assertRaises(ValueError):
            private(ROOT/"secret.json")

    def test_trous(self):
        for p in self.plan["pages"]:
            p["section"]="hors-texte"
        with self.assertRaisesRegex(ValueError,"absent de la BD"):
            self.run_mode("audit")

    def test_relecture_apres_modification_du_scenario(self):
        self.plan["discipline"]="autre"
        with self.assertRaisesRegex(ValueError,"discipline incohérente"):
            self.run_mode("audit")
        self.plan["discipline"]="essai"
        self.plan["analyse"][0]["texte"]="Un exemple de hockey"
        with self.assertRaisesRegex(ValueError,"autre discipline"):
            self.run_mode("audit")
        self.plan["analyse"][0]["texte"]="Un exemple"
        self.plan["analyse"][0]["liens"]=[3]
        with self.assertRaisesRegex(ValueError,"renvoi hors du cours"):
            self.run_mode("audit")

    def test_role(self):
        self.plan["pages"][0]["cases"][0]["bulles"][0]["role"]="X"
        with self.assertRaisesRegex(ValueError,"rôle absent"):
            self.run_mode("audit")

    def test_bulle(self):
        self.plan["pages"][0]["cases"][0]["bulles"][0]["zone"]=[40,50,53,60]
        with self.assertRaisesRegex(ValueError,"bulle trop petite"):
            self.run_mode("planches")

    def test_duplicata(self):
        self.plan["pages"][1]["cases"][0]["image"]="vue.jpg"
        self.run_mode("planches")
        self.assertIn("ressemble",str(read(self.folder/"planches/alertes.json")))
        self.assertTrue((self.folder/"planches/serie-0001.jpg").is_file())

    def test_son_manquant(self):
        self.plan["pages"][0]["ambiance"]="absent.wav"
        with self.assertRaisesRegex(ValueError,"ressource manquante"):
            self.run_mode("audit")

    @unittest.skipUnless(os.environ.get("MODELES_TEST"),"voix locales facultatives")
    def test_variantes(self):
        models=Path(os.environ["MODELES_TEST"])
        self.plan["roles"]["G"]["alternatives"]=[{"debit":.82,"libelle":"Essai B"}]
        self.scenario.write_text(json.dumps(self.plan))
        dest=self.folder/"variantes"
        produce(self.scenario,dest,models)
        manifest=read(dest/"distribution.json")
        self.assertEqual(len(manifest["voix"]["G"]),2)
        rows=json.loads((dest/"audio/2.js").read_text().split("=",1)[1].strip().rstrip(";"))
        self.assertEqual([len(x) for x in rows],[2,2,1])
        self.assertNotEqual(rows[0][0],rows[0][1])
        data=b"".join(base64.b64decode(row[-1]) for row in rows)
        p=self.folder/"concat.mp3"
        p.write_bytes(data)
        secs=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
                                           "-of","csv=p=0",str(p)]))
        self.assertAlmostEqual(secs,sum(c["d"][-1] for c in manifest["pages"][1]),delta=.06)

    @unittest.skipUnless(os.environ.get("MODELES_TEST"),"voix locales facultatives")
    def test_edition(self):
        models=Path(os.environ["MODELES_TEST"])
        subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=280:duration=0.25",
                        str(self.folder/"son.wav")],check=True)
        self.plan["pages"][1]["ambiance"]="son.wav"
        self.plan["pages"][1]["cases"][1]["bulles"][0]["son"]="son.wav"
        self.run_mode("edition",models=models)
        z=self.folder/"edition/sport-essai-adulte.zip"
        with ZipFile(z) as archive:
            self.assertIn("p0002.mp3",archive.namelist())
            self.assertFalse(any(name.endswith((".onnx",".epub",".json",".wav")) for name in archive.namelist()))
            info=json.loads(archive.read("donnees.js").decode().split("=",1)[1].strip().rstrip(";"))
            for page in info["pages"]:
                path=self.folder/"edition/album"/page["audio"]
                duration=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
                                                  "-of","csv=p=0",str(path)])
                self.assertAlmostEqual(float(duration),page["bulles"][-1]["fin"],delta=.16)
            if os.environ.get("SORTIE_TEST"):
                out=private(os.environ["SORTIE_TEST"])
                self.assertFalse(out.exists())
                archive.extractall(out)


if __name__=="__main__":
    unittest.main(verbosity=2)

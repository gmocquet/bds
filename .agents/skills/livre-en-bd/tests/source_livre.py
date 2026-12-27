"""Vérifier l’index EPUB et son passage au moteur de planches partagé."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import sys
import unittest
from zipfile import ZipFile

LIVRE=Path(__file__).resolve().parents[1]
BD=LIVRE.parent/"bd"
sys.path.insert(0,str(LIVRE/"scripts"))
from source import index
from atelier import build
from bd_core import write_new


class TestLivre(unittest.TestCase):
    def test_moteur_absent(self):
        with tempfile.TemporaryDirectory() as work:
            folder=Path(work)/"skills/livre-en-bd/scripts"
            shutil.copytree(LIVRE/"scripts",folder)
            for name in ("bilan","catalogue","source"):
                run=subprocess.run([sys.executable,"-S",str(folder/(name+".py")),"--help"],
                                   capture_output=True,text=True)
                self.assertNotEqual(run.returncode,0)
                self.assertIn("Installer le dossier bd à côté de livre-en-bd",run.stderr)
                self.assertNotIn("Traceback",run.stderr)

    def test_epub_vers_atelier(self):
        with tempfile.TemporaryDirectory() as work:
            folder=Path(work)
            ep=folder/"essai.epub"
            with ZipFile(ep,"w") as z:
                z.writestr("META-INF/container.xml",'<container><rootfile full-path="texte/livre.opf"/></container>')
                z.writestr("texte/livre.opf",'<package><manifest><item id="scene" href="page.xhtml"/></manifest><spine><itemref idref="scene"/></spine></package>')
                z.writestr("texte/page.xhtml",'<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>La fenêtre</h1><p>Une fenêtre brillait encore.</p></body></html>')
            ref=index(ep)
            self.assertEqual(ref["sections"][0]["titre"],"La fenêtre")
            write_new(folder/"source.json",ref)
            plan=json.loads((BD/"assets/scenario.json").read_text(encoding="utf-8"))
            write_new(folder/"scenario.json",plan)
            build("audit",folder/"scenario.json",folder/"rapport")
            self.assertTrue((folder/"rapport/correspondance.csv").is_file())


if __name__=="__main__":
    unittest.main(verbosity=2)

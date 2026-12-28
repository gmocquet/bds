"""Vérifier l’index des sources et sa correspondance avec les planches du livre."""
from pathlib import Path
import tempfile
import sys
import unittest
from zipfile import ZipFile

LIVRE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(LIVRE/"scripts"))
from source import index
from atelier import audit, build, read
from bd_core import write_new


class TestLivre(unittest.TestCase):
    def test_reperes_et_traitements(self):
        plan = read(LIVRE/"assets/scenario.json")
        source = {"sections": [{"id": "S001"}]}
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            for section, message in (
                ({"id": "S001"}, "repère dupliqué"),
                ({"id": "S002"}, "absent de la BD"),
            ):
                with self.subTest(section=section):
                    with self.assertRaisesRegex(ValueError, message):
                        audit(plan, {"sections": [*source["sections"], section]}, folder)
            with self.assertRaisesRegex(ValueError, "omis et présent"):
                audit(plan, {"sections": [{"id": "S001", "omission": "hors récit"}]}, folder)
            with self.assertRaisesRegex(ValueError, "traitement non reconnu"):
                audit(plan, {**source, "traitements": ["citation"]}, folder)
            with self.assertRaisesRegex(ValueError, "repère inconnu"):
                audit(plan, {"sections": [{"id": "S002"}]}, folder)

    def test_roles_invalides(self):
        plan = read(LIVRE/"assets/scenario.json")
        with tempfile.TemporaryDirectory() as work:
            for roles in (None, [], "Z"):
                with self.subTest(roles=roles), self.assertRaisesRegex(ValueError, "rôles"):
                    audit({**plan, "roles": roles}, {"sections": [{"id": "S001"}]}, Path(work))

    def test_source_et_chapitres(self):
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            book = folder/"livre.txt"
            book.write_text("", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "source sans texte"):
                index(book)
            book.write_text("Chapitre 1\nLa fenêtre.\nChapitre 2\nLe seuil.", encoding="utf-8")
            ref = index(book)
            self.assertEqual([s["id"] for s in ref["sections"]], ["S001", "S002"])
            plan = read(LIVRE/"assets/scenario.json")
            plan["pages"][1].update(section="S002", chapitre="Le seuil")
            _, rows, _ = audit(plan, ref, folder)
            self.assertEqual([row[:3] for row in rows], [[1, "S001", "La fenêtre"], [2, "S002", "Le seuil"]])
            plan["pages"][1]["chapitre"] = " "
            with self.assertRaisesRegex(ValueError, "chapitre"):
                audit(plan, ref, folder)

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
            plan=read(LIVRE/"assets/scenario.json")
            write_new(folder/"scenario.json",plan)
            build("audit",folder/"scenario.json",folder/"rapport")
            self.assertTrue((folder/"rapport/correspondance.csv").is_file())


if __name__=="__main__":
    unittest.main(verbosity=2)

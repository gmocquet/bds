"""Tests de structure. Les exemples synthétiques ne décrivent aucun cours réel."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPTS))
from cours import build, parcours, prepare, template
from atelier import build as atelier
from bd_core import write_new
from collection import readings


def fixture():
    data = template()
    data.update(discipline="essai", slug="test", titre="Deux niveaux", auteur="Équipe",
                public="Tout public", objectif="Observer", materiel="Matériel",
                securite="Précautions", arret="Condition d’arrêt", credits="Exemple",
                style="Encre", decoupage="Geste décomposé")
    data["roles"]["G"].update(modele="guide.onnx", portrait="Guide", voix="Calme")
    data["referentiel"].update(type="personnel", nom="Essai")
    data["niveaux"] = []
    for key in ("a", "b"):
        level = template()["niveaux"][0]
        level.update(id=key, nom=key.upper(), entree="Départ", objectif="But",
                     terrain="Lieu", limites="Limite")
        ex = level["attendus"][0]
        ex.update(nature="objectif", competence="Observer", conditions="Conditions",
                  depart="Avant", geste="Pendant", arrivee="Après", erreur="Erreur",
                  correction="Correction", critere="Repère", observables=["Position"])
        data["niveaux"].append(level)
    return data


class TestProgression(unittest.TestCase):
    def test_age(self):
        for age in (None, 0, -1, True, 12.5, "12"):
            with self.assertRaisesRegex(ValueError, "âge"):
                parcours(age)
        self.assertEqual(parcours(12), "enfants")
        self.assertEqual(parcours(13), "adultes")
        self.assertEqual(parcours(25), "adultes")
        with self.assertRaises(ValueError):
            template(True)
        with self.assertRaises(ValueError):
            template(False, 12)
        self.assertNotIn("parcours", template())

    def test_choix_des_intitules(self):
        kid, adult = template(True, 12), template(True, 13)
        self.assertNotEqual(kid["slug"], adult["slug"])
        self.assertEqual(kid["edition"], "jeunesse")
        self.assertEqual(adult["edition"], "adulte")
        self.assertEqual(kid["referentiel"]["source"], "https://www.esf-meribel.com/evaluez-mon-niveau/")
        self.assertEqual([x["nom"] for x in kid["niveaux"]], [
            "Goomie Rider", "Rookie Rider", "Izzy Rider", "Piou Piou", "Ourson",
            "Flocon", "1re Etoile", "2e Etoile", "2e Snowboard"])
        self.assertEqual([x["nom"] for x in adult["niveaux"]], [
            "Découverte Snowboard", "1er Snowboard", "2e Snowboard",
            "3e Snowboard", "Snowboard Expert"])
        kid["niveaux"][0]["attendus"][0]["geste"] = "Essai"
        self.assertEqual(kid["niveaux"][1]["attendus"][0]["geste"], "")
        adult["niveaux"].append(kid["niveaux"][0])
        with self.assertRaisesRegex(ValueError, "absent du parcours"):
            prepare(adult)

    def test_question_et_absence_de_donnees_personnelles(self):
        with tempfile.TemporaryDirectory() as work:
            output = Path(work) / "modele.json"
            cmd = [sys.executable, str(SCRIPTS / "cours.py"), "init", str(output), "--snowboard"]
            bad = subprocess.run(cmd, input="", text=True, capture_output=True)
            self.assertNotEqual(bad.returncode, 0)
            self.assertIn("âge", bad.stderr)
            self.assertFalse(output.exists())
            run = subprocess.run(cmd, input="13\n", text=True, capture_output=True, check=True)
            self.assertIn("âge", run.stdout)
            self.assertEqual(json.loads(output.read_text(encoding="utf-8")), template(True, 29))
            output.unlink()
            subprocess.run(cmd + ["--age", "12"], stdin=subprocess.DEVNULL, check=True)
            self.assertEqual(json.loads(output.read_text(encoding="utf-8")), template(True, 8))

    def test_parcours_esf_obligatoire(self):
        data = template(True, 12)
        data["edition"] = "adulte"
        with self.assertRaisesRegex(ValueError, "édition incohérente"):
            prepare(data)
        del data["parcours"]
        with self.assertRaisesRegex(ValueError, "Parcours ESF manquant"):
            prepare(data)
        generic = fixture()
        generic["discipline"] = "snowboard"
        generic["referentiel"]["nom"] = "ESF Méribel"
        with self.assertRaisesRegex(ValueError, "Parcours ESF manquant"):
            prepare(generic)

    def test_identifiants_des_planches(self):
        for suffix in ("bilan", "a1", "a1-retour"):
            data = fixture()
            data["niveaux"][1]["id"] = "a-" + suffix
            source, plan = prepare(data)
            self.assertEqual(len({s["id"] for s in source["sections"]}), len(plan["pages"]))
            images = [c["image"].lower() for p in plan["pages"] for c in p["cases"]]
            self.assertEqual(len(images), len(set(images)))

    def test_sources_et_doublons(self):
        data = fixture()
        data["niveaux"][1]["id"] = "a"
        with self.assertRaisesRegex(ValueError, "double"):
            prepare(data)
        data = fixture()
        data["referentiel"].update(type="officiel", source="Exemple", version="Essai")
        with self.assertRaisesRegex(ValueError, "référence du niveau"):
            prepare(data)
        for level in data["niveaux"]:
            level["repere"] = "Section"
        with self.assertRaisesRegex(ValueError, "référence de l’attendu"):
            prepare(data)
        for level in data["niveaux"]:
            level["attendus"][0]["nature"] = "pedagogie"
        _, plan = prepare(data)
        self.assertIn("Proposition pédagogique", plan["analyse"][1]["source"])

    def test_scenario_vers_moteur(self):
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            src, target = folder / "essai.json", folder / "atelier"
            write_new(src, fixture())
            build(src, target)
            plan = json.loads((target / "scenario.json").read_text(encoding="utf-8"))
            self.assertEqual(plan["rubrique"], "Niveaux")
            self.assertEqual(len(plan["pages"]), 10)
            topics = readings(plan)
            self.assertEqual([t["rubrique"] for t in topics], ["A"]*3 + ["B"]*3)
            self.assertEqual([t["page"] for t in topics], [3, 4, 6, 7, 8, 10])
            self.assertEqual(topics[1]["liens"], [5])
            self.assertEqual(topics[1]["precision"], "Erreur courante et correction")
            atelier("audit", target / "scenario.json", folder / "rapport")
            self.assertTrue((folder / "rapport/correspondance.csv").is_file())
            with self.assertRaisesRegex(ValueError, "déjà présente"):
                build(src, target)


if __name__ == "__main__":
    unittest.main(verbosity=2)

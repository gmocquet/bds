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
from collection import chapter_list, readings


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
    def test_adultes_sans_age_et_contradictions(self):
        with tempfile.TemporaryDirectory() as work:
            output = Path(work) / "modele.json"
            cmd = [sys.executable, str(SCRIPTS / "cours.py"), "init", str(output), "--snowboard", "--parcours"]
            run = subprocess.run(cmd + ["adultes"], input="", text=True, capture_output=True, check=True)
            self.assertNotIn("âge", run.stdout)
            self.assertEqual(json.loads(output.read_text(encoding="utf-8")), template(True, 13))
            output.unlink()
            for group, age in (("enfants", 13), ("adultes", 12)):
                run = subprocess.run(cmd + [group, "--age", str(age)], input="", text=True, capture_output=True)
                self.assertNotEqual(run.returncode, 0)
                self.assertIn("incompatible", run.stderr)
                self.assertFalse(output.exists())
            run = subprocess.run(cmd + ["enfants"], input="12\n", text=True, capture_output=True, check=True)
            self.assertIn("âge", run.stdout)
            self.assertEqual(json.loads(output.read_text(encoding="utf-8")), template(True, 12))

    def test_discipline_et_roles_manquants(self):
        for key in ("discipline", "roles"):
            data = fixture()
            del data[key]
            with self.assertRaisesRegex(ValueError, "discipline" if key == "discipline" else "rôles"):
                prepare(data)
        for key in ("G", "Z"):
            data = fixture()
            del data["roles"][key]
            with self.assertRaisesRegex(ValueError, "rôle " + key):
                prepare(data)

    def test_une_seule_discipline(self):
        data = fixture()
        data["discipline"] = "hockey-sur-glace"
        data["titre"] = "Les gestes du hockey"
        self.assertEqual(prepare(data)[1]["discipline"], "hockey-sur-glace")
        for field in ("credits", "titre", "public", "slug", "auteur", "objectif"):
            with self.subTest(field=field):
                data = fixture()
                data.update(discipline="snowboard")
                data[field] = "hockey"
                with self.assertRaisesRegex(ValueError, "discipline"):
                    prepare(data)
        for d in (["tennis", "hockey"], "snowboard-hockey"):
            data = fixture()
            data["discipline"] = d
            with self.assertRaisesRegex(ValueError, "discipline"):
                prepare(data)
        data = fixture()
        data["niveaux"][0]["attendus"][0]["geste"] = "Comme au football"
        with self.assertRaisesRegex(ValueError, "discipline"):
            prepare(data)
        data = fixture()
        data["referentiel"]["source"] = "https://example.org/hockey/figure"
        with self.assertRaisesRegex(ValueError, "discipline"):
            prepare(data)
        for key in ("referentiel", "roles"):
            data = fixture()
            data[key]["discipline"] = "autre"
            with self.assertRaisesRegex(ValueError, "discipline incohérente"):
                prepare(data)

    def test_captures_fiches_et_metadata(self):
        kid = template(True, 12)
        adult = template(True, 13)
        self.assertIn("27 décembre 2026", kid["referentiel"]["version"])
        links = [level["fiche"] for group in (kid, adult) for level in group["niveaux"]]
        self.assertEqual(len(set(links)), 14)
        self.assertTrue(all(item.startswith("https://services.msem.tech/api/esf-wiki/fr/fiche/snow-") for item in links))
        self.assertTrue(links[0].endswith("snow-kids-goomierider"))
        shared = next(n for n in adult["niveaux"] if n["nom"] == kid["niveaux"][-1]["nom"])
        kid["niveaux"][-1]["fiche"] = shared["fiche"]
        with self.assertRaisesRegex(ValueError, "fiche incohérente"):
            prepare(kid)
        for field in ("titre", "public", "slug"):
            data = template(True, 12)
            data[field] = adult[field]
            with self.assertRaisesRegex(ValueError, field + " incohérent"):
                prepare(data)

    def test_version_officielle_obligatoire(self):
        data = fixture()
        data["referentiel"].update(type="officiel", source="Source")
        for version in ("", None, "  "):
            data["referentiel"]["version"] = version
            with self.assertRaisesRegex(ValueError, "version"):
                prepare(data)
        del data["referentiel"]["version"]
        with self.assertRaisesRegex(ValueError, "version"):
            prepare(data)

    def test_publication_limitee_a_la_fiche(self):
        data = fixture()
        meta = template(True, 12)
        for key in ("discipline", "public", "edition", "parcours", "referentiel"):
            data[key] = meta[key]
        level = data["niveaux"][0]
        for key in ("id", "nom", "fiche"):
            level[key] = meta["niveaux"][0][key]
        level["repere"] = "Fiche fournie"
        level["attendus"][0]["repere"] = "Paragraphe"
        data["niveaux"] = [level]
        source, plan = prepare(data)
        self.assertEqual(source["discipline"], "snowboard")
        self.assertEqual(plan["discipline"], "snowboard")
        self.assertIn(level["fiche"], plan["credits"])
        self.assertNotIn(meta["referentiel"]["source"], json.dumps(plan))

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

    def test_progression_par_discipline_cours_et_edition(self):
        keys = set()
        for discipline, slug, edition in (
                ("essai", "a-b", "adulte"), ("essai", "a-b", "jeunesse"),
                ("autre", "a-b", "adulte"), ("essai", "b", "adulte"),
                ("essai-a", "b", "adulte")):
            data = fixture()
            data.update(discipline=discipline, slug=slug, edition=edition)
            _, plan = prepare(data)
            self.assertTrue(plan["progression"].startswith("sport."))
            self.assertNotIn(plan["progression"], keys)
            keys.add(plan["progression"])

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

    def test_paratexte_et_niveau_homonymes(self):
        data = fixture()
        data["niveaux"][0]["nom"] = "Avant de commencer"
        _, plan = prepare(data)
        chapters = chapter_list(plan)
        self.assertEqual([ch["number"] for ch in chapters], [0, 0, 1, 2])
        self.assertEqual([ch["start"] for ch in chapters], [1, 2, 3, 7])

    def test_scenario_vers_atelier(self):
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            src, target = folder / "essai.json", folder / "atelier"
            write_new(src, fixture())
            build(src, target)
            plan = json.loads((target / "scenario.json").read_text(encoding="utf-8"))
            self.assertEqual(plan["rubrique"], "Niveaux")
            self.assertEqual(len(plan["pages"]), 10)
            self.assertEqual([ch["number"] for ch in chapter_list(plan)], [0, 0, 1, 2])
            self.assertEqual(plan["pages"][1]["cases"][1]["bulles"][0]["texte"], "Précautions")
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

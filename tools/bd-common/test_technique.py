"""Contrôles techniques indépendants des deux produits, exécutables avec python -S."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import wave

from bd_common import ROOT, asset, list_of, private, string, write_json, write_new
from bd_common.audio import RATE, mp3_cbr, render_voice


class Technique(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name).resolve()

    def test_champs_vides(self):
        for check, values in ((string, [None, " ", []]), (list_of, [None, [], "a"])):
            for value in values:
                with self.subTest(value=value), self.assertRaisesRegex(ValueError, "champ"):
                    check({"champ": value}, "champ")

    def test_fichier_prive_sans_ecrasement(self):
        self.assertEqual(ROOT, Path(__file__).resolve().parents[2])
        with self.assertRaisesRegex(ValueError, "hors du dépôt"):
            private(ROOT / "brouillon.json")
        path = self.folder / "dossier" / "test.json"
        data = {"nom": "Été"}
        write_new(path, data)
        with self.assertRaises(FileExistsError):
            write_new(path, {})
        self.assertEqual(path.read_text(encoding="utf-8"), write_json(data))

    def test_ressources_confinees(self):
        base = self.folder / "ressources"
        base.mkdir()
        (base / "vide").touch()
        (self.folder / "autre").write_bytes(b"abc")
        (base / "lien").symlink_to(self.folder / "autre")
        for path in ("vide", "absent", "../autre", "lien"):
            with self.subTest(path=path), self.assertRaisesRegex(ValueError, "ressource"):
                asset(base, path)

    def test_prise_sans_piper_et_compression(self):
        # Une prise enregistrée permet d’exercer FFmpeg sans dépendance Python externe.
        src = self.folder / "source.wav"
        with wave.open(str(src), "wb") as stream:
            stream.setparams((1, 2, 16000, 0, "NONE", "NONE"))
            stream.writeframes(bytes(32000))
        model, config = self.folder / "modele", self.folder / "config"
        model.write_bytes(b"test")
        config.write_bytes(b"{}")
        args = (model, config, "Essai", 1, None, 1, self.folder)
        wav = render_voice(*args, recording=src)
        self.assertEqual(wav, render_voice(*args, recording=src))
        with wave.open(str(wav), "rb") as stream:
            self.assertEqual(stream.getparams()[:3], (1, 2, RATE))
        data, duration = mp3_cbr(wav, self.folder / "sortie.mp3")
        self.assertTrue(data.startswith(b"\xff"))
        self.assertAlmostEqual(duration, 1, delta=.06)


if __name__ == "__main__":
    unittest.main()

"""Rendre accessible le moteur voisin pour les trois commandes du livre."""
from pathlib import Path
import sys


def charger_moteur():
    scripts = Path(__file__).resolve().parent.parent.parent / "bd" / "scripts"
    if not (scripts / "bd_core.py").is_file():
        raise SystemExit("Moteur BD introuvable. Installer le dossier bd à côté de livre-en-bd.")
    if str(scripts) not in sys.path:
        sys.path.insert(0, str(scripts))

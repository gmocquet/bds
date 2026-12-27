#!/usr/bin/env python3
"""Indexer localement un EPUB, un PDF texte ou un TXT sans copier le livre dans Git."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import posixpath
import re
import subprocess
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET
from zipfile import ZipFile, BadZipFile

from catalogue import ROOT, require


def private(path):
    path = Path(path).expanduser().resolve()
    require(not path.is_relative_to(ROOT), "conserver les sources et brouillons hors du dépôt")
    return path


def write_new(path, obj):
    path = private(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def epub(path):
    with ZipFile(path) as z:
        total = 0

        def xml(name):
            nonlocal total
            require(not name.startswith(("/", "../")), "chemin EPUB invalide")
            size = z.getinfo(name).file_size
            total += size
            require(size <= 16_000_000 and total <= 128_000_000, "EPUB trop volumineux")
            return ET.fromstring(z.read(name))

        package = xml("META-INF/container.xml").find(".//{*}rootfile")
        require(package is not None, "paquet OPF absent")
        opf = package.attrib["full-path"]
        root = xml(opf)
        manifest = {n.attrib["id"]: n.attrib for n in root.findall(".//{*}manifest/{*}item")}
        for ref in root.findall(".//{*}spine/{*}itemref"):
            item = manifest[ref.attrib["idref"]]
            url = urlsplit(item["href"])
            require(not (url.scheme or url.netloc), "ressource externe dans le sommaire")
            name = posixpath.normpath(posixpath.join(posixpath.dirname(opf), unquote(url.path)))
            doc = xml(name)
            body = doc.find(".//{*}body")
            require(body is not None, f"contenu illisible dans {name}")
            heads = [n for n in body.iter() if n.tag.split("}")[-1] in ("h1", "h2", "h3")]
            head = " ".join(heads[0].itertext()) if heads else name.rsplit("/", 1)[-1]
            yield name, head, " ".join(body.itertext())


def extract(path):
    suffix = path.suffix.lower()
    if suffix == ".epub":
        yield from epub(path)
    elif suffix == ".pdf":
        result = subprocess.run(["pdftotext", "-enc", "UTF-8", str(path), "-"],
                                check=True, stdout=subprocess.PIPE)
        for i, block in enumerate(result.stdout.decode().split("\f"), 1):
            if block.strip():
                yield f"p.{i}", f"Page {i}", block
    elif suffix == ".txt":
        text = path.read_text(encoding="utf-8-sig")
        for i, block in enumerate(re.split(r"(?im)(?=^(?:chapitre|partie|livre)\s+\S+)", text), 1):
            if block.strip():
                yield str(i), block.strip().splitlines()[0][:80], block
    else:
        raise ValueError("attendu : EPUB, TXT UTF-8 ou PDF avec texte")


def index(path):
    path = private(path)
    parts = []
    for i, (loc, title, raw) in enumerate(extract(path), 1):
        text = " ".join(raw.split())
        parts.append({"id": f"S{i:03}", "repere": loc, "titre": title.strip()[:120],
                      "mots": len(text.split()), "empreinte": sha256(text.encode()).hexdigest(),
                      "omission": ""})
    require(sum(s["mots"] for s in parts) > 0, "source sans texte, vérifier l’OCR")
    return {"edition": "", "traducteur": "", "sections": parts}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("livre")
    parser.add_argument("sortie", help="nouveau JSON, hors dépôt")
    args = parser.parse_args()
    try:
        info = index(args.livre)
        write_new(args.sortie, info)
        print(len(info["sections"]), "unités à rapprocher du sommaire")
    except (OSError, ValueError, ET.ParseError, KeyError, BadZipFile, subprocess.CalledProcessError) as e:
        parser.error(str(e))

"""Reconstitue sans réseau le ZIP famille exact à partir des blocs du dépôt."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile


def restaurer(site, dest):
    pack = site / 'pack-famille'
    manifest = (pack / 'manifest.js').read_text(encoding='utf-8')
    data = json.loads(manifest.split('=', 1)[1].strip().removesuffix(';'))
    if dest.exists():
        raise FileExistsError(f'Ce fichier existe déjà — {dest}')
    digest = hashlib.sha256()
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        chemin = Path(tmp) / 'archive.zip'
        with chemin.open('wb') as sortie:
            for h, n in data['parts']:
                bloc = (pack / 'blocs' / (h + '.bin')).read_bytes()
                if len(bloc) != n or hashlib.sha256(bloc).hexdigest() != h:
                    raise ValueError(f'Bloc incomplet ou modifié — {h}')
                digest.update(bloc)
                sortie.write(bloc)
        if digest.hexdigest() != data['sha256'] or chemin.stat().st_size != data['size']:
            raise ValueError('Le pack ne correspond pas au manifeste.')
        chemin.rename(dest)
        print(dest, digest.hexdigest())


if __name__ == '__main__':
    restaurer(Path(__file__).resolve().parents[1],
              Path(sys.argv[1]) if len(sys.argv) > 1 else Path('Pack-famille.zip'))

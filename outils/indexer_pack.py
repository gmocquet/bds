"""Découpe le ZIP sans le modifier pour servir les médias et le téléchargement."""
from pathlib import Path
import json,struct,zipfile,hashlib,sys
def indexer(src,site):
    cible=site/'pack-famille'
    dossier=cible/'blocs'
    dossier.mkdir(exist_ok=True,parents=True)
    total=hashlib.sha256()
    items={}
    parts=[]
    def add(data):
        total.update(data)
        key=hashlib.sha256(data).hexdigest()
        (dossier/(key+'.bin')).write_bytes(data)
        parts.append([key,len(data)])
    with zipfile.ZipFile(src) as z,src.open('rb') as f:
        assert len(z.infolist())==len(set(z.namelist()))
        def flush(stop):
            while f.tell()<stop:
                add(f.read(min(3*1024*1024,stop-f.tell())))
        block=0
        for e in sorted(z.infolist(),key=lambda x:x.header_offset):
            if not e.filename.startswith(('art/','decor/','audio/')):continue
            assert e.compress_type==zipfile.ZIP_DEFLATED
            start=e.header_offset
            f.seek(start+26)
            sz_name,sz_flags=struct.unpack('<HH',f.read(4))
            off=start+30+sz_name+sz_flags
            f.seek(block)
            if not e.filename.startswith('decor/') or off+e.compress_size-block>640*1024:
                flush(start)
                block=start
            items[e.filename]=[len(parts),off-block,e.compress_size]
            if not e.filename.startswith('decor/'):
                add(f.read(off+e.compress_size-block))
                block=f.tell()
        f.seek(block)
        flush(src.stat().st_size)
    data={'size':src.stat().st_size,'parts':parts,'sha256':total.hexdigest()}
    with src.open('rb') as f:assert total.hexdigest()==hashlib.file_digest(f,'sha256').hexdigest()
    def js(data):return json.dumps(data,separators=(',',':'))
    (cible/'manifest.js').write_text('const pack='+js(data)+';\n')
    (site/'medias.js').write_text('window.MEDIAS='+js({k:[parts[i][0],a,n] for k,(i,a,n) in items.items()})+';\n')
    print(len(items),'médias',len(parts),'blocs',data['sha256'])
if __name__=='__main__':indexer(Path(sys.argv[1]),Path(__file__).resolve().parents[1])

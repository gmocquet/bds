#!/usr/bin/env python3
"""Fabriquer les variantes sonores par bulle pour le moteur de collection."""
import argparse
import base64
import json
from pathlib import Path
import subprocess
import tempfile
import wave

from atelier import audit, read, VOICE
from catalogue import require
from planches import asset
from sons import ffmpeg, RATE, sound
from source import private, write_new


def encode(cue, role, folder, models, cache, tmp):
    raw, mp3 = tmp/"prise.wav", tmp/"prise.mp3"
    speaks = cue["type"] in VOICE
    pause = float(cue.get("pause", .25 if speaks else 1.1))
    require((0 if speaks else .1)<=pause<=30,"pause invalide")
    with wave.open(str(raw), "wb") as w:
        w.setparams((1,2,RATE,0,"NONE","NONE"))
        if speaks:
            path = sound(cue, {cue["role"]:role}, folder, models, cache)
            with wave.open(str(path),"rb") as f:
                w.writeframes(f.readframes(f.getnframes()))
        w.writeframes(bytes(2*round(pause*RATE)))
    # MP3 CBR sans entête global, concaténable par le lecteur.
    ffmpeg("-i",raw,"-ar",RATE,"-ac",1,"-b:a","64k","-write_xing","0","-id3v2_version","0",mp3)
    data = mp3.read_bytes()
    require(len(data)>0 and data[:1]==b"\xff","format audio inattendu")
    # 64 kilobits/s donnent 8000 octets par seconde avec le CBR choisi.
    return base64.b64encode(data).decode("ascii"), len(data)/8000


def produce(file, target, models):
    file, target, models = map(private,(file,target,models))
    folder=file.parent
    plan=read(file)
    audit(plan,read(asset(folder,plan["source"])),folder)
    require(not target.exists(), "sortie déjà présente")
    target.parent.mkdir(parents=True,exist_ok=True)
    cache=private(folder/".cache-sons")
    cache.mkdir(exist_ok=True)
    versions={}
    labels={}
    for code, role in plan["roles"].items():
        alternatives=role.get("alternatives",[])
        versions[code]=[role]+[{**role,**alt} for alt in alternatives]
        labels[code]=[r.get("libelle",r["modele"].removesuffix(".onnx")) for r in versions[code]]
        require(len(set(labels[code]))==len(labels[code]),f"libellés de voix en double pour {code}")
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        tmp=Path(temp)
        stage=tmp/"sortie"
        (stage/"audio").mkdir(parents=True)
        durations=[]
        for n,page in enumerate(plan["pages"],1):
            rows, timings = [], []
            for case in page["cases"]:
                for cue in case["bulles"]:
                    takes = versions[cue["role"]] if cue["type"] in VOICE else [{}]
                    # Une prise enregistrée a priorité sur la synthèse, pour ce texte uniquement.
                    if cue.get("prise"):
                        takes=takes[:1]
                    data, times = [], []
                    for role in takes:
                        audio, duration=encode(cue,role,folder,models,cache,tmp)
                        data.append(audio)
                        times.append(duration)
                    rows.append(data)
                    timings.append({"t":cue.get("texte",""),"r":cue.get("role",""),
                                    "kind":cue["type"],"d":times})
            (stage/"audio"/f"{n}.js").write_text(f"window.SON[{n}]="+json.dumps(rows,separators=(",",":"))+";\n",encoding="ascii")
            durations.append(timings)
        write_new(stage/"distribution.json",{"voix":labels,"pages":durations})
        stage.rename(target)
    print(f"{len(durations)} pages de variantes vocales · {target}")


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("scenario")
    p.add_argument("sortie")
    p.add_argument("--modeles",required=True)
    args=p.parse_args()
    try:
        produce(args.scenario,args.sortie,args.modeles)
    except (OSError,ValueError,TypeError,KeyError,subprocess.CalledProcessError) as err:
        p.error(str(err))

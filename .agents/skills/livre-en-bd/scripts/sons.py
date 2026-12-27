"""Rendu vocal par rôle, effets ponctuels et ambiance. Les modèles restent locaux."""
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import wave

from catalogue import require
from planches import asset

RATE = 24000


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *map(str, args)], check=True)


@lru_cache(maxsize=3)
def load_voice(path):
    from piper import PiperVoice
    return PiperVoice.load(str(path), use_cuda=False)


@lru_cache(maxsize=64)
def checksum(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024*1024), b""):
            h.update(chunk)
    return h.hexdigest()


def sound(cue, cast, folder, models, cache):
    role = cast[cue["role"]]
    model = asset(models, role["modele"])
    config = asset(models, role["modele"] + ".json")
    rate = float(cue.get("debit", role.get("debit", 1)))
    require(.55 <= rate <= 1.65, "débit vocal hors limites")
    speaker = role.get("locuteur")
    text = cue.get("prononciation") or cue["texte"]
    gain = float(cue.get("gain", 1))
    require(.2 <= gain <= 1.4, "gain vocal hors limites")
    recording = asset(folder, cue["prise"]) if cue.get("prise") else None
    key = [2, checksum(model), checksum(config), text, rate, speaker, gain,
           cue["type"], checksum(recording) if recording else None]
    name = hashlib.sha256(json.dumps(key, sort_keys=True).encode()).hexdigest()
    dest = cache / (name + ".wav")
    if not dest.exists():
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            src = recording or Path(tmp) / "piper.wav"
            if not recording:
                from piper import SynthesisConfig
                with wave.open(str(src), "wb") as w:
                    load_voice(model).synthesize_wav(text, w, syn_config=SynthesisConfig(
                        length_scale=1/rate, speaker_id=speaker))
            fx = "highpass=f=65,loudnorm=I=-19:LRA=9:TP=-3"
            if cue["type"] == "pensée":
                fx += ",aecho=0.9:0.9:55:0.15"
            fx += f",volume={gain}"
            output = Path(tmp) / "mix.wav"
            ffmpeg("-i", src, "-af", fx, "-ar", RATE, "-ac", 1, "-c:a", "pcm_s16le", output)
            output.replace(dest)
    return dest


def page_audio(page, cast, folder, models, cache, out):
    timeline, effects = [], []
    with tempfile.TemporaryDirectory() as temp:
        raw = Path(temp) / "page.wav"
        with wave.open(str(raw), "wb") as w:
            w.setparams((1, 2, RATE, 0, "NONE", "NONE"))
            for case in page["cases"]:
                for cue in case["bulles"]:
                    start = w.getnframes() / RATE
                    if cue.get("son"):
                        effects.append((asset(folder, cue["son"]), round(start*1000)))
                    voiced = cue["type"] not in ("silence","effet")
                    if voiced:
                        path = sound(cue, cast, folder, models, cache)
                        with wave.open(str(path), "rb") as inp:
                            require(inp.getparams()[:3]==(1,2,RATE) and inp.getnframes()>0, "prise audio vide ou incompatible")
                            w.writeframes(inp.readframes(inp.getnframes()))
                    pause = float(cue.get("pause", .25 if voiced else 1.1))
                    require((0 if voiced else .1) <= pause <= 30, "pause invalide")
                    w.writeframes(bytes(2*round(RATE*pause)))
                    timeline.append({"debut":round(start,4), "fin":round(w.getnframes()/RATE,4),
                                     "zone":cue.get("zone",case["cadre"]), "texte":cue.get("texte",""),
                                     "role":cue.get("role",""), "type":cue["type"]})
            duration = w.getnframes()/RATE
        inputs = ["-i", raw]
        graph, tracks = [], ["[0:a]"]
        if page.get("ambiance"):
            inputs += ["-stream_loop", "-1", "-i", asset(folder, page["ambiance"])]
            graph.append(f"[1:a]volume=0.085,afade=t=out:st={max(0,duration-.35)}:d=0.35[bg]")
            tracks.append("[bg]")
        for path, ms in effects:
            i = len(tracks)
            inputs += ["-i", path]
            graph.append(f"[{i}:a]volume=0.22,adelay={ms}:all=1[fx{i}]")
            tracks.append(f"[fx{i}]")
        endings = ["-ar",RATE,"-ac",1,"-b:a","64k"]
        if graph:
            graph.append("".join(tracks)+f"amix=inputs={len(tracks)}:duration=first:normalize=0,alimiter=limit=0.94:latency=1[out]")
            ffmpeg(*inputs,"-filter_complex",";".join(graph),"-map","[out]",*endings,out)
        else:
            ffmpeg(*inputs,*endings,out)
        require(out.stat().st_size>100, "page audio vide")
        return timeline

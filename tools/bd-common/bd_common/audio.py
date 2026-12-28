"""Synthèse Piper locale et conversions audio. Le chargement de Piper est différé."""
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import wave

from . import require

RATE = 24000


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *map(str, args)], check=True)


@lru_cache(maxsize=3)
def load_voice(path, config):
    from piper import PiperVoice
    return PiperVoice.load(path, config_path=config, use_cuda=False)


@lru_cache(maxsize=64)
def checksum(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024*1024), b""):
            h.update(chunk)
    return h.hexdigest()


def render_voice(model, config, text, rate, speaker, gain, cache, *, recording=None, filters=()):
    """Normaliser une prise ou synthétiser la voix, puis conserver le WAV en cache."""
    key = [3, checksum(model), checksum(config), text, rate, speaker, gain,
           filters, checksum(recording) if recording else None]
    name = hashlib.sha256(json.dumps(key, sort_keys=True).encode()).hexdigest()
    dest = cache / (name + ".wav")
    if not dest.exists():
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            src = recording or Path(tmp) / "piper.wav"
            if not recording:
                from piper import SynthesisConfig
                with wave.open(str(src), "wb") as w:
                    load_voice(model, config).synthesize_wav(text, w, syn_config=SynthesisConfig(
                        length_scale=1/rate, speaker_id=speaker))
            fx = ",".join(["highpass=f=65", "loudnorm=I=-19:LRA=9:TP=-3", *filters, f"volume={gain}"])
            output = Path(tmp) / "mix.wav"
            ffmpeg("-i", src, "-af", fx, "-ar", RATE, "-ac", 1, "-c:a", "pcm_s16le", output)
            output.replace(dest)
    return dest


def mp3_cbr(raw, mp3):
    """MP3 mono concaténable sans entête global, avec sa durée en secondes."""
    ffmpeg("-i", raw, "-ar", RATE, "-ac", 1, "-b:a", "64k", "-write_xing", "0", "-id3v2_version", "0", mp3)
    data = mp3.read_bytes()
    require(data[:1] == b"\xff", "format audio inattendu")
    return data, len(data) / 8000  # 64 kilobits/s

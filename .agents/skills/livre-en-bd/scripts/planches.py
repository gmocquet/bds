"""Composition de planches à partir des illustrations originales et des bulles du scénario."""
from functools import lru_cache
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

from catalogue import require

W, H = 1000, 1600
INK = "#181821"


def asset(base, path):
    f = (base / path).resolve()
    require(f.is_relative_to(base.resolve()) and f.is_file() and f.stat().st_size,
            f"ressource manquante ou hors dossier {path}")
    return f


def rectangle(box, parent=(0, 0, W, H)):
    require(len(box) == 4 and all(type(x) is int for x in box), f"rectangle invalide {box}")
    x, y, w, h = box
    a, b, c, d = parent
    require(w > 0 and h > 0 and a <= x and b <= y and x+w <= c and y+h <= d,
            f"rectangle hors cadre {box}")
    return x, y, x + w, y + h


def intersects(box, boxes):
    x, y, r, b = box
    return any(x < R and r > X and y < B and b > Y for X, Y, R, B in boxes)


@lru_cache(maxsize=32)
def face(path, size):
    return ImageFont.truetype(str(path), size)


def lettering(draw, area, text, font, min_size):
    x, y, r, b = area
    width, height = r - x - 40, b - y - 28
    for size in range(40, min_size-1, -1):
        f = face(font, size)
        lines = []
        for paragraph in text.splitlines():
            line = ""
            for word in paragraph.strip().replace(" ?", " ?").replace(" !", " !").split(" "):
                trial = (line + " " + word).strip()
                if line and draw.textlength(trial, f) > width:
                    lines.append(line)
                    line = word
                else:
                    line = trial
            lines.append(line)
        s = "\n".join(lines)
        options = dict(font=f, align="center", spacing=4)
        l, top, rr, bb = draw.multiline_textbbox((0, 0), s, **options)
        if rr-l <= width and bb-top <= height:
            draw.multiline_text(((x+r-l-rr)/2, (y+b-top-bb)/2), s, fill=INK, **options)
            return
    raise ValueError(f"bulle trop petite à {min_size}px pour « {text[:60]}… »")


def balloon(draw, cue, box, panel, font, min_size):
    kind = cue["type"]
    x, y, r, b = box
    fill = {"narration": "#ffebbe", "pensée": "#edf5ff", "effet": "#ffd462"}.get(kind, "white")
    if "pointe" in cue:
        px, py = cue["pointe"]
        require(panel[0] <= px < panel[2] and panel[1] <= py < panel[3], "pointe hors case")
        m = min(r-18, max(x+18, px))
        t = b-10 if py > b else y+10
        if kind == "pensée":
            for ratio, radius in ((.42, 9), (.7, 6), (.92, 3)):
                cx, cy = m+(px-m)*ratio, t+(py-t)*ratio
                draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), fill, INK, 2)
        elif kind == "parole":
            draw.polygon([(m-12, t), (px, py), (m+12, t)], fill, INK, 3)
    radius = 4 if kind in ("narration", "effet") else min(48, (r-x)//5, (b-y)//3)
    draw.rounded_rectangle(box, radius, fill, INK, 3)
    if kind == "pensée":
        for cx in range(x+26, r-16, 34):
            draw.arc((cx-14,y+3,cx+14,y+20), 180, 355, "#88a6bf", 2)
    lettering(draw, box, cue["texte"], font, min_size)


def fingerprint(img):
    pixels = list(img.convert("L").resize((9, 8)).getdata())
    return sum(int(pixels[i] > pixels[i+1]) << i for i in range(72) if i % 9 != 8)


def compare(img, previous, label, alerts, rationale):
    mark = fingerprint(img)
    if not rationale:
        for older, name in reversed(previous):
            if (older ^ mark).bit_count() <= 4:
                alerts.append(f"{label} ressemble à {name}. Comparer les dessins et motiver le rappel.")
                break
    previous.append((mark, label))


def render(page, folder, font, seen, alerts, min_size, index):
    sheet = Image.new("RGB", (W, H), page.get("fond", "#f7f1e2"))
    draw = ImageDraw.Draw(sheet)
    panels = []
    for i, panel in enumerate(page["cases"], 1):
        label = f"p.{index} case {i}"
        rect = rectangle(panel["cadre"])
        if intersects(rect, panels) and not panel.get("insert"):
            raise ValueError(f"{label} chevauche une autre case")
        panels.append(rect)
        x, y, r, b = rect
        center = panel.get("centre", [.5, .5])
        require(len(center)==2 and all(0 <= v <= 1 for v in center), "centre de cadrage hors image")
        with Image.open(asset(folder, panel["image"])) as opened:
            pic = ImageOps.exif_transpose(opened).convert("RGB")
            compare(pic, seen, label, alerts, panel.get("rappel"))
            if pic.width < .8*(r-x) or pic.height < .8*(b-y):
                alerts.append(f"{label} agrandissement important")
            crop = ImageOps.fit(pic, (r-x, b-y), Image.Resampling.LANCZOS, centering=tuple(center))
            sheet.paste(crop, (x, y))
        draw.rectangle((x, y, r-1, b-1), outline=INK, width=4)
        for trace in panel.get("traits", []):
            sx, sy, ex, ey = trace
            require(x<=min(sx,ex)<=max(sx,ex)<r and y<=min(sy,ey)<=max(sy,ey)<b,
                    f"{label} trait hors cadre")
            draw.line((sx,sy,ex,ey), "white", 5)
            draw.line((sx,sy,ex,ey), INK, 2)
        bubbles = []
        for cue in panel["bulles"]:
            if cue["type"] == "silence":
                continue
            box = rectangle(cue["zone"], rect)
            require(not intersects(box, bubbles), f"{label} bulles superposées")
            bubbles.append(box)
            balloon(draw, cue, box, rect, font, min_size)
    return sheet


def contacts(paths, dest):
    """Séquences de dix planches, sans réutiliser une même page pour remplir une série."""
    for start in range(0, len(paths), 10):
        group = paths[start:start+10]
        canvas = Image.new("RGB", (5*262, math.ceil(len(group)/5)*436), "#ebe6db")
        draw = ImageDraw.Draw(canvas)
        for i, path in enumerate(group):
            x, y = 6+(i%5)*262, 6+(i//5)*436
            with Image.open(path) as img:
                canvas.paste(img.resize((250,400), Image.Resampling.LANCZOS), (x,y))
            draw.text((x+4, y+404), f"p. {start+i+1}", fill=INK)
        canvas.save(dest / f"serie-{start+1:04}.jpg", quality=90)

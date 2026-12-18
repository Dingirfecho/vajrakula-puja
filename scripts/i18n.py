#!/usr/bin/env python3
"""Separa el texto de las prácticas en partes traducibles.

Las frases que se repiten en las 108 prácticas (instrucciones de ofrenda,
sindhur, dedicación y la oración de bendición) se traducen una sola vez en
"common". Lo propio de cada práctica (propósito, visualización y oración)
va en "practices". Los mantras no se traducen.

  python3 scripts/i18n.py export   -> content/i18n/en.json (fuente)
  python3 scripts/i18n.py check    -> revisa que cada idioma tenga todas las claves
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEXT = json.loads((ROOT / "content/practices-en.json").read_text(encoding="utf-8"))
INDEX = json.loads((ROOT / "content/practices.json").read_text(encoding="utf-8"))

COMMON_EN = {
    "pray": "Pray this as many times as you can, together with hands folded reciting:",
    "offer": "Then give offerings like this:",
    "offerNote": "Saying the mantra, every manner of offerings go out like endless clouds, with AH there is no difference at all between all phenomena and the offerings themselves.",
    "sindhur": "Then, take some of the sindhur powder from the wheel in the center, and place it at the forehead between one’s eyes, the throat and the heart, and pray:",
    "dedicate": "Then dedicate in conclusion in the way detailed at the end of this text.",
    "blessing": "Through the blessings of {name},\nAnd through the truth of interdependence,\nMay the actions of my body, speech and mind,\nBe only for the benefit of the freedom of wanderers.",
}
UI_EN = {
    "eyebrow": "The Upadesha Instructions of Guru Vimalamitra",
    "title": "The 108 Practices",
    "titleEm": "of Oddiyana",
    "byline": "Lama Dorje Sherab · foreword by Lama Fede Andino",
    "search": "Search by name or number",
    "empty": "No practice matches that name or number.",
    "back": "Index",
    "prev": "Previous",
    "next": "Next",
    "language": "Language",
    "footer": "May all beings be happy",
    "note": "",
}
BLESS = re.compile(r"^Through the blessings of (?:the )?(.+?),?\s*(?:\n|And through)", re.S)


def split(n):
    """Devuelve la lista de bloques de una práctica con su clave de traducción."""
    out = []
    uniq = 0
    rev = {v: k for k, v in COMMON_EN.items() if k != "blessing"}
    for b in TEXT[str(n)]:
        t = b["text"]
        if b["type"] == "mantra":
            out.append({"type": "mantra", "text": t})
        elif t in rev:
            out.append({"type": b["type"], "common": rev[t]})
        elif b["type"] == "verse" and t.startswith("Through the blessings of"):
            m = BLESS.match(t)
            out.append({"type": "verse", "common": "blessing", "name": m.group(1).strip()})
        else:
            out.append({"type": b["type"], "key": uniq})
            uniq += 1
    return out


def unique_texts(n):
    return [b["text"] for b, s in zip(TEXT[str(n)], split(n)) if "key" in s]


def export():
    en = {
        "ui": UI_EN,
        "common": COMMON_EN,
        "sections": {s["id"]: s.get("intro", "") for s in INDEX["sections"]},
        "glosses": {str(p["number"]): p["english"] for p in INDEX["practices"] if p["english"]},
        "practices": {str(n): unique_texts(n) for n in range(1, 109)},
    }
    (ROOT / "content/i18n/en.json").write_text(json.dumps(en, ensure_ascii=False, indent=1), encoding="utf-8")
    print("content/i18n/en.json")


def check():
    en = json.loads((ROOT / "content/i18n/en.json").read_text(encoding="utf-8"))
    ok = True
    for f in sorted((ROOT / "content/i18n").glob("*.json")):
        if f.stem == "en":
            continue
        tr = json.loads(f.read_text(encoding="utf-8"))
        miss = [f"ui.{k}" for k in en["ui"] if k not in tr.get("ui", {})]
        miss += [f"common.{k}" for k in en["common"] if k not in tr.get("common", {})]
        miss += [f"sections.{k}" for k in en["sections"] if k not in tr.get("sections", {})]
        miss += [f"glosses.{k}" for k in en["glosses"] if k not in tr.get("glosses", {})]
        for n, v in en["practices"].items():
            if len(tr.get("practices", {}).get(n, [])) != len(v):
                miss.append(f"practices.{n}")
        if "{name}" not in tr.get("common", {}).get("blessing", "{name}"):
            miss.append("common.blessing sin {name}")
        print(f"{f.stem}: {'completo' if not miss else 'faltan ' + str(len(miss)) + ': ' + ', '.join(miss[:12])}")
        ok &= not miss
    return ok


if __name__ == "__main__":
    if sys.argv[1:] == ["export"]:
        export()
    elif sys.argv[1:] == ["check"]:
        sys.exit(0 if check() else 1)

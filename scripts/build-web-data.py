#!/usr/bin/env python3
"""Genera los datos de la web a partir de content/:

  apps/web/data/base.js      estructura, nombres y mantras (comunes a todos los idiomas)
  apps/web/data/<idioma>.js  textos de cada idioma (content/i18n/<idioma>.json)

Son archivos .js (y no .json) para que la página funcione también abriendo
index.html directamente, sin servidor.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import i18n  # noqa: E402

LANGS = [
    ("en", "English"), ("es", "Español"), ("pt", "Português"), ("fr", "Français"),
    ("de", "Deutsch"), ("el", "Ελληνικά"), ("hi", "हिन्दी"), ("zh", "中文"),
]
out_dir = ROOT / "apps/web/data"
out_dir.mkdir(parents=True, exist_ok=True)

romans = ["I", "II", "III", "IV", "V"]
available = [(c, l) for c, l in LANGS if (ROOT / f"content/i18n/{c}.json").exists()]
base = {
    "langs": [{"code": c, "label": l} for c, l in available],
    "sections": [
        {"id": s["id"], "roman": romans[i], "title": s["title"].split(". ", 1)[1], "from": s["from"], "to": s["to"]}
        for i, s in enumerate(i18n.INDEX["sections"])
    ],
    "practices": [
        {"n": p["number"], "name": p["name"], "section": p["section"], "blocks": i18n.split(p["number"])}
        for p in i18n.INDEX["practices"]
    ],
}
# Calendario lunar de práctica (12 meses de 30 días)
base["calendar"] = json.loads((ROOT / "content/calendar.json").read_text(encoding="utf-8"))["months"]
(out_dir / "base.js").write_text("window.PUJAS = " + json.dumps(base, ensure_ascii=False) + ";\n", encoding="utf-8")
for code, _ in available:
    data = json.loads((ROOT / f"content/i18n/{code}.json").read_text(encoding="utf-8"))
    # Prólogo, prefacio y cómo hacer la puja (content/intro/<idioma>.json)
    intro = ROOT / f"content/intro/{code}.json"
    if intro.exists():
        data["intro"] = json.loads(intro.read_text(encoding="utf-8"))
    (out_dir / f"{code}.js").write_text(
        "(window.PUJAS_I18N = window.PUJAS_I18N || {})." + code + " = " + json.dumps(data, ensure_ascii=False) + ";\n",
        encoding="utf-8")
print("idiomas:", ", ".join(c for c, _ in available), "->", out_dir.relative_to(ROOT))

# Quiz "¿Qué práctica necesito?": estructura y textos en todos los idiomas.
quiz = json.loads((ROOT / "content/quiz.json").read_text(encoding="utf-8"))
(out_dir / "quiz.js").write_text("window.PUJAS_QUIZ = " + json.dumps(quiz, ensure_ascii=False) + ";\n", encoding="utf-8")
print("quiz ->", (out_dir / "quiz.js").relative_to(ROOT))

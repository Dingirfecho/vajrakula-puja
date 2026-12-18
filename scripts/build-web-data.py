#!/usr/bin/env python3
"""Genera apps/web/data.js a partir de content/ para que la página funcione
también abriendo index.html directamente, sin servidor."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
index = json.loads((root / "content/practices.json").read_text(encoding="utf-8"))
texts = json.loads((root / "content/practices-en.json").read_text(encoding="utf-8"))

data = {
    "sections": index["sections"],
    "practices": [
        {
            "n": p["number"],
            "name": p["name"],
            "english": p["english"],
            "section": p["section"],
            "text": texts[str(p["number"])],
        }
        for p in index["practices"]
    ],
}
out = root / "apps/web/data.js"
out.write_text("window.PUJAS = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
print(f"{len(data['practices'])} prácticas -> {out.relative_to(root)}")

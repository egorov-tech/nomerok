#!/usr/bin/env python3
"""Сборка демо: python3 build.py → dist/. Путь публикации задаёт BASE_PATH, по умолчанию /wardex-frontend/."""
import hashlib
import json
import re
import shutil

import components as ui
from core import BASE, DIST, SRC, TAKEN, TOTAL, data, typo


def css():
    """Все компоненты одной строкой: стили встроены в страницу, отдельного запроса нет."""
    text = "\n".join(f.read_text(encoding="utf-8") for f in sorted((SRC / "css").glob("*.css")))
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S).replace("url(/fonts/", f"url({BASE}fonts/")
    text = re.sub(r"\s+", " ", text)
    return re.sub(r" ?([{};,>]) ?", r"\1", text).replace(": ", ":").replace(";}", "}").strip()


def js():
    """Каждый файл в своей области видимости, страница загружает один модуль."""
    return "\n".join("{\n" + f.read_text(encoding="utf-8").strip() + "\n}" for f in sorted((SRC / "js").glob("*.js")))


def publish(stem, content):
    """Файл с отпечатком в имени: можно держать в кэше сколько угодно."""
    name = f"{stem}.{hashlib.sha256(content.encode()).hexdigest()[:8]}.js"
    (DIST / name).write_text(content, encoding="utf-8")
    return name


def page(name, path, scripts, theme="light", head=""):
    meta, body = (SRC / "pages" / f"{name}.html").read_text(encoding="utf-8").split("\n---\n", 1)
    meta = dict(line.split(": ", 1) for line in meta.strip().splitlines())
    body = re.sub(r"\[\[(\w+)\]\]", lambda m: ui.BLOCKS[m[1]](), body)
    body = body.replace("{{base}}", BASE).replace("{{taken}}", str(TAKEN)).replace("{{total}}", str(TOTAL))
    tags = "".join(f'<script type="module" src="{BASE}{s}"></script>' for s in scripts)
    markup = (
        '<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        f'<title>{meta["title"]}</title><meta name="description" content="{meta["description"]}">'
        f'<meta name="theme-color" content="{"#10141A" if theme == "dark" else "#DDE3E9"}">'
        f'<link rel="icon" type="image/png" sizes="32x32" href="{BASE}mark-32.png">'
        f'<link rel="icon" type="image/svg+xml" sizes="any" href="{BASE}mark.svg">'
        f'<link rel="apple-touch-icon" sizes="180x180" href="{BASE}apple-touch-icon.png">'
        f'<link rel="preload" href="{BASE}fonts/Sofia-800-cyrillic.woff2" as="font" type="font/woff2" crossorigin>'
        f"<style>{CSS}</style>{head}</head>"
        f'<body class="{theme}">{typo(ui.header(BASE + path))}<main id="main">{typo(body)}</main>{typo(ui.footer())}{tags}</body></html>'
    )
    out = DIST / path / "index.html" if not path.endswith(".html") else DIST / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(markup, encoding="utf-8")


shutil.rmtree(DIST, ignore_errors=True)
shutil.copytree(SRC / "static", DIST)
CSS = css()
SITE = publish("site", js())
HERO = publish("hero", (SRC / "hero.js").read_text(encoding="utf-8"))
shutil.copy(SRC / "subscription.js", DIST / "subscription.js")
CABINET = publish("cabinet", (SRC / "cabinet.js").read_text(encoding="utf-8"))
page("index", "", [SITE], "dark", f'<script>window.HERO="{BASE}{HERO}"</script>')
state = json.dumps({"prices": data["prices"], "traffic": data["traffic"], "devices": data["devices"], "place": TAKEN + 1})
page("podpiska", "podpiska/", [SITE, CABINET], head=f'<script type="application/json" id="demo-data">{state}</script>')
page("404", "404.html", [SITE])
print(f"Готово: {len(list(DIST.rglob('*.html')))} страницы, путь {BASE}")

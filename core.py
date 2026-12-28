"""Данные, цены и типографика. Все числа демо лежат в data.json и придуманы для показа."""
import json
import os
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
BASE = os.environ.get("BASE_PATH", "/wardex-frontend/")
REPO = "https://github.com/egorov-tech/wardex-frontend"

data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
PRICES = data["prices"]
TAKEN, TOTAL = data["places"]["taken"], data["places"]["total"]


def rub(n):
    return f"{n:,}".replace(",", "\u202f") + "\u00a0₽"


def buy(plan, term):
    return f"{BASE}podpiska/?plan={plan}&amp;term={term}"


SHORT_WORD = re.compile(
    r"(?<![\wа-яё-])((?:[а-яё]{1,2}|для|или|при|без|над|под|про|что|как|это|ещё|все|№|от|до"
    r"|Не|Но|На|По|За|Из|От|И|А|В|С|У|О|К|Я)) (?=\S)"
)
LAST_WORD = re.compile(r"([^<>]{28,}) ([^\s<>]{1,11}</(?:p|li|dd|dt|summary)>)")
NUMBER_UNIT = re.compile(r"(\d) (?=(?:₽|ГБ|дн|мес|устр|из))")


def typo(markup):
    """Неразрывные пробелы: короткие слова и числа с единицами. Скрипты, стили и код не трогаем."""
    markup = LAST_WORD.sub("\\1\u00a0\\2", markup)
    out, skip = [], 0
    for part in re.split(r"(<[^>]+>)", markup):
        if part.startswith("<"):
            if re.match(r"<(script|style|code)\b", part):
                skip += 1
            elif re.match(r"</(script|style|code)", part):
                skip -= 1
        elif not skip:
            part = SHORT_WORD.sub("\\1\u00a0", SHORT_WORD.sub("\\1\u00a0", part))
            part = NUMBER_UNIT.sub("\\1\u00a0", part)
        out.append(part)
    return "".join(out)

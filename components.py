"""Повторяющиеся блоки. В страницах вызываются как [[имя]], шапка и подвал стоят на каждой странице."""
from core import BASE, PRICES, REPO, TAKEN, TOTAL, buy, data, rub

SHIELD = "M50 6Q53 6 56 8 70 15 85 17 91 18 91 24V42C91 72 72 86 55 94Q50 96 45 94C28 86 9 72 9 42V24Q9 18 15 17 30 15 44 8 47 6 50 6Z"
MARK = (
    f'<svg viewBox="0 0 100 100" aria-hidden="true"><path class="mk-b" d="{SHIELD}"/>'
    f'<path class="mk-r" d="{SHIELD}" transform="translate(50 50) scale(.86) translate(-50 -50)"/>'
    '<path class="mk-w" d="M29 33 40 61 50 43 60 61 71 33"/></svg>'
)

# Срок: ключ цены, подпись кнопки, подпись цены
TERMS = (("1", "Месяц", "на месяц"), ("3", "3 месяца", "на 3 месяца"), ("12", "Год", "на год"))
DEFAULT_TERM = "3"
NAV = ((f"{BASE}#put", "Схема"), (f"{BASE}#tarify", "Тарифы"), (f"{BASE}podpiska/", "Тестовая подписка"), (f"{BASE}#kak", "Как сделано"))
PARTS = (("svyaz", "Одна подписка"), ("put", "Схема"), ("tarify", "Тарифы"), ("kak", "Как сделано"))


def switch(label, options, active):
    """Переключатель: options это пары (ключ, подпись)."""
    buttons = "".join(
        f'<button type="button" data-sw="{key}" aria-pressed="{"true" if key == active else "false"}">{name}</button>'
        for key, name in options
    )
    return f'<div class="seg" role="group" aria-label="{label}">{buttons}</div>'


def plan_term(plan, name, term):
    """Сумма крупно, условия строками «что и сколько», потом кнопка."""
    m, _, title = term
    price, months = PRICES[plan][m], int(m)
    rows = []
    if months > 1:
        rows.append(("В пересчёте", f"{rub(round(price / months))} в месяц"))
        rows.append(("Экономия к помесячной", rub(PRICES[plan]["1"] * months - price)))
    rows.append(("Серверы", "Все города" if plan == "full" else "Один город"))
    rows.append(("Трафик", f'{data["traffic"][plan]} ГБ в месяц'))
    terms = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in rows)
    return (
        f'<div class="pr" data-p="{m}"{"" if m == DEFAULT_TERM else " hidden"}><p class="sum">{rub(price)}<span class="vh"> {title}</span></p>'
        f'<dl class="kv">{terms}</dl>'
        f'<a class="btn {"ink" if plan == "full" else "white"}" href="{buy(plan, m)}">Выбрать «{name}»</a></div>'
    )


def plan_card(plan, name, lead, items):
    terms = "".join(plan_term(plan, name, t) for t in TERMS)
    features = "".join(f"<li>{i}</li>" for i in items)
    return f'<div class="cell plan {plan}"><h3 class="plan-t">{name}</h3><p>{lead}</p>{terms}<ul>{features}</ul></div>'


def plans():
    full = plan_card("full", "Полный", "Для игр и видео", (
        "Запасной город, если один недоступен", "Три устройства на одну подписку", "Цена не растёт при продлении вовремя",
    ))
    standard = plan_card("standard", "Стандартный", "Для сайтов и почты", (
        "Три устройства на одну подписку", "Цена не растёт при продлении вовремя", "Перейти на «Полный» можно в любой день",
    ))
    return (
        f'<section class="sheet grid plans sw" id="tarify" data-term data-v="{DEFAULT_TERM}"><div class="cell plans-a"><h2>Два тарифа, любой срок</h2>'
        f'{switch("Срок", [(m, name) for m, name, _ in TERMS], DEFAULT_TERM)}</div>{full}{standard}'
        '<div class="cell plans-n"><ul><li>Срок меняется сразу во всех блоках страницы</li>'
        "<li>Кнопка откроет тестовую подписку</li><li>Карта не нужна, платежей здесь нет</li></ul>"
        '<p class="note">Цены, числа мест и трафик придуманы для демо.</p></div></section>'
    )


def offer():
    """Карточка на первом экране: кто следующий, срок с ценой, одна кнопка."""
    options, terms = [], ""
    for m, name, _ in TERMS:
        price = PRICES["full"][m]
        options.append((m, f"{name}<b>{rub(price)}</b>"))
        terms += (
            f'<div class="buy" data-p="{m}"{"" if m == DEFAULT_TERM else " hidden"}><p>«Полный», {data["traffic"]["full"]} ГБ в месяц</p>'
            f'<a class="plate" href="{buy("full", m)}">Занять № {TAKEN + 1} за {rub(price)}</a></div>'
        )
    return (
        f'<div class="offer sw" data-term data-v="{DEFAULT_TERM}"><p class="offer-n"><b data-n>Следующее место № {TAKEN + 1}</b>'
        f'<span data-d>Свободно {TOTAL - TAKEN} из {TOTAL}</span></p>{switch("Срок", options, DEFAULT_TERM)}{terms}'
        '<p class="tg">Демо · без оплаты</p></div>'
    )


def rail():
    """Столбик разделов: раскатывается, когда шапка уходит, и отмечает, где вы читаете (src/js/rail.js)."""
    parts = "".join(f'<a class="rl-s" href="#{i}"><span>{t}</span><i></i></a>' for i, t in PARTS)
    board = "".join(f'<rect x="{n % 10 * 10}" y="{n // 10 * 8}" width="8" height="6" rx="1.4"/>' for n in range(TOTAL))
    return (
        f'<div class="rail"><nav aria-label="Разделы страницы"><a class="rl-l" href="#main" aria-label="В начало">{MARK}<span>Wardex</span></a>'
        f'<button class="rl-b" type="button" aria-expanded="false">{MARK}<span class="vh">Разделы: </span><b>Меню</b></button>'
        f'<div class="rl-c">{parts}<div class="rl-n"><svg viewBox="0 0 98 78" aria-hidden="true">{board}</svg><p>Занято {TAKEN} из {TOTAL}</p></div>'
        f'<div class="rl-go"><a href="{BASE}podpiska/">Открыть подписку</a></div></div></nav></div>'
    )


# Приложения на схеме: название, идёт ли через сервер
APPS = (("Банк", 0), ("Госуслуги", 0), ("Маркетплейс", 0), ("Рабочая почта", 1), ("Файлы команды", 1), ("Отель в Риме", 1))


def flip():
    return f'<button type="button" class="flip" role="switch" aria-checked="true"><i>{MARK}</i><span>Wardex включён</span></button>'


def route():
    """Схема с выключателем: видно, что меняется, когда подписка включена (src/js/route.js)."""
    apps = "".join(f'<li data-via="{via}">{name}</li>' for name, via in APPS)
    return (
        '<div class="board on" data-city="0"><ul class="apps" aria-label="Что вы открываете">'
        f'{apps}</ul><svg class="wires" aria-hidden="true"></svg><div class="outs" aria-live="polite">'
        '<div class="out o-d"><h3>Напрямую</h3><p data-on="Банк и Госуслуги открываются как обычно." data-off="Всё идёт напрямую, минуя сервер.">Банк и Госуслуги открываются как обычно.</p><p class="brief">Без сервера</p></div>'
        '<div class="out o-v"><h3><span>Город А</span><span>Город Б</span></h3><p>Остальное идёт через сервер.</p><p class="brief">Через сервер</p>'
        '<button type="button" class="fall" aria-pressed="false">А если откажет?</button></div></div></div>'
    )


def ticker():
    facts = ("Одна подписка на три устройства", "Сайт, кабинет, бот и Mini App", "Сцена на чистом WebGL2", "Без фреймворков и чужих скриптов", "Работает с клавиатуры")
    items = "".join(f"<li>{MARK}{x}</li>" for x in facts)
    return (
        f'<div class="run"><div class="run-t"><ul>{items}</ul><ul aria-hidden="true">{items}</ul></div>'
        '<button class="run-b" type="button" aria-pressed="false" aria-label="Остановить строку"></button></div>'
    )


def end():
    return (
        f'<section class="end"><div><h2>Следующее место: № {TAKEN + 1}</h2><p>Откройте тестовую подписку и попробуйте оплатить её дважды.</p>'
        f'<div class="act"><a class="btn ink" href="{BASE}podpiska/">Открыть подписку</a><a class="btn over" href="{REPO}">Код на GitHub</a></div></div>'
        f'<div class="tag" aria-hidden="true"><i></i><b>{TAKEN + 1}</b></div></section>'
    )


BLOCKS = {f.__name__: f for f in (plans, offer, rail, flip, route, ticker, end)}


def header(url):
    links = "".join(f'<a href="{u}"{" aria-current=page" if u == url else ""}>{t}</a>' for u, t in NAV)
    return (
        '<a class="skip" href="#main">К содержанию</a><header class="top">'
        f'<a class="logo" href="{BASE}" aria-label="Wardex, на главную">{MARK}Wardex</a><nav aria-label="Разделы">{links}</nav>'
        f'<a class="btn sm" href="{REPO}">Код</a>'
        f'<details class="menu"><summary>Меню</summary><nav aria-label="Меню">{links}<a href="{REPO}">Код на GitHub</a></nav></details></header>'
    )


def footer():
    links = "".join(f'<a href="{u}">{t}</a>' for u, t in NAV)
    return (
        f'<footer class="foot"><div><a class="logo" href="{BASE}" aria-label="Wardex, на главную">{MARK}Wardex</a>'
        '<p>Демо интерфейса. Данные вымышлены, оплаты и доступа к сервису нет.</p></div>'
        f'<nav aria-label="Нижнее меню">{links}</nav><nav aria-label="Автор"><a href="https://github.com/egorov-tech">Артём Егоров</a><a href="{REPO}">Код</a></nav></footer>'
    )

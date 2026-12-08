#!/usr/bin/env python3
"""data/*.json の内容を、HTMLの中に直接書き込む（検索エンジン向け）。

ページを開くとスクリプトが最新のデータで書き直すので、見た目は変わりません。
検索エンジンが、スクリプトを動かさなくても活動やお知らせを読めるようにするためのものです。

使い方：リポジトリの一番上で  python3 tools/prerender.py
（GitHub Actions の「prerender」が、data/ を更新したときに自動で実行します）
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def esc(s):
    return html.escape(str(s or ''), quote=True)


def fmt(d):
    return str(d or '').replace('-', '.')


def load(name, key):
    data = json.loads((ROOT / 'data' / name).read_text(encoding='utf-8'))
    return data.get(key, []) if key else data


acts_raw = load('activities.json', 'activities')
acts = sorted(acts_raw, key=lambda a: str(a.get('date', '')), reverse=True)
news = sorted(load('news.json', 'news'), key=lambda n: str(n.get('date', '')), reverse=True)
site = load('site.json', None)
TAPES = ['rgba(255,217,74,.8)', 'rgba(63,125,219,.45)', 'rgba(255,138,92,.6)']


def url(a):
    return 'activity.html#' + esc(a.get('id'))


def pic(a):
    if a.get('image'):
        return f'<img src="{esc(a["image"])}" alt="{esc(a.get("title"))}" loading="lazy">'
    return f'<div class="ill {esc(a.get("color") or "white")}"><b>{esc(a.get("title"))}</b></div>'


def tags():
    rot = [-2, 1.5, -.6]
    return ''.join(
        f'<a class="tag rough {esc(a.get("color") or "white")}" style="transform:rotate({rot[i % 3]}deg)" href="{url(a)}">'
        f'<b>{esc(a["tag"])}</b><i>{esc(a.get("tag_date"))}</i></a>'
        for i, a in enumerate(x for x in acts_raw if x.get('tag')))


def cards():
    return ''.join(
        f'<a class="e" href="{url(a)}" data-cat="{esc(a.get("category"))}">'
        f'<figure class="pf rough"><span class="tape" style="background:{TAPES[i % 3]}"></span>{pic(a)}</figure>'
        f'<div class="meta"><span class="chip rough">{esc(a.get("category"))}</span><span>{esc(a.get("date_label") or fmt(a.get("date")))}</span></div>'
        f'<h2>{esc(a.get("title"))}</h2><p>{esc(a.get("summary"))}</p><span class="link">くわしく読む →</span></a>'
        for i, a in enumerate(acts))


def news_list(items):
    out = []
    for n in items:
        link = f'<a class="src link" href="{esc(n["link"])}">Instagramで見る</a>' if n.get('link') else '<span></span>'
        text = f'<p>{esc(n.get("text"))}</p>' if n.get('text') else ''
        out.append(f'<li><time datetime="{esc(n.get("date"))}">{fmt(n.get("date"))}</time><h3>{esc(n.get("title"))}</h3>{link}{text}</li>')
    return ''.join(out)


def ig():
    out = []
    for p in site.get('instagram_posts') or []:
        if not p or not p.get('url'):
            continue
        img = f'<img class="ph-sq" src="{esc(p["image"])}" alt="" loading="lazy">' if p.get('image') else ''
        out.append(f'<a class="ig-post rough" href="{esc(p["url"])}"><span class="who"><img src="img/logo.png" alt="">yoroduya.yu</span>{img}'
                   f'<p>{esc(p.get("caption"))}</p><span class="meta2"><span>{fmt(p.get("date"))}</span><span>Instagramで見る →</span></span></a>')
    return ''.join(out)


def sponsors():
    out = []
    for x in load('sponsors.json', 'sponsors'):
        if not x or not x.get('name') or x.get('main'):
            continue
        inner = ('<em>メインスポンサー</em>' if x.get('main') else '') + (f'<img src="{esc(x["logo"])}" alt="{esc(x["name"])}" loading="lazy">' if x.get('logo') else f'<b>{esc(x["name"])}</b>') \
            + (f'<span>{esc(x["comment"])}</span>' if x.get('comment') else '')
        out.append(f'<li class="sp rough{" main" if x.get("main") else ""}">' + (f'<a href="{esc(x["url"])}" rel="noopener">{inner}</a>' if x.get('url') else f'<div>{inner}</div>') + '</li>')
    return ''.join(out) + '<li class="sp empty"><div><b>ここに、あなたのお名前を。</b><span>応援してくださる方を募集しています</span></div></li>'


def paras(t):
    ps = [p.strip() for p in re.split(r'\n\s*\n', str(t or '')) if p.strip()]
    return ''.join(f'<p>{esc(p).replace(chr(10), "<br>")}</p>' for p in ps)


def prof_val(v):
    v = str(v or '')
    if re.match(r'https?://', v):
        m = re.search(r'instagram\.com/([^/?#]+)', v)
        short = '@' + m.group(1) if m else re.sub(r'^https?://(www\.)?', '', v).rstrip('/')
        return f'<a href="{esc(v)}" rel="noopener">{esc(short)}</a>'
    return esc(v).replace('\n', '<br>')


def prof(rows):
    rows = [r for r in (rows or []) if r and r.get('label')]
    if not rows:
        return ''
    return '<div class="ms-prof"><h3>会社概要</h3><dl>' + ''.join(f'<dt>{esc(r["label"])}</dt><dd>{prof_val(r.get("value"))}</dd>' for r in rows) + '</dl></div>'


def main_sponsor():
    out = []
    for x in load('sponsors.json', 'sponsors'):
        if not x or not x.get('name') or not x.get('main'):
            continue
        if x.get('photo'):
            art = f'<img src="{esc(x["photo"])}" alt="{esc(x["name"])}の写真">'
        elif x.get('logo'):
            art = f'<img src="{esc(x["logo"])}" alt="{esc(x["name"])}">'
        else:
            art = '<img src="img/egg-sandwich.svg" alt="">'
        sub = f'<p class="ms-sub">{esc(x["comment"])}</p>' if x.get('comment') else ''
        btn = f'<a class="btn rough" href="{esc(x["url"])}" rel="noopener">{esc(x["name"])}のホームページを見る</a>' if x.get('url') else ''
        out.append(f'<div class="ms rough">\n  <div class="ms-art{" photo" if x.get("photo") else ""}">{art}</div>\n'
                   f'  <div class="ms-txt"><span class="ms-k">いつも応援してくださっています</span><h3 class="ms-name">{esc(x["name"])}</h3>{sub}{paras(x.get("description"))}{btn}</div>{prof(x.get("profile"))}\n</div>')
    return ''.join(out)


def fill(page, el_id, content):
    path = ROOT / page
    s = path.read_text(encoding='utf-8')
    block = f'<!--pre:{el_id}-->{content}<!--/pre:{el_id}-->'
    marked = re.compile(rf'<!--pre:{el_id}-->.*?<!--/pre:{el_id}-->', re.S)
    if marked.search(s):
        s = marked.sub(lambda m: block, s, count=1)
    else:  # 初回：空の入れ物の中に書き込む
        empty = re.compile(rf'(<(div|ul)\b[^>]*\bid="{el_id}"[^>]*>)(</\2>)')
        if not empty.search(s):
            raise SystemExit(f'{page}: #{el_id} が見つかりません')
        s = empty.sub(lambda m: m.group(1) + block + m.group(3), s, count=1)
    path.write_text(s, encoding='utf-8')


fill('index.html', 'tags', tags())
fill('index.html', 'newsTop', news_list(news[:3]))
fill('index.html', 'igGrid', ig())
fill('activities.html', 'book', cards())
fill('news.html', 'igGrid', ig())
fill('news.html', 'newsAll', news_list(news))
fill('sponsor.html', 'sponsors', sponsors())
fill('sponsor.html', 'mainSponsor', main_sponsor())
print('prerender: 活動', len(acts), '件・お知らせ', len(news), '件を書き込みました')

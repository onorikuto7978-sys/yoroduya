#!/usr/bin/env python3
"""サイトのURLを、独自ドメインに切り替える（または github.io に戻す）。

使い方（リポジトリの一番上で）:
  python3 tools/set-domain.py yoroduya.me
  python3 tools/set-domain.py --github     # 元の onorikuto7978-sys.github.io/yoroduya/ に戻す

書き換えるもの：各ページの canonical・OGP・構造化データのURL、sitemap.xml、robots.txt、
404.html の基準パス、README.md。GitHub の Settings → Pages の「Custom domain」は別に設定する。
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GITHUB = 'https://onorikuto7978-sys.github.io/yoroduya/'


def current_base():
    m = re.search(r'<link rel="canonical" href="(https://[^"]+?/)(?:[a-z0-9_.-]+\.html)?">', (ROOT / 'index.html').read_text(encoding='utf-8'))
    return m.group(1) if m else GITHUB


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    arg = sys.argv[1].strip().lower()
    if arg == '--github':
        new = GITHUB
    else:
        if not re.fullmatch(r'[a-z0-9-]+(\.[a-z0-9-]+)+', arg):
            raise SystemExit('ドメインの形が正しくありません（例：yoroduya.me）')
        new = f'https://{arg}/'
    old = current_base()
    if old == new:
        print('すでに', new, 'になっています')
        return
    files = [*ROOT.glob('*.html'), ROOT / 'sitemap.xml', ROOT / 'robots.txt', ROOT / 'README.md']
    changed = 0
    for f in files:
        if not f.exists() or f.name.startswith('google'):
            continue
        s = f.read_text(encoding='utf-8')
        t = s.replace(old, new)
        if f.name == '404.html':
            t = re.sub(r'<base href="[^"]*">', '<base href="/yoroduya/">' if new == GITHUB else '<base href="/">', t)
        if t != s:
            f.write_text(t, encoding='utf-8')
            changed += 1
    print(f'{old} → {new}（{changed} ファイルを書き換え）')


if __name__ == '__main__':
    main()

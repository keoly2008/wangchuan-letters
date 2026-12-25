"""将全部游戏资源内嵌到一个 HTML 文件。仅使用 Python 3 标准库。"""
import base64
import json, re
from pathlib import Path

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def url(file, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(file.read_bytes()).decode("ascii")

def build():
    assets = {}
    for pattern, mime in (("*.png","image/png"), ("*.webp", "image/webp"), ("*.mp3", "audio/mpeg")):
        for file in sorted(root.glob(pattern)):
            assets[file.name] = url(file, mime)
    logo = assets.pop("logo.webp")
    page = read("index.html").replace('<link rel="stylesheet" href="style.css">', '<style>\n' + read("style.css") + '\n</style>')
    page = page.replace('src="logo.webp"', 'src="' + logo + '"')
    page = page.replace('src="title.webp"', 'src="' + assets["title.webp"] + '"')
    def inline(m):
        source = read(m.group(1)).replace('</script>', '<\\/script>')
        prefix = 'window.ASSETS=' + json.dumps(assets) + ';' if m.group(1)=='story.js' else ''
        return '<script>\n' + prefix + '\n' + source + '\n</script>'
    page = re.sub(r'<script src="([a-z0-9]+\.js)"></script>',inline,page)
    output = root.parent / '忘川来信-双击游玩.html'
    output.write_text(page, encoding="utf-8")
    print(output)

if __name__ == '__main__':
    build()

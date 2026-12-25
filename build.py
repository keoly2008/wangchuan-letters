"""将全部游戏资源内嵌到一个 HTML 文件。仅使用 Python 3 标准库。"""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def url(file, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(file.read_bytes()).decode("ascii")

def build():
    assets = {}
    for pattern, mime in (("*.webp", "image/webp"), ("*.mp3", "audio/mpeg")):
        for file in sorted(root.glob(pattern)):
            assets[file.name] = url(file, mime)
    logo = assets.pop("logo.webp")
    page = read("index.html").replace('<link rel="stylesheet" href="style.css">', '<style>\n' + read("style.css") + '\n</style>')
    page = page.replace('src="logo.webp"', 'src="' + logo + '"')
    page = page.replace('src="title.webp"', 'src="' + assets["title.webp"] + '"')
    page = page.replace('<script src="story.js"></script>', '<script>\n' + read('story.js') + '\n</script>')
    page = page.replace('<script src="game.js"></script>', '<script>window.ASSETS=' + json.dumps(assets) + ';\n' + read('game.js') + '\n</script>')
    output = root.parent / '忘川来信-双击游玩.html'
    output.write_text(page, encoding="utf-8")
    print(output)

if __name__ == '__main__':
    build()

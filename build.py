"""用 Python 3 标准库生成独立的公开试玩 HTML。图片和音乐按需解码。"""
import base64
from pathlib import Path
import re

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def url(name):
    return 'data:image/webp;base64,' + base64.b64encode((root / name).read_bytes()).decode('ascii')

# 逐项存储二进制资源。避免把整套 4K 图和音乐拼进一条 JavaScript 语句。
LOADER = """<script>
window.ASSETS = new Proxy(Object.create(null), {
  get(cache,name){
    if(cache[name])return cache[name];
    if(name==='title.webp')return document.getElementById('openingArt').src;
    const data=document.getElementById('asset-'+name);
    if(!data)return;
    const raw=atob(data.textContent);
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
    const type=name.endsWith('.mp3')?'audio/mpeg':'image/webp';
    cache[name]=URL.createObjectURL(new Blob([bytes],{type}));
    data.remove();
    return cache[name];
  }
});
window.ASSETS['title.webp']=document.getElementById('openingArt').src;
</script>
"""

def build():
    page = read('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>\n'+read('style.css')+'\n</style>')
    page = page.replace('src="logo.webp"', 'src="'+url('logo.webp')+'"')
    page = page.replace('src="title.webp"', 'id="openingArt" src="'+url('title.webp')+'"')
    def inline(m):
        source = read(m.group(1)).replace('</script>', r'<\/script>')
        return '<script>\n'+source+'\n</script>'
    head, scripts = page.split('<script src="story.js"></script>',1)
    scripts = re.sub(r'<script src="([a-z0-9]+\.js)"></script>',inline,'<script src="story.js"></script>'+scripts)
    output=root.parent/'忘川来信-双击游玩.html'
    with output.open('wb') as dest:
        dest.write(head.encode())
        for pattern in ('*.webp','*.mp3'):
            for file in sorted(root.glob(pattern)):
                if file.name in ('title.webp','logo.webp'):continue
                dest.write(f'<script type="application/octet-stream" id="asset-{file.name}">'.encode())
                dest.write(base64.b64encode(file.read_bytes()))
                dest.write(b'</script>\n')
        dest.write(LOADER.encode())
        dest.write(scripts.encode())
    print(output)
if __name__=='__main__':
    build()

const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const {SCENES,ART,MUSIC,BOOKS,BOOK_URLS,KEEPSAKES,ENDINGS,lineText}=vm.runInNewContext(fs.readFileSync(__dirname+"/story.js","utf8")+"\n;({SCENES,ART,MUSIC,BOOKS,BOOK_URLS,KEEPSAKES,ENDINGS,lineText})");
const readme=fs.readFileSync(__dirname+"/README.md","utf8");
assert.equal(BOOK_URLS.length,BOOKS.length);
BOOKS.forEach(([title],i)=>{
  const row=readme.split('\n').find(line=>line.startsWith('|')&&line.includes('《'+title+'》'));
  const href=BOOK_URLS[i];
  if(href)assert.match(href,/^https:\/\/fanqienovel\.com\/page\/\d+$/);
  assert.ok(row?.includes(href?'('+href+')':'尚未发布'),'原著链接或出版状态不一致 '+title);
});
const reached=new Set(),missing=new Set(Object.keys(ART)),endings=new Set(),items=new Set();
let decisions=0,lines=0;
function check(id,via=[]){
  assert.ok(!via.includes(id),"剧情回环 "+id);
  if(reached.has(id))return;
  reached.add(id);
  const s=SCENES[id];
  assert.ok(s,"找不到场景 "+id);
  assert.ok(ART[s.art]&&MUSIC[s.sound],id);
  missing.delete(s.art);
  if(s.item){assert.ok(KEEPSAKES[s.item]);items.add(s.item)}
  assert.ok(s.lines.length);
  for(const l of s.lines){
    if(l.startsWith('?')) {assert.ok(SCENES[l.slice(1).split('|')[0]]);assert.equal(l.split('|').length,3)}
    assert.ok(lineText(l,via)[1]);lines++;
  }
  if(s.end){endings.add(s.end);assert.ok(ENDINGS[s.end]&&!s.next);return}
  if(Array.isArray(s.next)){decisions++;for(const [label,key] of s.next){assert.ok(label);check(key,via.concat(id))}}
  else check(s.next,via.concat(id));
}
check(BOOKS[0][3]);assert.ok(BOOKS.every(b=>reached.has(b[3])));check('dawn');
assert.equal(reached.size,Object.keys(SCENES).length);
missing.delete('title');assert.equal(missing.size,0);assert.equal(items.size,3);assert.equal(endings.size,4);
for(const file of [...Object.keys(ART).concat('logo').map(k=>k+'.webp'),...Object.keys(MUSIC).map(k=>k+'.mp3')]){
 assert.ok(fs.statSync(__dirname+'/'+file).size>20000,file)
}
console.log({scenes:reached.size,lines,decisions,art:Object.keys(ART).length,music:Object.keys(MUSIC).length,endings:endings.size,items:items.size});

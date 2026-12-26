// Run locally with node check.cjs. No dependencies or network needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{},document:{querySelector(){return {getContext:()=>({})}}}};
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="(.+?)"/g)].map(m=>m[1]);
for(const f of scripts){const code=fs.readFileSync(f,'utf8');assert(!code.includes('const LOCAL_TEXT='));assert(!code.includes('此刻，你会'));if(f!=='game.js')vm.runInNewContext(code,c,{filename:f})}
const {ART,SCENES,CHRONICLE,allKeys,reels,MYSTERIES,MUSIC,ENDINGS,KEEPSAKES}=vm.runInNewContext('({ART,SCENES,CHRONICLE,allKeys,reels,MYSTERIES,MUSIC,ENDINGS,KEEPSAKES})',c);
const pics=new Set(),found=new Set(),names=Object.keys(ART);
for(const name of names){
 const data=fs.readFileSync(name+'.webp');
 assert.equal(data.toString('ascii',12,16),'VP8 ',name);
 assert.equal(data.readUInt16LE(26)&16383,3840,name);
 assert.equal(data.readUInt16LE(28)&16383,2160,name);
 assert.equal(data.toString('ascii',8,12),'WEBP');found.add(require('node:crypto').createHash('sha256').update(data).digest('hex'))
}
assert.equal(names.length,found.size);
assert.equal(Object.keys(MUSIC).length,100);
const tracks=new Set();
for(const t in MUSIC){
 const data=fs.readFileSync(t+'.mp3');
 assert(data.length>80000&&Object.values(SCENES).some(s=>s.sound===t),t);
 tracks.add(require('node:crypto').createHash('sha256').update(data).digest('hex'));
}
assert.equal(tracks.size,100);
console.log('独立配乐',tracks.size,'首，画面 3840 × 2160');
assert.equal(allKeys.length,669);
CHRONICLE.forEach((book,i)=>{
 const images=book.flatMap(x=>x[1]);images.forEach(k=>pics.add(k));
 assert.equal(book.length,[200,191,142,136][i]);assert.equal(images.length,[682,794,764,706][i]);
 for(const [t,keys,b] of book){
  assert.equal(new Set(keys).size,keys.length,t);
  assert(keys.length>=3&&keys.length===b.length&&b.every(q=>q.length>0),t);
  assert(keys.every(k=>ART[k]),t)
 }
 console.log('稿件',i+1,book.length,'章，画面',images.length,'，插画',new Set(images).size);
});
assert.equal(pics.size,291);
for(const [k,a] of Object.entries(reels))for(const [id] of a)assert(ART[id],k+' '+id);
for(const [i,q] of MYSTERIES.entries()){
 assert.equal(SCENES[q.scene].art,q.art,q.title);
 assert.equal(SCENES['b'+q.book+'_'+q.n].art,q.art,q.title);
 assert(q.spots||/^\d{4}$/.test(q.code))
}
for(let root of ['b1_1','job']){
 let ids=new Set(),ends=new Set(),items=new Set(),choices=0;
 function visit(id){
  if(ids.has(id))return;
  const s=SCENES[id];assert(s,id);ids.add(id);
  assert(s.lines.length&&s.lines.every(x=>typeof x==='string'&&x.length),id);
  assert(ART[s.art]&&MUSIC[s.sound],id);
  if(s.item)items.add(s.item);
  if(s.end){assert(ENDINGS[s.end]);ends.add(s.end);return}
  if(Array.isArray(s.next)){choices++;for(let [t,k] of s.next){assert(t);visit(k)}}
  else {assert(s.next,id);visit(s.next)}
 }
 visit(root);visit('dawn');assert.equal(ends.size,5);assert.equal(items.size,3);
 if(root==='b1_1')assert(allKeys.every(id=>ids.has(id)));
 console.log(root,'可达场景',ids.size,'选择',choices,'结局',ends.size);
}
console.log('图鉴',names.length,'剧情插画',pics.size,'谜题',MYSTERIES.length,'动画',Object.keys(reels).length)

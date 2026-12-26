"use strict";
const $=s=>document.querySelector(s);
const ui=$('#game'), modal=$('#modal'), inside=$('#inside');
const icons={
  lamp:'M12 3v18M8 5h8M8 18h8M5 11.5C5 7 8 5 12 5s7 2.3 7 6.5S16 18 12 18s-7-2-7-6.5M10 5c-2 4-2 9 0 13M14 5c2 4 2 9 0 13M10 21v1m4-1v1',
  play:'M6 3.8 20 12 6 20.2Z',
  resume:'M8 3h8l4 4v14H4V3h4M8 3v7h8V3M8 21v-7h8v7',
  chapter:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5Q16 3 12 6v14M5 9h4M5 12.5h4M15 9h4M15 12.5h4',
  art:'M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 7M9 8.6a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0',
  volume:'M3 9h4l5-5v16l-5-5H3zM15.5 8a6 6 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  full:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
  shrink:'M8 3v5H3m13-5v5h5M3 16h5v5m8 0v-5h5',
  settings:'M10 2h4l.6 2.5 2.2.9L19 4.2l2.6 3.4-1.8 1.9.5 2.2 2 1.6-1.2 3.9-2.7-.1-1.6 1.6-.1 2.4-4.2.9-1.2-2.3-2.4-.3-2.1 1.2-3-2.9 1.2-2.1-.8-2.2L2 12.5l.3-4.2 2.6-.5 1.4-2-1-1.5L9 2.5 10 4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  feather:'M3 21 16 8M6 18l.3-6L15 3.3a4.1 4.1 0 0 1 5.7 5.8L17 13h-4l1 2-3 3z',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  next:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',back:'m10 5-7 7 7 7M3 12h11q6 0 6 6',
  home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  history:'M3 4v6h6M3 10a9.1 9.1 0 1 1 0 5M12 7v6l3 2',
  skip:'M3 5v14l9-7ZM12 5v14l9-7Z',pause:'M8 5v14M16 5v14',
  note:'M9 17V5l11-2v12M9 9l11-2M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
  mail:'M2 5h20v14H2ZM2 6l10 8L22 6M3 18l6-6M21 18l-6-6',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>';
function button(act,label,cls='',disabled=false,title=''){
  return '<button class="'+cls+'" data-click="'+act+'" '+(disabled?'disabled ':'')+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>';
}
const round=(n,act,title)=>button(act,icon(n),'circle',false,title);
function plaque(primary){
  const stroke=primary?'#ffd98e':'#cdb790',bg=primary?'url(#bronze)':'#061a2de8';
  return `<svg viewBox="0 0 360 66" preserveAspectRatio="none" aria-hidden="true">
    ${primary?'<defs><linearGradient id="bronze" x2="0.15" y2="1"><stop stop-color="#ffebb3"/><stop offset=".5" stop-color="#f8d994"/><stop offset="1" stop-color="#d6a45c"/></linearGradient></defs>':''}
    <path d="M2 33 19 13 22 3H338L341 13 358 33 341 53 338 63H22L19 53Z" fill="${bg}" stroke="${stroke}" stroke-width="1.15"/>
    <path d="M12 33 27 16Q34 16 34 8H326Q326 16 333 16L348 33 333 50Q326 50 326 58H34Q34 50 27 50Z" stroke="${primary?'#a47539':stroke}" opacity="${primary?.78:.32}" stroke-width=".85"/>
    <g fill="${primary?'#93612f':stroke}" stroke="none"><path d="M26 33l5-5 5 5-5 5zM324 33l5-5 5 5-5 5z"/><path opacity=".65" d="M39 33l22-1-4 2Zm282 0-22-1 4 2Z"/></g>
    </svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const storageKey='wangchuan.letters.save.1';
const blank=()=>({auto:null,slots:[null,null,null],art:['title'],items:[],ends:[],opt:{volume:48,speed:33,scale:100,muted:false}});
let db=blank(),ephemeral=false;
try{let read=JSON.parse(localStorage.getItem(storageKey));if(read?.opt&&read.slots?.length===3)db=read}catch{ephemeral=true}
// 只认实际跨部的旧进度。早期版本允许从书架直接跳到第三部。
function crossed(from,to){
  return [db.auto,...db.slots].some(save=>save?.path?.some((id,i,a)=>id===from&&a[i+1]===to));
}
db.cleared??=crossed('pass','meet')||crossed('wake','meet')||crossed('b1_200','b2_1');
db.secondCleared??=crossed('answer','fork')||crossed('answer','clay')||crossed('b2_191','junction');
const unlocked=i=>i===0||(db.cleared&&(i===1||(i===2&&db.secondCleared)));
const lockText=i=>'通关'+chName(i-1)+'后点亮';
// 旧版直达第三部的自动存档单独保留，补完第二部后可再读取。
if(!unlocked(2)&&SCENES[db.auto?.path?.at(-1)]?.chapter===2){
  db.heldThird??=db.auto;
  db.auto=null;
}
// 旧版按整章行号存档。先识别跨部记录，再把当前位置换成章内分支和行号。
for(const slot of [db.auto,db.heldThird,...db.slots])upgradeDialogueSave(slot);
db.solved??=[];db.seen??=[];db.reach??=[1,1,1,0];
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(db))}catch{ephemeral=true}}
const add=(list,key)=>{if(!list.includes(key))list.push(key)};
let path=[],at=0,ending=false,auto=false,hidden=false,waiting=false,typing=false,fullText='',typeTimer,autoTimer,noticeTimer,toastTimer;
let confirmAction=null,lastFocus=null,firstGesture=false,track='river',preview=null;
const current=()=>SCENES[path[path.length-1]],chName=i=>['第一部','第二部','第三部'][i];
const entry=()=>({path:[...path],at,ending,waiting,dialogues:true,date:Date.now()});
const allItems=()=>Object.keys(KEEPSAKES).every(k=>db.items.includes(k));
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').className='on';toastTimer=setTimeout(()=>$('#toast').className='',2350)}
function notice(t){clearTimeout(noticeTimer);$('#notice').innerHTML=icon('mail')+t;$('#notice').className='on';noticeTimer=setTimeout(()=>$('#notice').className='',2600)}
function save(){db.auto=entry();persist()}
function applyScale(){ui.style.setProperty('--size',db.opt.scale/100)}
applyScale();
for(let i=0;i<50;i++){
  const m=document.createElement('i');
  m.style.cssText='--x:'+Math.random()*100+'%;--y:'+Math.random()*115+'%;--s:'+(1+Math.random()*3.1)+'px;--t:-'+Math.random()*18+'s;--d:'+(9+Math.random()*10)+'s';
  $('#dust').append(m);
}

// 一次用户手势后解锁声音。切换背景音乐时，每个播放器从当前音量缓变。
const players={};
const audioSource=k=>window.ASSETS?.[k+'.mp3']||k+'.mp3';
const artSource=k=>window.ASSETS?.[k+'.webp']||k+'.webp';
function unloadSong(id){
  const a=players[id];if(!a)return;
  clearInterval(a.ramp);a.pause();a.removeAttribute('src');a.load();delete players[id];
}
function sound(k=track,instant=false){
  track=k;
  const desired=firstGesture&&!db.opt.muted&&!document.hidden&&db.opt.volume>0;
  $('#songName').textContent=MUSIC[k];
  ui.classList.toggle('musicOn',desired);
  // 快进时只保留当前曲和一条将淡出的音轨。
  const fading=Object.keys(players).filter(id=>id!==k).sort((a,b)=>players[b].volume-players[a].volume);
  for(const id of fading.slice(1))unloadSong(id);
  if(desired&&!players[k]){
    const a=new Audio(audioSource(k));
    a.loop=true;a.volume=0;players[k]=a;
  }
  for(const [id,a] of Object.entries(players)){
    const on=desired&&id===k;
    clearInterval(a.ramp);
    if(on&&a.paused){
      a.play().catch(e=>{if(e.name!=='AbortError'&&track===id){ui.classList.remove('musicOn');toast('轻点音乐按钮开启配乐')}});
    }
    const from=a.volume,to=on?db.opt.volume/100:0,start=performance.now();
    const fade=()=>{
      const ratio=instant?1:Math.min(1,(performance.now()-start)/720);
      a.volume=Math.max(0,Math.min(1,from+(to-from)*ratio));
      if(ratio===1){clearInterval(a.ramp);if(!on){if(id!==k)unloadSong(id);else a.pause()}}
    };
    if(!instant)a.ramp=setInterval(fade,26);
    fade();
  }
}
function unlock(){if(!firstGesture){firstGesture=true;sound()}}
document.addEventListener('visibilitychange',()=>{sound(track,document.hidden);if(document.hidden)stopAuto()});
function toolsBar(){
  const muted=db.opt.muted||db.opt.volume===0;
  $('#tools').innerHTML=(path.length?round('home','home','返回主菜单'):'')+round(muted?'mute':'volume','mute',muted?'开启音乐':'静音')+round('settings','settings','游戏设置')+(document.fullscreenEnabled?round(document.fullscreenElement?'shrink':'full','full','切换全屏'):'');
}
function quick(){
  $('#quick').innerHTML=[['previous','back','上句'],['history','history','回看'],['auto',auto?'pause':'play',auto?'暂停':'自动'],['skip','skip','快进'],['save','resume','存读档'],['hide','eye','隐藏']].map(([a,i,l])=>button(a,icon(i)+l,a==='auto'&&auto?'active':'',a==='previous'&&path.length===1&&!at&&!waiting)).join('');
}
let shown='title',requested='title',layer=0,stamp=0;
const frames=[...document.querySelectorAll('.bg')];
function artwork(id){
  if(requested===id)return;
  requested=id;
  const sceneId=++stamp;
  $('#dust').className=['grave','station','ferry','peach','reply','call'].includes(id)?'petals':'';
  $('#dust').hidden=['exam','factory','deal','ward','letter','noodles','rain','flash'].includes(id);
  if(id===shown){frames[1-layer].onload=null;return}
  let img=frames[1-layer];
  img.onerror=()=>{if(sceneId===stamp)requested=null};
  img.onload=()=>{
    if(sceneId!==stamp)return;
    frames[layer].classList.remove('show');img.classList.add('show');
    shown=id;layer=1-layer;
  };
  const focus=({hell:53,ferry:73,station:52,exam:62,supper:55,reply:52})[id]||50;
  img.style.setProperty('--focus',focus+'%');
  img.src=artSource(id);
}
function menu(){
  closeFilm(false);
  stopAuto();clearInterval(typeTimer);typing=false;waiting=false;ending=false;hidden=false;
  path=[];ui.className='home';$('#play').hidden=true;$('#home').hidden=false;$('#end').hidden=true;$('#notice').className='';
  $('#menu').innerHTML=[['new','play','开始游戏'],['resume','resume','继续游戏'],['chapters','chapter','章节选择'],['gallery','art','回忆图鉴']].map(([act,ic,label],i)=>button(act,plaque(!i)+icon(ic)+'<span>'+label+'</span>','menuItem'+(!i?' primary':''),i===1&&!db.auto,i===1&&!db.auto?'暂无自动存档':label)).join('');
  artwork('title');sound('river');toolsBar();
}
function loadSave(slot){
  if(!slot||!slot.path?.length||!slot.path.every(id=>SCENES[id]))return toast('这份存档无法读取');
  const part=SCENES[slot.path.at(-1)].chapter;
  if(!unlocked(part))return toast('请先通关'+chName(part-1)+'再读取这份存档');
  closeFilm(false);stopAuto();path=[...slot.path];at=Math.max(0,Math.min(current().lines.length-1,slot.at||0));ending=!!slot.ending&&!!current().end;hidden=false;
  ui.className='playing';$('#home').hidden=true;$('#play').hidden=false;$('#end').hidden=true;
  toolsBar();render(true);if(slot.waiting&&Array.isArray(current().next)){completeText();choices()}
}
function canVisit(id){
  const s=SCENES[id];
  return s&&unlocked(s.chapter)&&(!s.no||s.no<=Math.max(db.reach[bookOf(s)-1],1));
}
function start(id){
  if(!canVisit(id))return toast('请按章节顺序解锁');
  loadSave({path:[id],at:0,ending:false});
  if(['job','meet','clay','basin'].includes(id)||current().no===1)showFilm('in'+bookOf(current()));
  else if(current().no)showFilm('',undefined,current());
  if(ephemeral)toast('浏览器未开放本地存储，本次进度只保留到关闭页面')}
function stopAuto(){clearTimeout(autoTimer);if(auto){auto=false;quick()}}
function schedule(){
  clearTimeout(autoTimer);
  if(film||!auto||modal.open||ending||hidden||typing||waiting)return;
  autoTimer=setTimeout(next,Math.max(1750,fullText.length*86));
}
function completeText(){
  clearInterval(typeTimer);typing=false;
  $('#dialogue').textContent=fullText;$('#advance').style.visibility='visible';
  schedule();
}
function display(text){
  fullText=text;clearInterval(typeTimer);clearTimeout(autoTimer);
  const el=$('#dialogue');
  el.textContent='';$('#advance').style.visibility='hidden';
  if(!db.opt.speed||window.matchMedia('(prefers-reduced-motion: reduce)').matches){completeText();return}
  let i=0;typing=true;
  typeTimer=setInterval(()=>{if(film||modal.open||hidden)return;el.textContent=text.slice(0,++i);if(i>=text.length)completeText()},db.opt.speed);
}
function render(fresh=false){
  const s=current();
  waiting=false;$('#responses').hidden=true;$('#notice').className='';
  $('#play').hidden=ending;$('#end').hidden=!ending;
  ui.classList.remove('clean');hidden=false;
  const art=sceneArt(s,at);
  artwork(art);add(db.art,art);
  if(s.no)db.reach[s.book-1]=Math.max(db.reach[s.book-1],s.no);
  const no=cutAt(s,at);
  // 提前加载下一幅，不在开局读取整本的图片。
  if(no>=0&&no+1<s.cuts.length&&(fresh||at===(s.cuts[no-1]?.[0]||0))){
    const image=new Image();image.fetchPriority='low';image.src=artSource(s.cuts[no+1][1]);
  }
  $('#frameNo').textContent=s.cuts?(s.no?(wholeBook?'全文':'节选')+'　':'')+((s.frames?.[no]??no)+1)+' / '+(s.frameCount||s.cuts.length):'';
  revealClue(s,art);
  if(fresh){
    if(track!==s.sound||!ui.classList.contains('musicOn'))sound(s.sound);
    add(db.art,s.art);
    if(s.item){add(db.items,s.item);notice('获得信物　'+KEEPSAKES[s.item][0])}
    $('#chNo').textContent=bookTag(bookOf(s));$('#where').textContent=(s.no?'第 '+s.no+' 章　':s.alt?'改编 · ':'')+s.title;
    const nexts=Array.isArray(s.next)?s.next.map(n=>n[1]):[s.next];
    if(!s.cuts)nexts.filter(Boolean).forEach(id=>{const img=new Image();img.src=artSource(SCENES[id].art)});
  }
  if(ending){endCard(s.end);save();return}
  const [speaker,text]=sceneLine(s,at,path);
  $('#who').textContent=speaker;display(text);quick();save();
}
function next(){
  if(film||!path.length||ending||modal.open)return;
  if(hidden){hide();return}
  if(typing){completeText();return}
  if(waiting)return;
  const s=current();
  if(at<s.lines.length-1){at++;render();return}
  if(Array.isArray(s.next)){choices();return}
  if(s.end){stopAuto();ending=true;render();showFilm(s.end);return}
  go(s.next);
}
function go(id){
  const prev=current(),s=SCENES[id];
  const leaving=prev.chapter===0&&s.chapter===1;
  const finishedSecond=prev.chapter===1&&s.chapter===2;
  if(leaving)db.cleared=true;
  if(finishedSecond)db.secondCleared=true;
  if(!unlocked(s.chapter))return toast('请先通关'+chName(s.chapter-1));
  path.push(id);at=0;render(true);
  if(leaving){
    stopAuto();showFilm('out1',()=>showFilm('in2',()=>toast('第一部通关，第二部已点亮')));
  }else if(finishedSecond){stopAuto();showFilm('out2',()=>toast('第二部通关，第三部已点亮'))}
  else if(['fork','junction'].includes(prev.id))showFilm('in'+bookOf(s));
  else if(s.no&&!s.continuation)showFilm('',undefined,s);
  else if(db.opt.films!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('#sceneLabel').animate([{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],{duration:620});
  }
}
function layoutChoices(){
  if(waiting)ui.style.setProperty('--clear',Math.ceil(ui.clientHeight-$('#textBox').offsetTop)+'px');
}
new ResizeObserver(layoutChoices).observe($('#textBox'));
function choices(){
  waiting=true;stopAuto();const s=current();
  const el=$('#responses');
  el.innerHTML=s.next.map(([label,id,badge],i)=>button('pick:'+i,'<b>'+(i+1)+'</b><span>'+label+'</span>'+(badge?'<small>'+badge+'</small>':''),'choice')).join('');
  el.hidden=false;el.scrollTop=0;$('#advance').style.visibility='hidden';layoutChoices();quick();save();
}
function skip(){
  stopAuto();if(waiting||ending)return;
  completeText();
  // 保留沿途的场景和信物，始终停在下一个选择、换部或结尾。
  for(const [,a] of current().cuts||[])add(db.art,a);
  if(current().no||current().sceneOf){
    let s=current();
    // 同章内的共用对白不构成新的章节。快进只在选项、下一章或结尾停下。
    for(;;){
      for(const [,a] of s.cuts||[]){add(db.art,a);revealClue(s,a)}
      if(typeof s.next!=='string'||!SCENES[s.next].continuation)break;
      s=SCENES[s.next];path.push(s.id);
    }
    at=s.lines.length-1;render(true);completeText();
    if(Array.isArray(s.next))choices();
    else if(s.next)go(s.next);
    return;
  }
  const oldChapter=current().chapter;
  while(typeof current().next==='string'){
    const id=current().next,s=SCENES[id];
    if(s.chapter!==oldChapter){go(id);return}
    path.push(id);add(db.art,s.art);for(const [,a] of s.cuts||[])add(db.art,a);revealClue(s,s.art);if(s.item)add(db.items,s.item);
  }
  at=current().lines.length-1;render(true);completeText();
  if(Array.isArray(current().next))choices();
}
function previous(){
  stopAuto();
  if(waiting){waiting=false;$('#responses').hidden=true;$('#advance').style.visibility='visible';quick();return}
  if(at){at--;render();return}
  if(path.length>1){
    path.pop();at=current().lines.length-1;render(true);
    if(Array.isArray(current().next)){completeText();choices()}
  }
}
function hide(){
  hidden=!hidden;ui.classList.toggle('clean',hidden);stopAuto();
  if(!hidden)layoutChoices();
}
function rewind(){
  for(let n=path.length-2;n>=0;n--){
    let s=SCENES[path[n]];
    if(Array.isArray(s.next)){loadSave({path:path.slice(0,n+1),at:s.lines.length-1});completeText();choices();return}
  }start(path[0]);
}
function endCard(k){
  add(db.ends,k);const [title,type]=ENDINGS[k];
  const words={hire:'「请问，你们厂还招修电脑的吗？」',home:'「吃饱了。没有吹牛。」',blue:'「让我慢慢补。」',coast:'窗外，那台机器转得匀匀的。',dawn:'「喜欢今天早上。」'};
  $('#end').innerHTML='<article><small>'+type+'　✦　'+db.ends.length+' / 5</small><h2>'+title+'</h2><p>'+words[k]+'</p><div class="actions">'+(k==='home'&&allItems()?button('epilogue','阅读隐藏后日谈','action em'):'')+(path.some(id=>Array.isArray(SCENES[id].next))?button('rewind','重选分歧','action'):'')+(unlocked(2)?button(path.some(x=>x.startsWith('b')&&SCENES[x].no)?'jump:junction':'jump:fork','重选第三部路线','action'):'')+button('ends','结局图鉴','action')+button('about','阅读原著','action')+button('home','返回主菜单','action')+'</div>'+(k==='home'&&!allItems()?'<p class="note">信物已集齐 '+db.items.length+' / 3　·　可在回忆图鉴查看线索</p>':'')+'</article>';
}

function popup(mode,title,body,closeText='关闭'){
  stopAuto();
  if(!modal.open)lastFocus=document.activeElement;
  modal.dataset.mode=mode;
  inside.innerHTML='<div class="dialogTitle"><h2 id="head">'+title+'</h2><div class="rule"></div>'+round('close','close',closeText)+'</div><div class="scroll">'+body+'</div>';
  if(!modal.open)modal.showModal();
  inside.querySelector('.circle')?.focus({preventScroll:true});
}
function closeBox(){
  if(modal.dataset.mode==='cg'){archive('gallery');return}
  if(modal.dataset.mode==='music'&&preview){sound(path.length?current().sound:'river');preview=null}
  modal.close();lastFocus?.focus?.({preventScroll:true});
}
function confirmBox(title,content,act){
  confirmAction=act;
  popup('confirm',title,'<div class="confirm"><p>'+content+'</p><div class="actions">'+button('close','取消','action')+button('yes','确定','action em')+'</div></div>');
}
function restart(id){
  if(!canVisit(id))return toast('请按章节顺序解锁');
  if(db.auto&&!db.auto.ending)confirmBox('开始新的旅程','将替换当前自动存档。手动存档、信物和回忆图鉴会保留。',()=>start(id));
  else{if(modal.open)closeBox();start(id)}
}
const reading=i=>BOOK_URLS[i]?'<a class="read" href="'+BOOK_URLS[i]+'" rel="noopener noreferrer" target="_blank">番茄小说 · 阅读原著 ↗</a>':'<span class="unpublished">原著尚未发布</span>';
function bookCards(mode){
 return '<div class="shelf">'+BOOKS.map(([title,img,desc,id],i)=>{
   const locked=!unlocked(i);
   const play=mode==='short'?id:firstScene(i+1);
   const actions=mode==='about'?'':button('jump:'+play,locked?icon('lock')+' '+lockText(i):(i===2?'选择剧情':'从头开始')+' ›','action'+(locked?'':' em'),locked)+(mode==='full'&&!locked?button('list:'+(i+1),'目录','action'):'');
   return '<article class="novel"><img class="cover" src="'+cover(i+1)+'" alt="《'+title+'》封面"><div><small>'+chName(i)+'　·　'+['200','191','142 + 136'][i]+' 章</small><h3>'+title+'</h3><p>'+(mode==='about'?BOOK_INTROS[i]:desc)+'</p><div class="actions">'+actions+'</div>'+reading(i)+'</div></article>'
 }).join('')+'</div>';
}
function about(){
 popup('about','游戏介绍与原著','<p class="intro">《忘川来信》改编自是大可啊的系列小说。第一部结尾，王大可发出一条短信。第二部，宋梦琴在车站等到了他。第三部，从一个没有挂断的电话开始。</p>'+bookCards('about')+'<p class="sub">「甲方线」改编自《'+SISTER+'》。游戏保留两条原著结局，另有改编分歧和一篇隐藏后日谈。</p>');
}
function chapters(mode){
 mode=mode||(path.length&&!current().no&&!current().sceneOf&&current().id!=='junction'?'short':'full');
 const tabs='<div class="tabs">'+button('chapters:full','全章故事',mode==='full'?'active':'')+button('chapters:short','互动精选',mode==='short'?'active':'')+'</div>';
 popup('chapters','章节选择',tabs+'<p class="intro">'+(mode==='short'?'用较短的篇幅体验三部曲的关键抉择、支线和结局。':(wholeBook?'本地全文版':'逐章节选版')+'　·　共 669 章，第三部有两条路线。')+'</p>'+bookCards(mode)+'<p class="sub">'+(unlocked(2)?'三部均已点亮。':unlocked(1)?'第二部已点亮，通关后可选择第三部的两条路线。':'依次通关第一部、第二部，点亮下一部。两个模式共享通关进度。')+'　'+button('about','关于原著 ›','read')+'</p>');
}
function list(v){
 const book=+v;
 if(!unlocked(Math.min(book-1,2)))return;
 let nav=button('chapters:full','‹ 返回书架','read');
 if(book>=3)nav+='<div class="tabs">'+[3,4].map(i=>button('list:'+i,i===3?'挂科线':'甲方线',i===book?'active':'')).join('')+'</div>'+button('jump:junction','回到电话，选择路线 ›','read');
 let reach=db.reach[book-1];
 let body=CHRONICLE[book-1].map(([t,pics],j)=>{
   const n=j+1,id=serial(book,n),g=volume(book,n),clue=MYSTERIES.some(q=>q.book===book&&q.n===n);
   return (g.start===n?'<h3>'+g.name+'</h3>':'')+button('jump:'+id,'<span>第 '+n+' 章　'+t+'</span><small>'+(dialogueChapters.has(id)?'选择 · ':'')+(clue?'✧ ':'')+pics.length+' 幅 '+(n>reach?icon('lock'):'›')+'</small>','toc',n>reach);
 }).join('');
 popup('contents',bookTag(book)+' · 目录',nav+'<p class="sub">已到达的章节可重读。「选择」标记剧情分歧，✧ 标记可选谜题。</p>'+body);
 if(reach>6)inside.querySelector('[data-click="jump:'+serial(book,reach)+'"]')?.scrollIntoView({block:'center'});
}
function archive(mode){
  let body='<div class="tabs">'+[['gallery','场景'],['clues','线索'],['items','信物'],['ends','结局'],['music','音乐']].map(([key,name])=>button(key,name,mode===key?'active':'')).join('')+'</div>';
  if(mode==='clues'){body+=caseList()}else if(mode==='gallery'){
    body+='<div class="grid gallery">'+Object.entries(ART).sort(([a],[b])=>Number(db.art.includes(b))-Number(db.art.includes(a))).map(([key,title])=>{
      const open=db.art.includes(key);
      return button('cg:'+key,'<img loading="lazy" src="'+artSource(open?key:'title')+'" alt=""><div>'+(open?title:icon('lock')+' 尚未到达')+'</div>','tile'+(open?'':' locked'),!open);
    }).join('')+'</div><p class="sub">已解锁 '+db.art.length+' / '+Object.keys(ART).length+'　·　点击画面欣赏原图</p>';
  }else if(mode==='items'){
    body+='<div class="grid">'+Object.entries(KEEPSAKES).map(([k,[title,img,hint,note]],i)=>{
      let has=db.items.includes(k);
      return '<div class="tile"><img src="'+artSource(img)+'" alt=""><div><small>'+chName(i)+(has?'　已获得':'　待寻找')+'</small><h3>'+title+'</h3><p>'+(has?note:hint)+'</p></div></div>';
    }).join('')+'</div><p class="sub">信物可跨周目收集。集齐三件，完成原著结局后，可阅读改编后日谈。</p>';
  }else{
    body+='<div class="items">'+Object.entries(ENDINGS).map(([key,[title,kind,hint,img]])=>{
      const open=unlocked(2)&&db.ends.includes(key),ready=unlocked(2)&&key==='dawn'&&allItems()&&db.ends.includes('home');
      return button('replay:'+key,'<img src="'+artSource(open||ready?img:'letter')+'" alt=""><div><small>'+kind+'</small><h3>'+(open||ready?title:'未解锁')+'</h3><p>'+(open?'点击重读结尾':ready?'点击阅读改编后日谈':hint)+'</p></div>','tile',!open&&!ready);
    }).join('')+'</div>';
  }
  popup(mode,'回忆图鉴',body);
}
function picture(key){
  const scroll=$('.scroll').scrollTop;
  modal.dataset.mode='cg';inside.innerHTML='<h2 id="head" hidden>'+ART[key]+'</h2><img src="'+artSource(key)+'" alt="'+ART[key]+'">'+round('close','close','返回图鉴');
  inside.querySelector('.circle').focus();
  inside.dataset.scroll=scroll;
}
function music(group,keepScroll=false){
  const section=group===undefined?album[track][1]:Number(group);
  const list=Object.entries(album).filter(([,row])=>row[1]===section);
  const scroll=keepScroll?inside.querySelector('.scroll')?.scrollTop||0:0;
  const tabs=albumGroups.map((name,i)=>button('music:'+i,name,i===section?'active':'')).join('');
  const rows=list.map(([key,[n,book,range,name]])=>{
    const active=key===track&&!db.opt.muted&&db.opt.volume>0;
    return button('listen:'+key,'<small class="songNumber">'+String(n).padStart(2,'0')+'</small><span class="songInfo">'+name+'<small>'+range+'</small></span><span>'+icon(active?'note':'play')+(active?'播放中':'试听')+'</span>','track'+(active?' current':''));
  }).join('');
  popup('music','音乐鉴赏','<div class="albumNav"><div class="tabs">'+tabs+'</div><small>共 '+Object.keys(album).length+' 首　·　本辑 '+list.length+' 首　·　关闭后恢复剧情配乐</small></div>'+rows);
  if(keepScroll)inside.querySelector('.scroll').scrollTop=scroll;
  else if(group===undefined)inside.querySelector('.current')?.scrollIntoView({block:'center'});
}
function settings(){
  function range(key,name,min,max,step){
    const v=db.opt[key];
    return '<div class="setting"><label for="'+key+'">'+name+'</label><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><output id="'+key+'Val">'+format(key,v)+'</output></div>';
  }
  popup('settings','游戏设置',range('volume','音乐音量',0,100,1)+range('speed','逐字间隔',0,90,1)+range('scale','正文大小',85,125,5)+
  '<div class="setting"><span>章节及片头片尾动画</span>'+button('films',db.opt.films===false?'已关闭':'已开启','action')+'</div><div class="setting"><span>本机存档</span>'+button('save','存档与读档','action')+'</div><div class="setting"><span>游戏介绍</span>'+button('about','查看原著','action')+'</div><div class="setting"><span>背景音乐</span>'+button('music','音乐鉴赏','action')+'</div><p class="sub">轻点画面或按空格推进，按 1 至 3 做选择。← 回退，H 隐藏界面，Esc 返回。全章模式快进至下一章或选择处。遇到 ✧ 可点开解谜，跳过不影响结局。</p><p class="sub">《忘川来信》　原著 · 是大可啊<br>根据《我为地府开发AI大模型》系列三部小说节选改编。部分对话与分歧为游戏新增。</p>');
}
function format(k,v){return k==='speed'?(v===0?'瞬显':v+' ms'):v+'%'}
inside.addEventListener('input',e=>{
  const el=e.target,k=el.id;if(!['volume','speed','scale'].includes(k))return;
  const v=Number(el.value);db.opt[k]=v;$('#'+k+'Val').textContent=format(k,v);
  if(k==='volume'){db.opt.muted=!v;sound(track,true);toolsBar()}
  if(k==='scale')applyScale();
  if(k==='speed'&&typing)completeText();
  persist();
});
function slots(message=''){
  const entries=[db.auto,...db.slots];
  if(db.heldThird)entries.push(db.heldThird);
  popup('save','存档与读档',entries.map((slot,i)=>{
    const s=slot?SCENES[slot.path.at(-1)]:null;
    const locked=s&&!unlocked(s.chapter);
    const label=i===4?'旧版第三部自动存档':i?'手动存档 '+i:'自动存档';
    return '<div class="slot"><div><strong>'+label+'</strong><small>'+(s?chName(s.chapter)+' · '+s.title+'　'+new Date(slot.date).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'暂无记录')+'</small></div><div class="actions">'+(i&&i<=3?button('write:'+i,'保存','action',!path.length):'')+button('read:'+i,locked?'需通关'+chName(s.chapter-1):'读取','action',!s||locked)+'</div></div>';
  }).join('')+'<p class="sub">'+(message||(ephemeral?'浏览器未开放本地存储，进度只保留到关闭页面。':'进度保存在当前设备的浏览器中。每句自动保存，可另存三份进度。'))+'</p>');
}
function historyBox(){
  const offset=Math.max(0,path.length-10);
  const html=path.slice(offset).map((id,i)=>{
    const n=i+offset;
    let s=SCENES[id],route=path.slice(0,n+1);
    const selected=Array.isArray(s.next)?s.next.find(x=>x[1]===path[n+1])?.[0]:null;
    return s.lines.slice(0,n===path.length-1?at+1:undefined).map((line,j)=>{
      let [speaker,t]=sceneLine(s,j,route);
      return button('log:'+n+','+j,(j===0?'<small>'+chName(s.chapter)+' · '+s.title+'</small>':'')+'<b>'+escapeText(speaker)+'</b>'+escapeText(t)+(selected&&j===s.lines.length-1?'<em>选择　'+selected+'</em>':''),'logrow');
    }).join('');
  }).join('');
  popup('history','剧情回看','<div class="eyebrow">最近十个场景。点一句回到当时，或从目录重读已到达的章节。</div>'+html);
  $('.scroll').scrollTop=$('.scroll').scrollHeight;
}
function toggleSound(){
  const silent=db.opt.muted||!db.opt.volume;
  db.opt.muted=!silent;if(silent&&!db.opt.volume)db.opt.volume=48;
  persist();toolsBar();sound(track,true);
}
const controls={
  list,films:()=>{db.opt.films=db.opt.films===false;persist();settings()},filmPause:pauseFilm,filmSkip:()=>closeFilm(),
  clues:()=>archive('clues'),mystery:openMystery,spot:hitSpot,hint:hintMystery,decode:decodeMystery,
  new:()=>restart('b1_1'),resume:()=>loadSave(db.auto),home:menu,settings,about,mute:toggleSound,
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('此浏览器未开放全屏模式')}},
  next,previous,skip,hide,rewind,chapters,history:historyBox,save:()=>slots(),gallery:()=>archive('gallery'),items:()=>archive('items'),ends:()=>archive('ends'),music,
  auto:()=>{if(waiting)return toast('请先做出选择');auto=!auto;quick();schedule()},
  close:()=>{const cg=modal.dataset.mode==='cg';closeBox();if(cg)$('.scroll').scrollTop=+inside.dataset.scroll||0},
  yes:()=>{closeBox();confirmAction?.();confirmAction=null},
  jump:restart,cg:picture,
  listen:k=>{db.opt.muted=false;if(!db.opt.volume)db.opt.volume=48;preview=k;sound(k);persist();toolsBar();music(album[k][1],true)},
  pick:i=>{if(!waiting)return;const choice=current().next[i];if(choice)go(choice[1])},
  write:i=>{
    const put=()=>{db.slots[i-1]=entry();persist();slots('已保存至手动存档 '+i)};
    if(db.slots[i-1])confirmBox('覆盖存档','是否覆盖手动存档 '+i+'？',put);else put();
  },
  read:i=>{
    const target=Number(i)===4?db.heldThird:Number(i)?db.slots[i-1]:db.auto;
    const read=()=>{if(modal.open)closeBox();loadSave(target)};
    if(path.length&&Number(i))confirmBox('读取进度','将从这份记录继续，并替换自动存档。',read);else read();
  },
  log:v=>{const [n,j]=v.split(',').map(Number);closeBox();loadSave({path:path.slice(0,n+1),at:j});completeText()},
  epilogue:()=>{if(allItems()&&db.ends.includes('home'))start('dawn')},
  replay:k=>restart(({hire:'hireMe',home:'table',coast:'other',blue:'old',dawn:'dawn'})[k])
};
document.addEventListener('fullscreenchange',toolsBar);
modal.addEventListener('cancel',e=>{e.preventDefault();controls.close()});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-click]');
  if(el?.dataset.click==='mute')firstGesture=true;else unlock();
  if(e.target===modal){controls.close();return}
  if(el&&!el.disabled){const [id,arg]=el.dataset.click.split(':');controls[id]?.(arg)}
  else if(e.target.id==='tap')next();
});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||modal.open)return;
  if(film){if(e.key==='Escape'){e.preventDefault();closeFilm()}return}
  if(['Enter',' '].includes(e.key)&&e.target.matches('button:focus-visible'))return;
  unlock();
  if(e.key==='Escape'){if(hidden)hide();else if(path.length)menu();return}
  if(!path.length||ending){if(e.key==='Enter'&&!path.length)controls.new();return}
  if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();next()}
  if(e.key==='ArrowLeft'){e.preventDefault();previous()}
  if(e.key==='h'||e.key==='H')hide();
  if(!hidden&&waiting&&/^[1-3]$/.test(e.key))controls.pick(Number(e.key)-1);
});
menu();

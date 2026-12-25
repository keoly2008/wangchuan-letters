"use strict";
// Each shot has its own artwork, animated foreground, caption and timing.
const reels={
 in1:[['jobs','八月底 · 上海','二百一十七份简历。','dust'],['rain','三年以后 · 22:56','「再给我一天。」','rain'],['hell','第一部','我为地府开发AI大模型','seal']],
 out1:[['fog','20:15 · 四十里山路','雾里有人唱起歌来。','fog'],['station','县城火车站 · 空位','「我媳妇给我留座了！也是靠窗的！」','train'],['fog','20:21 · 发送中','梦琴，我是王大可。','sms'],['station','收件人　宋梦琴','我在去找你的路上。','rail']],
 in2:[['p2_0','20:31 · 候车室','他冲进来的时候，我先看了一眼表。','rain'],['checkin','原定 20:40 发车','列车晚点四分钟。','train'],['station','第二部','死了三年的男朋友，赶火车回来了','seal']],
 out2:[['call','十月底 · 礼拜四','几千万人里，屏幕跳出了他的名字。','lamp'],['ferry','20:00 · 通话中','「王，大，可。」','river'],['call','河滩那一头','「哎。」','wave'],['noodles','通话还没有结束','桌子上，那碗面，还冒着热气。','steam']],
 in3:[['ferry','礼拜二 · 20:00','忘川，在呢号。','river'],['two','派单人　孟婆','「王大可，麻烦你来接一下王大可。」','fog'],['exam','第三部 · 挂科线','死过两回的我，大三挂科了','seal']],
 in4:[['call','上个礼拜四 · 河滩','「你吃几瓣蒜？」','wave'],['arbitration','地府 · 劳动仲裁庭','他带了八个律师，我带了一头猪。','dust'],['bus','第三部 · 甲方线','我从地府下班，阎王成了甲方','seal']],
 home:[['supper','七月十七日 · 台风前夜','「吃饱了。没有吹牛。」','steam'],['supper','路灯底下','那两只耳朵，一点都没有红。','lamp'],['factory','明早六点 · 他还不知道','「大可，车间的生产网断了。」','rain'],['p3_62','风从海上来','一条干毛巾，一杯她自己煮的姜茶。','fog']],
 hire:[['letter','离职凭证','右下角慢慢显出一只猪。','dust'],['hospital','三十二岁 · 冬','「你先给我下去当三年牛马。」','lamp'],['repair','第二天一早','「王师傅，您找谁？」','wave'],['repair','电话那头，笔尖停了一下','「请问，你们厂还招修电脑的吗？」','rail']],
 blue:[['letter','绿本 · 最后一页','墨迹退回了笔尖。','dust'],['ferry','下一班 · 礼拜二','「我还欠一半。让我慢慢补。」','river']],
 coast:[['factory','新的工单','远处的机器，转得匀匀的。','dust'],['icehouse','明天','还有谁等着开工？','fog']],
 dawn:[['letter','八月三十一日 · 06:58','还空着最后一行。','lamp'],['reply','靠窗的位置','「喜欢今天早上。」','petal']]
};
let film=null;
const filmEl=document.querySelector('#cinema');
const filmCanvas=document.querySelector('#motion');
const ink=filmCanvas.getContext('2d');
const hues=['#80fbe4','#ffda88','#ffb4ae'];
function drawMotion(kind,time){
 const c=ink,W=filmCanvas.width,H=filmCanvas.height,t=time/1000;
 c.clearRect(0,0,W,H);
 function path(points,color,width=1,fill=false){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.fillStyle=color;c.closePath();c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function shine(x,y,r,rgb){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+',.74)');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const cy=H*.63;
 c.save();
 if(kind==='train'||kind==='rail'){
  let h=H*.143,w=h*2.9,front=t*W*.67;
  c.translate(0,cy-h);c.globalAlpha=.88;
  for(let j=0;j<12;j++){
   let x=front-w*(j+1);
   c.fillStyle='#082835';c.fillRect(x,0,w-3,h);c.fillStyle='#d1ab69';c.fillRect(x,h*.72,w-3,2);
   for(let l=0;l<7;l++){c.fillStyle=(l+j)%3?'#ffdb8e':'#a8d6d8';c.fillRect(x+(l+.27)*w/7,h*.23,w/9,h*.33)}
   for(let k of [.14,.82]){c.fillStyle='#02111c';c.beginPath();c.arc(x+w*k,h,h*.11,0,7);c.fill()}
  }
  shine(front,h*.5,h*1.2,'248,202,108');
  path([[0,h*1.1],[W,h*1.1]],'#e0b678',2)
 }
 if(kind==='river'||kind==='fog'){
  const x=W*(.12+.18*t),y=cy+5*Math.sin(t*3),u=Math.min(W,H)*.18;
  c.translate(x,y);
  for(let i=0;i<22;i++){const r=u*(.1+i*.1),p=i*.72+t*3;c.strokeStyle='rgba(93,230,214,'+(.62-i*.026)+')';c.beginPath();c.ellipse(0,i*1.6,r,r*.104,0,p,p+2.1);c.stroke()}
  path([[-u,0],[-.57*u,.16*u],[u*.58,.16*u],[u,-.06*u],[u*.5,.04*u],[-u*.55,.04*u]],'#042034',1,true);
  path([[0,.04*u],[0,-.49*u]],'#dda45c',3);shine(0,-.36*u,u*.3,'255,163,49');
  c.fillStyle='#ffd47d';c.fillRect(-u*.046,-u*.44,u*.092,u*.15);
 }
 if(kind==='steam'||kind==='fog'){
  for(let j=0;j<5;j++){
   let points=[];for(let q=0;q<90;q++)points.push([W*(.48+j*.017)+Math.sin(t*2+q*.076+j*.65)*q*.4,cy-q*H*.004+12*Math.cos(t+j)]);
   path(points,'#ffeccd24',Math.max(2,W*.003))
  }
 }
 if(kind==='sms'||kind==='wave'){
  for(let i=-30;i<=30;i++){
   const x=W*(.5+i*.009),a=(3+Math.abs(Math.cos(i*.74+t*4))*H*.047)*(1-Math.abs(i)/32)*(.7+.3*Math.cos(i/4-t*5));
   path([[x,cy-a],[x,cy+a]],i*.025<t-.75?'#face83':'#69c7c9',Math.max(2,W*.0025))
  }
 }
 c.restore();
 for(let i=0;i<(kind==='rain'?185:46);i++){
  let f=(i*.61803)%1,v=((i*47)%77)/77,y=((i*.213+(kind==='rain'?1.32:kind==='petal'?.23:-.09)*t*(.6+v))%1+1)%1*H;
  let x=(f*W+t*20*v+Math.sin(t*1.6+i)*19)%W;
  if(kind==='rain'){path([[x,y],[x-6,y+14+v*24]],'#a0ddf353',1.5);continue}
  if(kind==='lamp'&&i%4===0){shine(x,y,30,'255,156,32');c.fillStyle='#ffbc68';c.fillRect(x-3,y-6,6,10)}
  c.save();c.translate(x,y);c.rotate(i+t);c.globalAlpha=.22+v*.62;c.fillStyle=hues[kind==='petal'?2:i%2];c.beginPath();c.ellipse(0,0,kind==='petal'?8:1+v*2,kind==='petal'?3:1+v*2,0,0,7);c.fill();c.restore();
 }
}
function closeFilm(run=true){
 if(!film)return;
 const f=film;film=null;cancelAnimationFrame(f.raf);filmEl.hidden=true;ui.classList.remove('showFilm');
 for(const id of ['#play','#home','#end','#tools'])$(id).inert=false;
 if(run){f.done();if(!film)schedule()}
}
function showFilm(key,done=()=>{},chapterScene=null){
 closeFilm(false);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reel=chapterScene?[[chapterScene.art,bookTag(bookOf(chapterScene))+'　·　第 '+chapterScene.no+' 章',chapterScene.title,['rain','petal','dust','lamp'][chapterScene.no%4]]]:reels[key];
 if(!reel||db.opt.films===false||reduced){done();return}
 clearTimeout(autoTimer);
 let f=film={key,done,idx:-1,elapsed:0,raf:0,time:performance.now(),paused:false};
 filmEl.hidden=false;ui.classList.add('showFilm');
 for(const id of ['#play','#home','#end','#tools'])$(id).inert=true;
 const duration=chapterScene?1850:3450;
 const sync=()=>{
   const W=filmEl.clientWidth,H=filmEl.clientHeight,d=Math.min(2,devicePixelRatio||1);
   if(filmCanvas.width!==Math.round(W*d)||filmCanvas.height!==Math.round(H*d)){filmCanvas.width=Math.round(W*d);filmCanvas.height=Math.round(H*d)}
 };
 const tick=now=>{
  if(film!==f)return;
  if(!document.hidden&&!f.paused)f.elapsed+=Math.max(0,Math.min(now-f.time,120));
  f.time=now;
  const i=Math.floor(f.elapsed/duration);
  if(i>=reel.length){closeFilm();return}
  const [image,tag,line,motion]=reel[i];
  if(f.idx!==i){
   f.idx=i;
   $('#shot').src=artSource(image);$('#filmTag').textContent=tag;$('#filmLine').textContent=line;
   $('#filmIndex').textContent=chapterScene?'章 幕':(key.startsWith('in')?'序 幕':'尾 声')+'　'+(i+1)+' / '+reel.length;
   const c=$('#filmCover');c.hidden=motion!=='seal'||key==='in4';
   if(!c.hidden)c.src=cover(Number(key.at(-1)));
   filmEl.className=(!c.hidden?'bookShot ':'')+(chapterScene?'chapterShot':'');
   $('#filmCaption').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:370,easing:'ease-out'});
   $('#shot').animate([{opacity:.12},{opacity:1}],{duration:450});
   if(i+1<reel.length){let im=new Image;im.src=artSource(reel[i+1][0])}
  }
  sync();drawMotion(motion,f.elapsed%duration);
  $('#filmProgress').style.transform='scaleX('+f.elapsed/(duration*reel.length)+')';
  f.raf=requestAnimationFrame(tick)
 };
 $('#filmPause').textContent='暂停';$('#filmSkip').focus({preventScroll:true});tick(f.time)
}
function pauseFilm(){if(film){film.paused=!film.paused;$('#filmPause').textContent=film.paused?'继续':'暂停'}}

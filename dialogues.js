'use strict';
// 两种模式共用同一句选项。全章模式在对应的对白处停下，选完接回本章。
// 区间为左闭右开。全文和节选分行不同，用 pos(节选, 全文) 指定各自的断点。
const dialogueChapters=new Set(),oldPositions=new Map();
function optionsFrom(source,...targets){
 const menu=SCENES[source].next;
 if(menu.length!==targets.length||new Set(targets).size!==targets.length)throw Error(source);
 return menu.map(([text,_,...badges],i)=>[text,targets[i],...badges]);
}
function weave(id,assemble){
 const base=SCENES[id],parts=[],mapped=[],pos=(excerpt,full)=>wholeBook?full:excerpt;
 const take=(a,b=base.lines.length)=>Array.from({length:b-a},(_,j)=>a+j);
 const key=name=>name?id+'_'+name:id;
 const menu=(name,...names)=>optionsFrom(name,...names.map(key));
 // 原文沿用本章的分镜，插入的对白承接相邻画面。章内回合不重播过场。
 function part(name,script,next,frame=0){
  const lines=[],cuts=[],frames=[];
  let f=frame;
  for(const token of script.flat()){
   let text=token;
   if(typeof token==='number'){
    f=cutAt(base,token);text=base.lines[token];
    if(f<0||!text)throw Error(id+' '+token);
    mapped[token]=[key(name),lines.length];
   }
   lines.push(text);
   if(f===frames.at(-1))cuts.at(-1)[0]++;
   else {frames.push(f);cuts.push([lines.length,base.cuts[f][1]])}
  }
  const s={...base,id:key(name),lines,cuts,frames,art:cuts[0][1],frameCount:base.cuts.length,
   continuation:!!name,origin:name||undefined,next};
  if(Array.isArray(next))dialogueChapters.add(id);
  parts.push(s);
 }
 assemble({part,pos,take,key,menu,base});
 for(const s of parts)SCENES[s.id]=s;
 oldPositions.set(id,mapped);
}
// 即使读到另一条线，也保留原本在章末获得的信物和可回看的选项。
function chapterEnd(id,source,...targets){
 const s=SCENES[id];
 const dest=targets.map(name=>{
  if(!name)return serial(s.book,s.no+1);
  const k=id+'_'+name;
  const scene=SCENES[name];
  SCENES[k]={...scene,id:k,no:0,book:s.book,chapter:s.chapter,sceneOf:s.no,origin:name,
   alt:true,title:'余话 · '+scene.title,next:serial(s.book,s.no+1)};
  return k;
 });
 s.next=Array.isArray(source)?source.map((label,i)=>[label,dest[i]]):optionsFrom(source,...dest);
 dialogueChapters.add(id);
}

// 第一部。问工牌时尚未谈待遇，翻短信时座机还没有响。
weave('b1_1',({part,pos,take,key,menu})=>{
 const ask=pos(2,7),past=pos(8,24),sms=pos(24,65),phone=pos(24,70);
 part('',[take(0,ask),...(wholeBook?[]:SCENES.job.lines.slice(2))],menu('job','wage','photo'));
 part('wage',wholeBook?take(ask,past):[...SCENES.wage.lines.slice(0,4),take(2,5),...SCENES.wage.lines.slice(7,10),take(5,8),...SCENES.wage.lines.slice(-2)],key('steps'),1);
 part('photo',['王大可：谁替我拍的工牌照？',...SCENES.photo.lines],key('steps'),1);
 part('steps',[...(wholeBook?[]:SCENES.steps.lines.slice(0,4)),...(wholeBook?take(past,sms):[take(past,12),'二百一十七份简历。一百九十份已读不回，二十六份不合适。唯一喊我去面试的，是卖墓地的。','旁边蹲着个大叔，递过来半瓶水，打量我那双磨白了的皮鞋。',take(12,20),'手机在我手心里震了一下。',take(20,sms)]),
  ...(wholeBook?[]:[SCENES.steps.lines.at(-1)])],menu('steps','block','stamp'),3);
 part('block',wholeBook?take(sms,phone):['我顺手把号码拉黑了。','屏幕刚暗下去，又亮了。电话。'],key('recruit'),6);
 part('stamp',SCENES.stamp.lines,key('recruit'),6);
 part('recruit',wholeBook?take(phone):[take(phone,33),...SCENES.recruit.lines.slice(-9,-3),take(33)],'b1_2');
});
// 原稿保留引号和动作描写，发言人单列显示，回看与正文一致。
SCENES.b1_1_wage.speakers=wholeBook
 ?{0:'王大可',2:'阎王',4:'王大可',5:'阎王',7:'王大可',8:'阎王',9:'王大可',10:'阎王',11:'阎王'}
 :{4:'阎王',6:'王大可'};
function sceneLine(s,line,route){
 const [speaker,text]=lineText(s.lines[line],route);
 return [s.speakers?.[line]||speaker,text];
}
chapterEnd('b1_6','shop','half','wind');
SCENES.b1_6.lines.push('我捏着那张投保单，忽然想起秋姐面馆的那一晚。',SCENES.shop.lines.at(-1));
SCENES.b1_6.cuts.at(-1)[0]+=2;
chapterEnd('b1_28','drive','diary','model');
weave('b1_56',({part,pos,take,key,menu,base})=>{
 const jump=pos(27,69),box=pos(29,75);
 part('',[take(0,jump),...(wholeBook?[]:['货车的灯直冲着他。往右三步是绿化带，往前三步是他。'])],menu('cross','push','shout'));
 part('push',wholeBook?take(jump,box):[take(jump,box),...SCENES.push.lines.slice(2)],key('box'),8);
 part('shout',SCENES.shout.lines,key('box'),8);
 part('box',take(box),base.next);
});
weave('b1_61',({part,pos,take,key,menu})=>{
 const queue=pos(8,36),gate=pos(8,51);
 part('',[take(0,queue),...(wholeBook?[]:['白无常指了指美颜通道。门口坐着个大爷，正拿袖子背擦眼睛。'])],menu('gate','mirror','towel'));
 part('mirror',wholeBook?take(queue,gate):SCENES.mirror.lines,key('pass'),1);
 part('towel',[...SCENES.towel.lines,'师傅替我把下巴托回去，朝闸机那边努了努嘴。'],key('pass'),1);
 part('pass',take(gate),'b1_62');
});
weave('b1_116',({part,pos,take,key,menu})=>{
 const count=pos(9,26);
 part('',[take(0,count),...(wholeBook?[]:SCENES.firstRun.lines.slice(-2))],menu('firstRun','zero','quiet'));
 part('zero',['我瞧见沈安的手指正挡着屏幕，指缝里露出个灰扑扑的零。'],key('screen'),3);
 part('quiet',[SCENES.quiet.lines[0],'黑无常：这张纸是留给活人的。大可，你替我瞧瞧，还有谁能接？'],key('screen'),3);
 part('screen',take(count),'b1_117');
});
chapterEnd('b1_166','v2','ask','miss');
weave('b1_181',({part,take,menu,base})=>{
 part('',[take(0), '车还没停稳，陆佳的消息亮了一下。发件人是沈知微。'],menu('stop','ring','lamp'));
 part('ring',['我把手机塞回兜里。','王大可：梦琴，你等我。我只要一秒。'],base.next,base.cuts.length-1);
 part('lamp',SCENES.lamp.lines,base.next,base.cuts.length-1);
});
weave('b1_199',({part,pos,take,menu,base})=>{
 const text=pos(26,73);
 part('',[take(0,text),...(wholeBook?[]:SCENES.wake.lines.slice(-3))],menu('wake','unsubscribe','datecheck'));
 part('unsubscribe',wholeBook?take(text):[...SCENES.unsubscribe.lines.slice(0,2),take(text)],base.next,9);
 part('datecheck',SCENES.datecheck.lines.slice(0,3),base.next,9);
});

// 第二部。选错密码先看对应的提示，不能借快进跳过收件箱。
weave('b2_1',({part,pos,take,key,menu,base})=>{
 const greet=pos(13,38),proof=pos(16,46);
 part('',take(0,greet),menu('meet','slap','proof'));
 part('slap',wholeBook?take(greet,proof):[...SCENES.slap.lines.slice(0,5),take(greet,proof)],key('proof'),5);
 part('proof',[...(wholeBook?[]:SCENES.proof.lines.slice(0,2)),take(proof)],base.next);
});
weave('b2_10',({part,pos,take,key,menu})=>{
 const q=pos(9,32),turn=pos(9,40);
 part('',[take(0,q),...(wholeBook?[]:[SCENES.ward.lines.at(-1)])],menu('ward','song','sock'));
 part('song',wholeBook?take(q,turn):SCENES.song.lines.slice(0,8),key('bed'),1);
 part('sock',[...SCENES.sock.lines,'她指着那张纸，轻轻哼起了雾里听来的调子。'],key('bed'),1);
 part('bed',take(turn),'b2_11');
});
chapterEnd('b2_30','message','wait','together');
weave('b2_30',({part,pos,take,key,menu,base})=>{
 const pin=pos(15,75);
 part('',[take(0,pin),...SCENES.pin.lines.slice(wholeBook?-1:0)],menu('pin','date','message','time'));
 for(const name of ['date','time'])part(name,SCENES[name].lines,key('retry'),2);
 part('retry',SCENES.retry.lines,menu('retry','message'),2);
 part('message',[...(wholeBook?[]:SCENES.message.lines.slice(0,2)),take(pin)],base.next);
});
chapterEnd('b2_71','nurse','draft','fold');
// 这一章尚未到桃花渡，保留病房里宋梦琴的视角。
Object.assign(SCENES.b2_71_fold,{art:'p2_24',title:'余话 · 喜欢吃什么',lines:[
 '宋梦琴：我抽了张空白的体温单，翻过来，在背面写下他的名字。',
 '宋梦琴：爱吃什么？有哪样东西是一口也不肯碰的？',
 '王大可伸手指指胸前那张不许说话的纸，又指了指我手里的笔。',
 '他在第一栏画了一个蛋，画完，拿笔从当中分开。把大的那一半，推到我这边来。',
 '?b1_6_half|宋梦琴：那天面馆里，他拿筷子量了半天。我这才想起来，我还欠他一句，你吃大的吧。|宋梦琴：我把那一栏空着，等哪天他能开口，我再问一次。'
]});
SCENES.b2_71_fold.lines.unshift('我把他换下来的衣服一件件叠好，衬衣口袋里掉出一支笔。');
chapterEnd('b2_102','mist','tell','girl');
weave('b2_126',({part,pos,take,key,menu,base})=>{
 const call=pos(26,67);
 part('',[take(0,call),'话筒递到了我跟前。那头，孟婆刚喘过一口气。'],menu('cost','full','alone'));
 part('full',['宋梦琴：小满！回家吃饭！','我听见自己的声音沿着河岸跑过去。紧跟着，是她娘的声音。'],key('echo'),8);
 part('alone',['我把话筒轻轻放回去。','宋梦琴：您喊吧。她听得出您的声音。'],key('echo'),8);
 part('echo',take(call),base.next);
});
chapterEnd('b2_151','paper','page','blank');
chapterEnd('b2_183',['回想井边收到的那条短信','等下一班船'],'well',null);
weave('b2_191',({part,pos,take,key,menu,base})=>{
 const voice=pos(20,57),answer=pos(20,63);
 part('',take(0,voice),menu('eight','slow','listenCall'));
 part('slow',wholeBook?take(voice,answer):SCENES.slow.lines,key('answer'),7);
 part('listenCall',SCENES.listenCall.lines,key('answer'),7);
 part('answer',take(answer),base.next);
});

// 第三部。两条线各自返回当前原著，保留蓝本和修理单的改编结局。
chapterEnd('b3_1','clay','oar','fix');
weave('b3_5',({part,pos,take,key,menu,base})=>{
 const ask=pos(4,13);
 part('',[take(0,ask),'小可：大可哥，我还有几件放不下的事。你听完了再答应我，行吗？'],menu('twins','terms','mother'));
 part('mother',SCENES.mother.lines,key('terms'),1);
 part('terms',wholeBook?take(ask):['王大可：行。你一件一件说，我听着。',ask,SCENES.terms.lines[0],'他在那台没电的电脑上比画起来，眼睛一下子亮了。',take(ask+1)],base.next);
});
chapterEnd('b3_15','class','authors','rewrite');
chapterEnd('b3_31','ice','shaft','weigh');
chapterEnd('b3_35','listen','shift','quote');
chapterEnd('b3_113','sell','seal','farewell');
for(const [id,source] of [['b3_115','sign'],['b3_125','five']]){
 const s=SCENES[id];
 s.next=optionsFrom(source,...s.next.map(x=>x[1]));
 dialogueChapters.add(id);
}
weave('b4_1',({part,pos,take,key,menu})=>{
 const meal=pos(10,41),trial=pos(34,128);
 part('',[take(0,meal),...(wholeBook?[]:['面碗底下压着一张检查单。白无常说，船上多了一头猪，让我回家数数还剩几头。']),...SCENES.basin.lines.slice(wholeBook?-1:-3)],menu('basin','white','countPig'));
 part('countPig',SCENES.countPig.lines,key('white'),4);
 part('white',[...(wholeBook?[]:SCENES.white.lines.slice(0,8)),take(meal,trial),
  ...(wholeBook?[]:['王大可：去的时候，我下车买了两瓶水。你猜我看见了谁？'])],menu('court','hoof','scar'),4);
 part('hoof',['王大可：先让证人上来。猪坚强，过来！','它把前蹄搭在桌沿，鼻子一拱，把我攥在手里的照片顶了出来。'],key('scar'),8);
 part('scar',[...(wholeBook?[]:SCENES.scar.lines.slice(0,4)),take(trial)],'b4_2');
});
chapterEnd('b4_3','alive','root','service');
chapterEnd('b4_41','parcel','permit','agent');
chapterEnd('b4_69','rescue','label','foreman');
chapterEnd('b4_118','grapes','stars','bean');

// 首次载入旧版整章存档时，尽可能回到原句。已在等待选择的存档仍停在选择上。
function upgradeDialogueSave(slot){
 if(!slot?.path?.length||slot.dialogues)return;
 const id=slot.path.at(-1),positions=oldPositions.get(id);
 if(!positions)return;
 let index=Math.min(positions.length-1,slot.at||0);
 if(slot.waiting){
  const question=id==='b1_1'?'b1_1_steps':id==='b2_30'?'b2_30_message':id;
  index=positions.findIndex(p=>p?.[0]===question);
 }
 const point=positions[index];
 if(!point)return;
 const prefix=[...new Set(positions.slice(0,index+1).map(p=>p?.[0]).filter(Boolean))];
 slot.path=[...slot.path.slice(0,-1),...prefix];
 slot.at=slot.waiting?SCENES[point[0]].lines.length-1:point[1];
 slot.dialogues=true;
}

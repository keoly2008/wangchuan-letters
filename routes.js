"use strict";
const bookTitle=i=>i===4?SISTER:BOOKS[i-1][0];
const bookOf=s=>s.book||s.chapter+1;
const bookTag=i=>['','第一部','第二部','第三部 · 挂科线','第三部 · 甲方线'][i];
const serial=(book,n)=>'b'+book+'_'+n;
const cover=i=>window.ASSETS?.['cover'+i+'.webp']||'cover'+i+'.webp';
const firstScene=i=>i===3?'junction':serial(i,1);
const sceneArt=(s,line)=>s.cuts?.find(([end])=>line<end)?.[1]||s.art;
const groups=[
 [[1,'人间牛马'],[29,'十三楼的灯'],[57,'黄泉导航已开启'],[97,'给地府写代码'],[157,'寿终正寝']],
 [[1,'诈尸的男朋友'],[35,'秦始皇来面试'],[71,'恨比爱长一点'],[101,'桃花渡'],[138,'记得回家']],
 [[1,'王大可，来接王大可'],[23,'开张先吃散伙饭'],[55,'甲方比鬼难缠'],[90,'阎王催我办离职'],[117,'五个亿，买个好觉']],
 [[1,'阎王，给我猪报销'],[35,'老板，机器也要下班'],[69,'谁给哑巴机器作证'],[103,'五个亿，买个好觉']]
];
function volume(book,n){
 const a=groups[book-1];let i=a.length-1;while(i>0&&a[i][0]>n)i--;
 return {name:a[i][1],i,start:a[i][0]};
}
const mainTracks=[['city','code','river','code','train'],['train','city','code','light','train'],['river','day','city','code','light'],['river','day','code','city']];
Object.assign(ART,PLATE_NAMES);
const shortcuts=Object.keys(SCENES);
for(const id of shortcuts.slice(shortcuts.indexOf('basin')))SCENES[id].book=4;
const extraText={
  '1_1':['回头看一眼那条短信','stamp','继续去鸿运人寿面试'],
  '1_6':['想起秋姐面馆的那半个蛋','half','把投保单收好'],
  '1_28':['给老师的注释续上今天的日记','diary','先跑一遍模型','model'],
  '1_61':['去等那个哭过的大爷','towel','跟上黑白无常'],
  '1_116':['听黑无常讲讲那张白纸','quiet','把十万个人还给小城'],
  '1_166':['拿着簿子问赵戈','ask','先去看看没能赴约的人','miss'],
  '2_10':['再听一回她应声','sock','去问大可，他听见了什么'],
  '2_30':['把手机还给他','wait','请他把短信一起描下来','together'],
  '2_71':['把他喜欢吃什么记下来','fold','把床边的椅子摆好，陪他坐会儿'],
  '2_102':['把自己记得的再讲一遍','tell','先陪陪小姑娘','girl'],
  '2_151':['给帽子那一页折角','page','给明天留一行空白','blank'],
  '2_183':['回想井边收到的那条短信','well','等下一班船'],
  '3_1':['还有人没接，继续划','oar','靠岸找赵戈补手','fix'],
  '3_15':['再试着跟钱老师讲一次','authors','回宿舍重做推导','rewrite'],
  '3_31':['蹲下去，画出后面那根轴','shaft','去库房称冰','weigh'],
  '3_35':['跟着夜班师傅走一趟','shift','和谭小算重写报价','quote'],
  '3_113':['再看一遍信封背面的保管费','seal','给五楼那盏灯写信','farewell'],
  '4_1':['在灯底下再数一遍','countPig','准备上庭'],
  '4_3':['想起七岁时的那根冰棍','root','翻过机箱，去看两行小字','service'],
  '4_41':['只能代领指定的那一件','permit','先问小微想要什么','agent'],
  '4_69':['去揭快递贴纸','label','在厂里找杜春桃','foreman'],
  '4_118':['记住屋顶上的星星','stars','记住最后一个笑话','bean']
};

const epilogues={3:'home',4:'hire'};
const wholeBook=typeof LOCAL_TEXT!=='undefined';

const allKeys=[];
for(let i=1;i<=4;i++){
 const book=CHRONICLE[i-1];
 book.forEach(([title,imgs,excerpt],j)=>{
  const n=j+1,id=serial(i,n),v=volume(i,n);
  const beats=wholeBook?LOCAL_TEXT[i-1][j]:excerpt;
  const cuts=[],lines=[];
  beats.forEach((q,k)=>{lines.push(...q);cuts.push([lines.length,imgs[k]])});
  const tail=n===book.length;
  const upcoming=tail?(i===1?serial(2,1):i===2?'junction':null):serial(i,n+1);
  const rec=SCENES[id]={id,book:i,no:n,chapter:Math.min(i-1,2),art:imgs[0],cuts,title,lines,sound:mainTracks[i-1][v.i],next:upcoming};
  if(i===1&&n===56)rec.sound='code';
  if(i===1&&n===200)rec.sound='train';
  if(i===2&&n===191)rec.sound='train';
  if(i>2&&tail)rec.sound='light';
  if(tail&&i>=3)rec.end=epilogues[i];
  allKeys.push(id);
  const cue=extraText[i+'_'+n];
  if(cue){
   const side=(key)=>{
    if(!key)return upcoming;
    const k=id+'_'+key,base=SCENES[key];
    SCENES[k]={...base,id:k,no:0,book:i,chapter:rec.chapter,sceneOf:n,origin:key,alt:true,title:'余话 · '+base.title,next:upcoming};
    return k;
   };
   rec.next=[[cue[0],side(cue[1])],[cue[2],side(cue[3])]];
  }
 });
}
SCENES.junction={...SCENES.fork,id:'junction',lines:SCENES.fork.lines.map(t=>t.replace('?answer|','?b2_191|')),next:SCENES.fork.next.map(([label,_,tag],j)=>[label,serial(j+3,1),tag])};
SCENES.b3_115.next=[['留下绿本，去过二十五岁生日','b3_116','原著'],['假如留下蓝本呢？','old','改编']];
SCENES.b3_125.next=[['先看厂，和工人算清账','b3_126','原著'],['先和听风旧友接维修单','other','改编']];
const finalLine={1:'我在去找你的路上。',2:'桌子上，那碗面，还冒着热气。',3:'路灯底下，那两只耳朵，安安静静的，一点都没有红。',4:'请问，你们厂还招修电脑的吗？'};
const cutAt=(s,index)=>s.cuts?.findIndex(([end])=>index<end)??-1;

// 精选场景使用同一组插画，转场位置按本段对白的进度计算。
const highlights={
 job:'p1_0',wage:'p1_23 p1_20',steps:'p1_1 p1_3',stamp:'p1_9',recruit:'p1_3 p1_2',policy:'p1_2',shop:'p1_11',drive:'p1_9 p1_4',model:'p1_10',light:'p1_13 p1_14',silver:'p1_15 p1_17',cross:'p1_16',push:'p1_7 p1_18',gate:'p1_19',office:'p1_24 p1_30',firstRun:'p1_37 p1_51',quiet:'p1_46',grade:'p1_48 p1_50',v2:'p1_49',ask:'p1_53',stop:'p1_57',ring:'p1_55 p1_62',wake:'p1_62',moped:'p1_63',pass:'station',
 meet:'p2_0',ticket:'p2_1',ward:'p2_2 p2_3',song:'p2_4',app:'p2_5',pin:'p2_10',message:'p2_14',emperor:'p2_11 p2_12',nurse:'p2_24',draft:'p2_26 p2_28',mist:'p2_32 p2_33',girl:'p2_34',cost:'p2_38 p2_41',names:'p2_45',paper:'p2_51 p2_62',promise:'p2_43',send:'p2_60',well:'p2_61',eight:'p2_50',answer:'p2_63 noodles',
 clay:'p3_0',twins:'p3_1',ledger:'p3_4',class:'p3_6',split:'p3_10',ice:'p3_11',listen:'p3_15 p3_28',sell:'p3_45',sign:'p3_40',return:'p3_41',five:'p3_56',table:'p3_63',last:'factory supper',basin:'noodles',white:'p4_0',court:'p4_6',alive:'p4_1',fare:'p4_3',ten:'p4_8',parcel:'p4_10',firm:'p4_28',rescue:'p4_34',witness:'p4_37 p4_41',offer:'p4_53 p4_55',dismiss:'p4_54',change:'p4_57 p4_59',boxIT:'p4_62',hireMe:'p4_63'
};
for(const [key,rest] of Object.entries(highlights)){
 const s=SCENES[key],imgs=[s.art,...rest.split(' ')];
 if(s.lines.length>=imgs.length*2)s.cuts=imgs.map((a,j)=>[Math.round((j+1)*s.lines.length/imgs.length),a]);
}

// 这一章尚未到桃花渡，保留病房里宋梦琴的视角。
Object.assign(SCENES.b2_71_fold,{art:'p2_24',title:'余话 · 喜欢吃什么',lines:[
 '宋梦琴：我抽了张空白的体温单，翻过来，在背面写下他的名字。',
 '宋梦琴：爱吃什么？有哪样东西是一口也不肯碰的？',
 '王大可伸手指指胸前那张不许说话的纸，又指了指我手里的笔。',
 '他在第一栏画了一个蛋，画完，拿笔从当中分开。把大的那一半，推到我这边来。',
 '?b1_6_half|宋梦琴：那天面馆里，他拿筷子量了半天。我这才想起来，我还欠他一句，你吃大的吧。|宋梦琴：我把那一栏空着，等哪天他能开口，我再问一次。'
]});

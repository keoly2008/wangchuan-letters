"use strict";
const MYSTERIES=[
 {book:1,n:28,scene:'drive',art:'flash',title:'十三楼的遗物',spots:[['U 盘',69,42,'右手指间'],['搪瓷杯',22,87,'桌面左下角']],note:'茶早就凉了。盘里的注释，还停在老师写下的最后一句。'},
 {book:1,n:56,scene:'cross',art:'rain',title:'到岗倒计时',question:'收到短信时是晚上十点五十六分。再过四分钟到岗，用 24 小时制输入到岗时间。',code:'2300',hint:'先换成 22 点 56 分，加四分钟后要进一小时。',note:'十一点整。那条短信，他回了。'},
 {book:1,n:116,scene:'office',art:'rack',title:'机房交接',spots:[['茶缸',41,75,'桌面左边'],['蓝皮簿子',56,83,'茶缸旁边'],['笔记本电脑',82,65,'桌面右边']],note:'那本账写了几千年。今夜，得从第一页开始录。'},
 {book:1,n:199,scene:'wake',art:'grave',title:'留在坟前的回答',spots:[['橘子',36,78,'花旁边'],['纸条',49,85,'橘子和手机之间'],['手机',62,77,'石台右端']],note:'她来过。就坐在这块石头旁边。'},
 {book:2,n:1,scene:'meet',art:'station',title:'他赶上了',spots:[['粉色头盔',74,15,'王大可头顶'],['抚上脸颊的手',66,46,'他的下巴旁边']],note:'掌心贴上他的脸。这回，他没有散。'},
 {book:2,n:2,scene:'ticket',art:'checkin',title:'检票口的异常',spots:[['红印',59,46,'纸票中间'],['方便面',36,87,'窗口下方'],['没插电的插头',70,92,'机器右下方']],note:'插头还躺在台面上，机器却刚吐出一张票。'},
 {book:2,n:30,scene:'pin',art:'letter',title:'枕头下的手机',question:'四位密码就刻在戒指内侧。「第一百个」写成四位数字是多少？',code:'0100',hint:'把一百写成数字，在左边补零。',note:'收件箱亮了。她终于读到了那条短信。'},
 {book:2,n:151,scene:'page',art:'letter',title:'替他收好',spots:[['红封蜡',38,77,'桌前的信封上'],['毛衣',72,52,'橘子后面'],['橘子',76,80,'桌面右下角']],note:'把这一页折起来，明天还要从这里往下念。'},
 {book:3,n:1,scene:'clay',art:'ferry',title:'在呢号夜航',spots:[['船灯',94,21,'屋檐下'],['莲花灯',13,77,'左下方水面上最大的一盏']],note:'船灯是照路的。水上的那一盏，是给等船的人的。'},
 {book:3,n:15,scene:'class',art:'exam',title:'谁写的算法',spots:[['老师的杯子',17,39,'讲台上方'],['试卷',63,80,'男生手里'],['课本',11,83,'左下角一叠']],note:'五十九分。试卷背面那套算法，他自己写了一半。'},
 {book:3,n:23,scene:'split',art:'barbecue',title:'第一笔开销',question:'马达出了 800 元，谭小算出了 200 元。散伙饭花了 47 元，账上还剩多少元？',code:'0953',hint:'先相加再减 47，答案左边补零。',note:'散伙饭吃完，三个人的公司才算开张。'},
 {book:3,n:31,scene:'ice',art:'icehouse',title:'制冰厂的故障',spots:[['皮带轮',87,22,'右上方机器'],['粉笔圈',60,86,'地面示意图']],note:'顺着传动的方向再往后看，还有一根轴。'},
 {book:4,n:1,scene:'white',art:'arbitration',title:'请证人上桌',spots:[['猪鼻子',67,54,'证人的脸'],['铃铛',63,87,'证人脖子下方'],['案卷',82,26,'后排法官手中']],note:'这位证人没法签字。留个蹄印，算它来过。'},
 {book:4,n:4,scene:'fare',art:'bus',title:'回渭安的票',question:'单程一百一十七块五，往返各一次，一共报销多少元？',code:'0235',hint:'117.5 乘以 2，答案左边补零。',note:'限在亲属家中团聚，不得出门串亲访友。'},
 {book:4,n:69,scene:'rescue',art:'tin',title:'第十四位来客',spots:[['罐子',52,67,'正中间那双手里'],['台灯',14,18,'左上方的灯罩'],['书堆',91,90,'工作台右下角']],note:'桌边十三个人，加上罐子里头那个，十四个。'},
 {book:4,n:136,scene:'hireMe',art:'repair',title:'最后一次面试',spots:[['工具箱',15,90,'桌面左下角'],['相框',87,70,'窗台右边'],['耳边的笔',50,24,'眼镜腿上方']],note:'他把笔从耳朵上拿下来，问厂里还招不招修电脑的。'}
];
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let trial=null;
function revealClue(s,art){
 const i=MYSTERIES.findIndex(q=>q.art===art&&(s.id===q.scene||s.book===q.book&&s.no===q.n));
 const b=$('#find');b.hidden=i<0;
 if(i<0)return;
 add(db.seen,i);
 b.dataset.click='mystery:'+i;
 b.textContent=(db.solved.includes(i)?'✓ ':'✧ ')+(MYSTERIES[i].spots?'画中寻物':'破解谜题')+' ›';
}
function caseList(){
 return '<p class="intro">已解开 '+db.solved.length+' / '+MYSTERIES.length+'　·　遇见过的谜题可以重复挑战，不影响通关。</p>'+MYSTERIES.map((q,i)=>button('mystery:'+i,'<span>'+bookTag(q.book)+' · 第 '+q.n+' 章　'+q.title+'</span><small>'+(db.solved.includes(i)?'✓ 已解开':db.seen.includes(i)?'开始 ›':'未遇见')+'</small>','toc',!db.seen.includes(i))).join('');
}
function openMystery(index){
 const i=Number(index);if(!db.seen.includes(i))return;
 const q=MYSTERIES[i];
 trial={i,q,found:[]};
 const spots=(q.spots||[]).map(([name,x,y],k)=>'<button class="target" data-click="spot:'+k+'" aria-label="寻找'+name+'" style="left:'+x+'%;top:'+y+'%"></button>').join('');
 popup('case',q.title,'<div class="clueWrap"><div class="searchMap"><img draggable="false" alt="'+ART[q.art]+'" src="'+artSource(q.art)+'">'+spots+'</div><div class="caseInfo">'+
 (q.spots?'<p>在图中点出　'+q.spots.map(([name],j)=>'<span id="obj'+j+'">'+name+'</span>').join('　')+'</p>':'<p>'+q.question+'</p><form id="digits"><input aria-label="四位答案" inputmode="numeric" maxlength="4" placeholder="不足四位，左侧补零" autocomplete="off">'+'<button type="submit" class="action em" data-click="decode">确认</button>'+'</form>')+
 '<p role="status" id="feedback">解谜可选，稍后可在回忆图鉴中继续。</p><div class="actions">'+button('hint','提示','action')+button('close','返回','action')+'</div></div></div>');
 if(q.code)$('#digits').onsubmit=e=>{e.preventDefault();decodeMystery()};
}
function solveMystery(){
 add(db.solved,trial.i);persist();trial.won=true;
 $('#feedback').textContent='✓　'+trial.q.note;$('#feedback').className='solved';
 $('#find').textContent='✓ 已解开 ›';
 if(path.length)revealClue(current(),sceneArt(current(),at));
 $('#inside [data-click="hint"]').hidden=true;
 if($('#digits'))$('#digits').hidden=true;
}
function hitSpot(j){
 if(trial.won)return;
 add(trial.found,+j);
 const el=$('#inside [data-click="spot:'+j+'"]');
 el.className='target marked';el.textContent='✓';el.disabled=true;
 $('#obj'+j).className='solved';
 $('#feedback').textContent='找到了 '+trial.q.spots[j][0]+'　·　'+trial.found.length+' / '+trial.q.spots.length;
 if(trial.found.length===trial.q.spots.length)solveMystery()
}
function hintMystery(){
 if(trial.won)return;
 const q=trial.q;
 if(q.code){$('#feedback').textContent=q.hint;return}
 const i=q.spots.findIndex((s,j)=>!trial.found.includes(j));
 $('#feedback').textContent=q.spots[i][0]+'　·　'+q.spots[i][3];
 $('#inside [data-click="spot:'+i+'"]').classList.add('tip')
}
function decodeMystery(){
 if(trial.won)return;
 const el=$('#digits input');
 if(el.value.trim()===trial.q.code)solveMystery();
 else{$('#feedback').textContent='还差一点。请检查四位数字，也可以看提示。';el.select()}
}

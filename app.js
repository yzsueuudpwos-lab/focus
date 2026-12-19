(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='focus_app_v1',COLORS=['#84CC16','#8B5CF6','#FB923C','#18181B'],MINS=[3,5,10,15,20,25];
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function sample(){return {tasks:[
 {id:uid(),title:'整理書桌和客廳',color:COLORS[0],open:true,steps:[
  {id:uid(),text:'把桌上的垃圾和空杯子拿去丟',min:3,done:false},
  {id:uid(),text:'把書和文件分成「要用」「不用」兩疊',min:5,done:false},
  {id:uid(),text:'把客廳沙發上的東西各自放回原位',min:5,done:false},
  {id:uid(),text:'用溼紙巾擦一下桌面和茶几',min:3,done:false}]},
 {id:uid(),title:'整理本月帳單與收據',color:COLORS[1],open:false,steps:[
  {id:uid(),text:'把紙本收據集中放在同一個袋子裡',min:3,done:false},
  {id:uid(),text:'打開網銀，看這個月有哪些待繳帳單',min:5,done:false},
  {id:uid(),text:'繳掉最急的一筆帳單',min:5,done:false},
  {id:uid(),text:'收據拍照存檔，記進記帳 App',min:10,done:false}]}],
 stats:{total:0,focusSec:0,days:{}},focus:null,focusId:null};}
let S;
try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){}
if(!S||!S.tasks)S=sample();
S.stats=S.stats||{total:0,focusSec:0,days:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* IME 友善 Enter */
function bindEnter(inp,fn){let comp=false;
 inp.addEventListener('compositionstart',()=>comp=true);
 inp.addEventListener('compositionend',()=>{comp=false;inp._ce=Date.now()});
 inp.addEventListener('keydown',e=>{if(e.key!=='Enter')return;
  if(comp||e.isComposing||e.keyCode===229||(inp._ce&&Date.now()-inp._ce<60))return;
  e.preventDefault();fn();});}

function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('show'),2200);}
function pop(el){if(!el)return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}

/* 粒子 */
function burst(x,y,n=26){const cols=['#B8F135','#84CC16','#8B5CF6','#FB923C','#18181B','#FDE047'];
 for(let i=0;i<n;i++){const p=document.createElement('i');p.className='pt';p.style.left=x+'px';p.style.top=y+'px';
  p.style.background=cols[i%cols.length];if(i%3==0)p.style.borderRadius='50%';document.body.appendChild(p);
  const a=Math.random()*Math.PI*2,d=70+Math.random()*110;
  p.animate([{transform:'translate(0,0) rotate(0) scale(1)',opacity:1},
   {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-40}px) rotate(${Math.random()*540}deg) scale(1)`,opacity:1,offset:.55},
   {transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d+70}px) rotate(${Math.random()*720}deg) scale(.4)`,opacity:0}],
   {duration:900+Math.random()*400,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>p.remove();}}
const center=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* 資料輔助 */
const flat=()=>{const a=[];S.tasks.forEach(t=>t.steps.forEach(s=>{if(!s.done)a.push({t,s})}));return a;};
function current(){const f=flat();if(!f.length)return null;
 return f.find(x=>x.s.id===S.focusId)||f[0];}
function find(sid){for(const t of S.tasks){const s=t.steps.find(x=>x.id===sid);if(s)return{t,s};}return null;}
const dayN=()=>S.stats.days[today()]||0;
function setDone(sid,val){const f=find(sid);if(!f||f.s.done===val)return;
 f.s.done=val;const d=today();S.stats.days[d]=Math.max(0,dayN()+(val?1:-1));S.stats.total=Math.max(0,S.stats.total+(val?1:-1));
 if(val&&S.focus&&S.focus.stepId===sid){S.focus=null;}
 if(val&&S.focusId===sid)S.focusId=null;
 save();}

/* 今日 */
function renderRing(){let tot=0,dn=0;S.tasks.forEach(t=>t.steps.forEach(s=>{tot++;if(s.done)dn++}));
 const r=tot?dn/tot:0;$('#todayBar').style.strokeDashoffset=(314.16*(1-r)).toFixed(1);
 const a=$('#todayDone'),b=$('#todayTotal');
 if(a.textContent!=String(dn)){a.textContent=dn;pop(a);}b.textContent=tot;
 let m='先動一小步就好。';
 if(!tot)m='還沒有任務，來拆一個吧。';else if(r===1)m='全部完成！你今天超棒，好好休息。';
 else if(r>=.66)m='快到終點了，再一小步！';else if(r>=.33)m='節奏出來了，繼續保持。';else if(dn>0)m='起步成功，最難的已經過去了。';
 $('#cheer').textContent=m;}
function renderHero(){const c=current(),h=$('#hero');
 if(!c){h.innerHTML=`<div class="card empty"><p>${S.tasks.length?'今天的步驟都完成了！':'目前沒有待做的步驟。'}</p><button class="btn ink wide sheen auto-sheen" data-go="split">去拆一個新任務</button></div>`;return;}
 h.innerHTML=`<div class="hero"><span class="tag">${esc(c.t.title)}</span><h3>現在只要做這一步</h3>
 <p class="step">${esc(c.s.text)}</p><p class="meta">預估 ${c.s.min} 分鐘・一次只看這一步</p>
 <div class="hrow" id="heroRow"><button class="btn lime sheen auto-sheen" data-act="startFocus">開始倒數</button><button class="btn ghost donebtn" id="heroDone"><span class="t">完成這一步</span>${CHECK.replace('<path','<path')}</button></div></div>`;
 $('#heroDone').dataset.sid=c.s.id;}
function renderTimeline(){
 const tl=$('#timeline');
 if(!S.tasks.length){tl.innerHTML='<div class="card empty"><p>時間軸是空的。</p></div>';return;}
 tl.innerHTML=S.tasks.map(t=>{const dn=t.steps.filter(s=>s.done).length,mins=t.steps.filter(s=>!s.done).reduce((a,s)=>a+s.min,0);
  return `<div class="tcard${t.open?' open':''}" data-tid="${t.id}" style="--c:${t.color}">
  <button class="thead" data-act="toggle"><span class="tdot"></span><span class="tinfo"><b>${esc(t.title)}</b><small>${dn}/${t.steps.length} 完成・還要約 ${mins} 分鐘</small></span>
  <svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
  <div class="tbody"><div><div class="tinner">
  ${t.steps.map(s=>`<div class="srow${s.done?' done':''}" data-sid="${s.id}"><button class="chk" data-act="check" aria-label="完成">${CHECK}</button>
   <div class="stext">${esc(s.text)}</div><button class="mini" data-act="mins">${s.min}分</button>
   ${s.done?'':'<button class="go" data-act="now">馬上做</button>'}
   <button class="ibtn" data-act="edit" aria-label="編輯">✎</button><button class="ibtn" data-act="del" aria-label="刪除">×</button></div>`).join('')}
  <div class="addrow"><input class="input addin" type="text" placeholder="再加一個小步驟" enterkeyhint="done"><button class="ibtn" data-act="add" aria-label="新增">+</button></div>
  <button class="mini" style="margin-top:12px" data-act="deltask">刪除整個任務</button>
  </div></div></div></div>`}).join('');
 $$('.addin').forEach(i=>bindEnter(i,()=>addStep(i)));}
function addStep(inp){const v=inp.value.trim();if(!v)return;const tid=inp.closest('.tcard').dataset.tid;
 const t=S.tasks.find(x=>x.id===tid);t.steps.push({id:uid(),text:v,min:5,done:false});t.open=true;save();renderToday();
 const n=document.querySelector(`.tcard[data-tid="${tid}"] .addin`);n&&n.focus();}
function renderToday(){renderRing();renderHero();renderTimeline();}

function finishWithAnim(btn,sid){if(!btn||btn.classList.contains('done'))return;
 btn.classList.add('done');const row=btn.parentElement;row&&row.classList.add('collapse');
 const[x,y]=center(btn);setTimeout(()=>burst(x,y,30),380);
 setTimeout(()=>{setDone(sid,true);renderAll();toast('完成一步，你好棒！');},1000);}

document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g){switchTab(g.dataset.go,g);return;}
 const hd=e.target.closest('#heroDone');if(hd){finishWithAnim(hd,hd.dataset.sid);return;}
 const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
 if(act==='startFocus'){const c=current();if(!c)return;startFocus(c.s.id);switchTab('focus',a);return;}
 const card=a.closest('.tcard');if(!card)return;const t=S.tasks.find(x=>x.id===card.dataset.tid);if(!t)return;
 const row=a.closest('.srow'),sid=row&&row.dataset.sid,st=sid&&t.steps.find(x=>x.id===sid);
 if(act==='toggle'){t.open=!t.open;card.classList.toggle('open',t.open);save();}
 else if(act==='check'){const wasDone=st.done;if(!wasDone){const[x,y]=center(a);burst(x,y,14);}setDone(sid,!wasDone);
   row.classList.toggle('done',st.done);setTimeout(()=>{renderRing();renderHero();const sm=card.querySelector('.tinfo small');if(sm){const dn=t.steps.filter(s=>s.done).length;sm.textContent=`${dn}/${t.steps.length} 完成・還要約 ${t.steps.filter(s=>!s.done).reduce((q,s)=>q+s.min,0)} 分鐘`;}
   if(st.done){const g=row.querySelector('.go');g&&g.remove();}else if(!row.querySelector('.go')){const b=document.createElement('button');b.className='go';b.dataset.act='now';b.textContent='馬上做';row.querySelector('.mini').after(b);}},60);}
 else if(act==='now'){S.focusId=sid;save();startFocus(sid);switchTab('focus',a);}
 else if(act==='mins'){openMinSheet(st.min,v=>{st.min=v;save();renderAll();});}
 else if(act==='del'){t.steps=t.steps.filter(x=>x.id!==sid);if(!t.steps.length)S.tasks=S.tasks.filter(x=>x!==t);save();renderAll();}
 else if(act==='deltask'){S.tasks=S.tasks.filter(x=>x!==t);save();renderAll();}
 else if(act==='add'){addStep(card.querySelector('.addin'));}
 else if(act==='edit'){const box=row.querySelector('.stext');if(box.querySelector('input'))return;
   box.innerHTML='<input class="input" style="height:40px;font-size:15px" type="text">';const i=box.firstChild;i.value=st.text;i.focus();
   let fin=false;const ok=()=>{if(fin)return;fin=true;const v=i.value.trim();if(v)st.text=v;save();renderAll();};
   bindEnter(i,ok);i.addEventListener('blur',ok);}
});

/* 計時器 */
let tickLast=0;
function stepMin(sid){const f=find(sid);return f?f.s.min:5;}
function startFocus(sid){S.focusId=sid;const m=stepMin(sid)*60;
 if(!S.focus||S.focus.stepId!==sid)S.focus={stepId:sid,total:m,left:m,endAt:null,started:false};
 if(!S.focus.endAt&&S.focus.left>0){S.focus.endAt=Date.now()+S.focus.left*1000;S.focus.started=true;tickLast=Date.now();}
 save();}
function syncFocus(){const c=current();if(!c){S.focus=null;return null;}
 if(!S.focus||S.focus.stepId!==c.s.id){const m=c.s.min*60;S.focus={stepId:c.s.id,total:m,left:m,endAt:null,started:false};}
 return c;}
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function renderFocusTime(){const f=S.focus;if(!f)return;
 $('#fTime').textContent=fmt(f.left);
 $('#focusBar').style.strokeDashoffset=(603.19*(1-(f.total?f.left/f.total:0))).toFixed(1);
 $('#fState').textContent=f.endAt?'專心做，不用想別的':(f.left===0?'時間到！':(f.started?'已暫停':'準備好就按開始'));
 $('#fStart').textContent=f.endAt?'暫停':(f.started&&f.left>0?'繼續':'開始');}
function renderFocus(){const c=syncFocus();
 $('#focusEmpty').hidden=!!c;$('#focusBody').hidden=!c;
 if(!c){$('#focusEmpty').innerHTML='<p>目前沒有要做的步驟。</p><button class="btn ink wide" data-go="split">去拆一個任務</button>';return;}
 $('#fStep').textContent=c.s.text;$('#fTask').textContent='屬於：'+c.t.title;
 makeWheel($('#focusWheel'),c.s.min,v=>{c.s.min=v;if(!S.focus.started&&!S.focus.endAt){S.focus.total=S.focus.left=v*60;}save();renderFocusTime();renderTimeline();});
 renderFocusTime();}
setInterval(()=>{const f=S.focus;if(!f||!f.endAt)return;const now=Date.now();
 const left=Math.max(0,Math.ceil((f.endAt-now)/1000));
 S.stats.focusSec+=Math.max(0,(now-tickLast)/1000);tickLast=now;f.left=left;
 if(left<=0){f.endAt=null;toast('時間到了！做完就按「我完成了」');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
 save();if($('#page-focus').classList.contains('active'))renderFocusTime();},250);
$('#fStart').onclick=()=>{const f=syncFocus()&&S.focus;if(!f)return;
 if(f.endAt){f.endAt=null;f.left=Math.max(0,Math.ceil(f.left));}
 else{if(f.left<=0){f.left=f.total=300;}f.endAt=Date.now()+f.left*1000;f.started=true;tickLast=Date.now();}
 save();renderFocusTime();};
$('#fPlus').onclick=()=>{const f=S.focus;if(!f)return;f.total+=300;f.left+=300;if(f.endAt)f.endAt+=300000;f.started=true;save();renderFocusTime();toast('多給自己 5 分鐘');};
$('#fDone').onclick=function(){const c=current();if(!c)return;const[x,y]=center(this);burst(x,y,30);
 setDone(c.s.id,true);toast('完成一步，你好棒！');renderAll();};
$('#fSkip').onclick=()=>{const f=flat();if(f.length<2){toast('只剩這一步了，加油！');return;}
 const c=current(),i=f.findIndex(x=>x.s.id===c.s.id);S.focusId=f[(i+1)%f.length].s.id;S.focus=null;save();renderAll();toast('先做下一步也沒關係');};

/* 慣性滾輪 */
function makeWheel(el,val,cb){el.className='wheel';
 el.innerHTML='<div class="wpad"></div>'+MINS.map(v=>`<div class="wi" data-v="${v}">${v}<small>分</small></div>`).join('')+'<div class="wpad"></div>';
 const H=44;let tm,raf;
 const mark=()=>{const i=Math.max(0,Math.min(MINS.length-1,Math.round(el.scrollTop/H)));el.querySelectorAll('.wi').forEach((n,k)=>n.classList.toggle('sel',k===i));return i;};
 const idx=Math.max(0,MINS.indexOf(val));el.scrollTop=idx*H;mark();
 requestAnimationFrame(()=>{el.scrollTop=idx*H;mark();});
 el.onscroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(mark);clearTimeout(tm);tm=setTimeout(()=>{const i=mark();if(MINS[i]!==val){val=MINS[i];cb(val);}},140);};
 el.onclick=e=>{const w=e.target.closest('.wi');if(w)el.scrollTo({top:MINS.indexOf(+w.dataset.v)*H,behavior:'smooth'});};}
function sheet(html,mount){const w=$('#sheetWrap');$('#sheet').innerHTML=html;w.classList.add('show');mount&&mount();}
function closeSheet(){$('#sheetWrap').classList.remove('show');}
$('#sheetBg').onclick=closeSheet;
function openMinSheet(val,cb){let v=val;
 sheet(`<h3>這一步要幾分鐘？</h3><div class="wheelwrap"><div id="sheetWheel"></div></div><button class="btn ink wide" id="sheetOk">就這樣</button>`,()=>{
  makeWheel($('#sheetWheel'),val,x=>v=x);$('#sheetOk').onclick=()=>{closeSheet();cb(v);};});}

/* 拆任務 */
const TPL=[
 {name:'整理房間',kw:/整理|房間|收納|書桌|桌面|打掃|客廳/,steps:[['把明顯的垃圾丟掉',3],['把衣服和雜物各自歸位',5],['把桌面清出一塊空地',5],['簡單擦拭、拖一下地',5]]},
 {name:'繳費報帳',kw:/繳費|報帳|帳單|發票|收據|報稅|請款|核銷/,steps:[['把要用的收據和帳單集中在一起',3],['打開網銀或報帳系統',3],['處理最急的一筆',5],['拍照存檔，做個記錄',5]]},
 {name:'回覆拖很久的訊息',kw:/回覆|回信|回訊息|訊息|電郵|郵件|email|信件|私訊/i,steps:[['先打開訊息，只讀一遍',3],['想好要回的三個重點',3],['寫出第一版，不用完美',5],['檢查一次就送出',3]]},
 {name:'開始運動',kw:/運動|跑步|健身|瑜珈|散步|重訓/,steps:[['換上運動服和鞋子',3],['做 3 分鐘伸展暖身',3],['運動 10 分鐘，做到哪算哪',10],['喝水、拉筋收操',3]]},
 {name:'寫提案或簡報',kw:/提案|簡報|報告|企劃|論文|文件|計畫書|投影片/,steps:[['新增空白檔案，寫上標題',3],['列出 3 個要講的重點',5],['每個重點先寫一句話',10],['補上一張圖或例子',10],['從頭快速看一遍',5]]},
 {name:'洗衣服收衣服',kw:/洗衣|衣服|收衣|晾衣|摺衣/,steps:[['把髒衣服丟進洗衣機',3],['加洗衣精，按下開始',3],['洗好後拿去晾或烘',5],['乾了就收下來，一次摺完',10]]}];
let draft=null;
function splitTitle(title){const t=title.trim();const m=TPL.find(x=>x.kw.test(t));
 const steps=m?m.steps.map(([x,n])=>({id:uid(),text:x,min:n})):[
  {id:uid(),text:`先起步：打開並準備「${t}」需要的東西`,min:3},
  {id:uid(),text:`核心：專心做「${t}」最重要的一小塊`,min:5},
  {id:uid(),text:'再推進一點，做到哪算哪',min:5},
  {id:uid(),text:'收尾：整理一下，記下下一步要做什麼',min:3}];
 draft={title:t,steps};renderDraft();}
function renderDraft(){const d=$('#draft');if(!draft){d.innerHTML='';return;}
 d.innerHTML=`<h2 class="sec">拆好了，可以隨意修改</h2><div class="card draft"><b style="font-size:19px">${esc(draft.title)}</b>
 ${draft.steps.map((s,i)=>`<div class="srow" data-i="${i}"><span class="mini">${i+1}</span><div class="stext"><input class="input dtxt" style="height:42px;font-size:15px" value="${esc(s.text)}" type="text"></div><button class="mini" data-d="mins">${s.min}分</button><button class="ibtn" data-d="del">×</button></div>`).join('')}
 <button class="mini" style="margin-top:12px" data-d="add">＋ 增加一步</button>
 <button class="btn lime wide" data-d="save">加入今日時間軸</button></div>`;
 $$('.dtxt').forEach((i,k)=>{i.addEventListener('input',()=>draft.steps[k].text=i.value);bindEnter(i,()=>i.blur());});}
$('#draft').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b||!draft)return;const i=+(b.closest('.srow')||{dataset:{}}).dataset.i,k=b.dataset.d;
 if(k==='del'){draft.steps.splice(i,1);renderDraft();}
 else if(k==='add'){draft.steps.push({id:uid(),text:'新的小步驟',min:5});renderDraft();}
 else if(k==='mins'){openMinSheet(draft.steps[i].min,v=>{draft.steps[i].min=v;renderDraft();});}
 else if(k==='save'){const st=draft.steps.filter(s=>s.text.trim());if(!st.length){toast('至少要有一個步驟');return;}
  S.tasks.push({id:uid(),title:draft.title,color:COLORS[S.tasks.length%COLORS.length],open:true,steps:st.map(s=>({id:uid(),text:s.text.trim(),min:s.min,done:false}))});
  draft=null;$('#bigInput').value='';save();toast('已加入今日時間軸');renderAll();switchTab('today',b);}});
const bi=$('#bigInput');
function doSplit(){const v=bi.value.trim();if(!v){toast('先寫下你要做的任務');bi.focus();return;}splitTitle(v);setTimeout(()=>$('#draft').scrollIntoView({behavior:'smooth'}),50);}
bindEnter(bi,doSplit);$('#splitBtn').onclick=doSplit;
$('#tplChips').innerHTML=TPL.map((t,i)=>`<button class="chip" data-i="${i}">${t.name}</button>`).join('');
$('#tplChips').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;const t=TPL[+c.dataset.i];bi.value=t.name;
 draft={title:t.name,steps:t.steps.map(([x,n])=>({id:uid(),text:x,min:n}))};renderDraft();setTimeout(()=>$('#draft').scrollIntoView({behavior:'smooth'}),50);};

/* 小勝利 */
const BADGES=[['🌱','成功起步','完成第 1 個小步驟',()=>S.stats.total>=1],['🔥','連破三關','今天完成 3 步',()=>dayN()>=3],['🏃','十步達人','累計完成 10 步',()=>S.stats.total>=10],
 ['⏱️','專注十分鐘','累計專注 10 分鐘',()=>S.stats.focusSec>=600],['🧘','專注半小時','累計專注 30 分鐘',()=>S.stats.focusSec>=1800],['🏆','今日全清','今天的步驟全部完成',()=>{const a=S.tasks.reduce((n,t)=>n+t.steps.length,0);return a>0&&flat().length===0}]];
function renderWins(){const m=Math.round(S.stats.focusSec/60);
 $('#stats').innerHTML=`<div class="stat"><b>${dayN()}</b><span>今天完成的步驟</span></div><div class="stat"><b>${S.stats.total}</b><span>累計完成的步驟</span></div><div class="stat"><b>${m}</b><span>專注總分鐘</span></div><div class="stat"><b>${BADGES.filter(b=>b[3]()).length}/${BADGES.length}</b><span>已獲得徽章</span></div>`;
 $('#badges').innerHTML=BADGES.map(b=>`<div class="badge${b[3]()?' got':''}"><i>${b[0]}</i><b>${b[1]}</b><small>${b[2]}</small></div>`).join('');}
function renderAll(){renderToday();const t=curTab;if(t==='focus')renderFocus();if(t==='wins')renderWins();}

/* 分頁與圓形擴散 */
let curTab='today';
function switchTab(tab,from){if(!tab)return;
 const first=!from&&!switchTab.n;switchTab.n=1;
 const changed=tab!==curTab;
 let x=innerWidth/2,y=innerHeight-60;if(from&&from.getBoundingClientRect){[x,y]=center(from);}
 $$('.page').forEach(p=>p.classList.toggle('active',p.dataset.page===tab));
 curTab=tab;window.scrollTo(0,0);
 $$('.ni').forEach(n=>n.classList.toggle('active',n.dataset.tab===tab));
 trackSlider();
 if(tab==='today')renderToday();if(tab==='focus')renderFocus();if(tab==='wins')renderWins();
 showNav();
 if(changed&&!first){const pg=$('#page-'+tab);
  try{pg.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)+40}px at ${x}px ${y}px)`}],{duration:650,easing:'cubic-bezier(.3,.8,.3,1)'});}catch(e){}}
 closeQA();}
$$('.ni').forEach(n=>n.addEventListener('click',()=>{if(n.dataset.tab!==curTab)switchTab(n.dataset.tab,n);}));

/* 滑塊 */
function placeSlider(){const a=$('.ni.active'),s=$('.slider');if(!a)return;s.style.width=a.offsetWidth+'px';s.style.transform=`translateX(${a.offsetLeft}px)`;}
function trackSlider(){const end=performance.now()+800;(function f(){placeSlider();if(performance.now()<end)requestAnimationFrame(f);})();}
addEventListener('resize',placeSlider);

/* 快捷操作 */
const fab=$('#fab');
function openQA(){fab.classList.add('open');fab.setAttribute('aria-expanded','true');$('#qa').classList.add('show');$('#qaBackdrop').classList.add('show');showNav();}
function closeQA(){fab.classList.remove('open');fab.setAttribute('aria-expanded','false');$('#qa').classList.remove('show');$('#qaBackdrop').classList.remove('show');}
fab.onclick=()=>fab.classList.contains('open')?closeQA():openQA();
$('#qaBackdrop').onclick=closeQA;
$('#qa').addEventListener('click',e=>{const b=e.target.closest('.qb');if(!b)return;const a=b.dataset.act;closeQA();
 if(a==='split'){switchTab('split',b);setTimeout(()=>bi.focus(),700);}
 else if(a==='five'){let c=current();
  if(!c){S.tasks.push({id:uid(),title:'馬上 5 分鐘',color:COLORS[S.tasks.length%COLORS.length],open:false,steps:[{id:uid(),text:'挑一件拖最久的事，先做 5 分鐘',min:5,done:false}]});save();c=current();}
  c.s.min=5;S.focusId=c.s.id;S.focus=null;save();startFocus(c.s.id);switchTab('focus',b);toast('倒數 5 分鐘開始，先做就對了');}
 else if(a==='note'){sheet(`<h3>記件小事</h3><input id="noteIn" class="input" type="text" placeholder="例如：回電給房東" enterkeyhint="done" autocomplete="off"><button class="btn ink wide" id="noteOk">加入今天</button>`,()=>{
   const i=$('#noteIn'),ok=()=>{const v=i.value.trim();if(!v)return;S.tasks.push({id:uid(),title:v,color:COLORS[S.tasks.length%COLORS.length],open:false,steps:[{id:uid(),text:v,min:5,done:false}]});save();closeSheet();toast('已記下，之後再做');renderAll();if(curTab!=='today')switchTab('today',b);};
   bindEnter(i,ok);$('#noteOk').onclick=ok;setTimeout(()=>i.focus(),400);});}});

/* 場景感知：捲動收合 */
let lastY=scrollY,acc=0;const nav=$('#nav');
function showNav(){nav.classList.remove('hidden');acc=0;lastY=scrollY;}
addEventListener('scroll',()=>{const y=Math.max(0,scrollY),dy=y-lastY;lastY=y;
 if(fab.classList.contains('open'))return;
 if(y<8){nav.classList.remove('hidden');acc=0;return;}
 if(dy===0)return;
 if((dy>0)!==(acc>0))acc=0;acc+=dy;
 if(acc>24)nav.classList.add('hidden');else if(acc<-24)nav.classList.remove('hidden');},{passive:true});


/* 回饋與許願池 */
const API=(window.FOCUS_API||'api').replace(/\/$/,'');
const voted=()=>{try{return JSON.parse(localStorage.getItem('focus_voted')||'[]')}catch(e){return[]}};
let fbTab='write',fbKind='feedback',fbRate=0,fbCat='wish';
function openFeedback(tab){fbTab=tab||'write';fbCat='wish';
 sheet(`<div class="seg"><button data-ft="write">寫回饋／許願</button><button data-ft="wall">🔥 許願牆</button></div><div id="fbBody"></div>`,()=>{
  $$('#sheet [data-ft]').forEach(b=>b.onclick=()=>{fbTab=b.dataset.ft;paintFb();});paintFb();});}
function paintFb(){$$('#sheet [data-ft]').forEach(b=>b.classList.toggle('on',b.dataset.ft===fbTab));
 const body=$('#fbBody');if(fbTab==='wall'){body.innerHTML='<p class="hint" style="margin:0 0 12px">大家許的願，點 👍 幫忙投票，票數越高越優先做！</p><div id="wl"><p class="hint">載入中…</p></div>';loadWishes();return;}
 const need=fbKind==='early_access';
 const col=fbCat==='collab';
 body.innerHTML=`<div class="yzsu-cat" role="tablist" aria-label="留言類型" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:0 0 14px;border-radius:99px;background:rgba(0,0,0,.06)"><button type="button" role="tab" data-cat="wish" aria-selected="${!col}" style="min-height:40px;border-radius:99px;font-weight:900;font-size:14px;${col?'':'background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)'}">💡 許願／建議</button><button type="button" role="tab" data-cat="collab" aria-selected="${col}" style="min-height:40px;border-radius:99px;font-weight:900;font-size:14px;${col?'background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)':''}">🤝 合作洽談</button></div>`+(col?'':`<div class="kinds">${[['feedback','💡 回饋建議'],['wish','✨ 許願新 App'],['early_access','🔔 上架通知我']].map(k=>`<button data-k="${k[0]}" class="${fbKind===k[0]?'on':''}">${k[1]}</button>`).join('')}</div>`)+
 (col?'':`<span class="fl">這個 App 讓你感覺如何？（選填）</span>`)+`<div class="rate" ${col?'hidden':''}>${['😣','😕','😐','🙂','🤩'].map((e,i)=>`<button data-r="${i+1}" class="${fbRate===i+1?'on':''}" aria-label="${i+1} 分">${e}</button>`).join('')}</div>
 ${!col&&fbKind==='wish'?'<span class="fl">許願標題</span><input id="fbTitle" class="input" type="text" maxlength="60" placeholder="例如：自動提醒繳費" autocomplete="off">':''}
 <span class="fl">${col?'合作洽談留言':fbKind==='wish'?'想要什麼功能？':fbKind==='early_access'?'想跟我說什麼？（選填）':'哪裡好用、哪裡卡卡的？'}</span><textarea id="fbText" class="input" maxlength="1000" placeholder="${col?'想討論客製網站、AI 自動化、異業合作或其他商業想法，歡迎留言…':'寫下你的想法，一句話也可以'}"></textarea>
 <span class="fl">暱稱（選填）</span><input id="fbNick" class="input" type="text" maxlength="30" autocomplete="off">
 <span class="fl">${col?'聯絡方式（建議填寫 LINE ID、電話或 Email，方便我們聯繫您）':'Email 或 LINE '+(need?'（必填）':'（選填）')}</span><input id="fbContact" class="input" type="text" maxlength="120" autocomplete="off" placeholder="${col?'LINE ID、電話或 Email':need?'上架時通知你':'想被通知再填'}">
 <p class="hint">只用來通知上架或許願成真，不會公開。</p>
 <input class="hp" id="fbHp" tabindex="-1" autocomplete="off" aria-hidden="true">
 <button class="btn ink wide" id="fbSend">${col?'送出合作留言 🤝':'送出'}</button>
 <a class="btn wide" id="fbLineBtn" href="https://lin.ee/sp7xKD6" target="_blank" rel="noopener noreferrer" style="margin-top:8px;background:#06C755;color:#fff;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:6px">💬 直接加宇智速官方 LINE（@551nbgfj）</a>`;
 $$('#fbBody [data-cat]').forEach(b=>b.onclick=()=>{fbCat=b.dataset.cat;paintFb();});
 $$('#fbBody [data-k]').forEach(b=>b.onclick=()=>{fbKind=b.dataset.k;paintFb();});
 $$('#fbBody [data-r]').forEach(b=>b.onclick=()=>{fbRate=fbRate===+b.dataset.r?0:+b.dataset.r;$$('#fbBody [data-r]').forEach(x=>x.classList.toggle('on',+x.dataset.r===fbRate));});
 ['fbTitle','fbNick','fbContact'].forEach(id=>{const i=$('#'+id);i&&bindEnter(i,()=>i.blur());});
 $('#fbSend').onclick=sendFb;}
async function sendFb(){const btn=$('#fbSend');if(btn.disabled)return;
 const g=id=>($('#'+id)||{value:''}).value.trim();
 const p={kind:fbKind,rating:fbRate||null,title:g('fbTitle'),content:g('fbText'),nickname:g('fbNick'),contact:g('fbContact'),website:g('fbHp')};
 if(p.website)return;
 if(fbKind!=='early_access'&&!p.title&&!p.content){toast('先寫點內容喔');return;}
 if(fbCat!=='collab'&&fbKind==='early_access'&&!p.contact){toast('留個 Email 或 LINE 才通知得到你');return;}
 const kindTag=fbCat==='collab'?'【合作洽談】':fbKind==='wish'?'【許願】':(fbKind==='early_access'?'【上架通知】':'【回饋建議】');
 const parts=[kindTag+(p.title||'')];
 if(p.content)parts.push(p.content);
 if(p.rating)parts.push('評分：'+p.rating+'/5');
 if(p.nickname)parts.push('（'+p.nickname+'）');
 const wishText=parts.join('\n').trim().slice(0,1000);
 btn.disabled=true;btn.textContent='送出中…';
 try{
  await window.YZSU_SHARED_WISH.submitWish({site:'小步前進',siteUrl:window.location.href,wish:wishText,contact:p.contact,category:fbCat});
  const[x,y]=center(btn);burst(x,y,36);fbRate=0;
  $('#fbBody').innerHTML=`<div class="card empty" style="margin-top:6px"><div style="font-size:46px">🎉</div><h3 style="margin:6px 0">${fbCat==='collab'?'收到你的合作洽談留言了！':'謝謝你！'}</h3><p>${fbCat==='collab'?'宇智速會盡快聯繫你。':'已送進宇智速共用許願池，我會認真看。'}+(fbCat!=='collab'&&p.contact?'有消息第一個通知你。':'')+</p><a class="btn wide" href="https://lin.ee/sp7xKD6" target="_blank" rel="noopener noreferrer" style="margin:8px 0;background:#06C755;color:#fff;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:6px">💬 加宇智速官方 LINE</a><button class="btn ink wide" id="fbClose">好</button></div>`;
  $('#fbClose').onclick=closeSheet;
 }catch(e){btn.disabled=false;btn.textContent='送出';toast('送出失敗，請稍後再試，或直接點下方按鈕加官方 LINE');}}
async function loadWishes(){const box=$('#wl');
 try{const list=await window.YZSU_SHARED_WISH.loadPublicWishes('小步前進');
  if(!list.length){box.innerHTML='<p class="hint">還沒有公開的許願，你來當第一個！</p>';return;}
  box.innerHTML=list.map(w=>`<div class="wish" data-id="${esc(w.id)}"><div class="wt"><b>${esc(w.wish)}</b>${w.reply?'<small>宇智速回覆：'+esc(w.reply)+'</small>':''}</div></div>`).join('');
 }catch(e){box.innerHTML='<p class="hint">許願牆暫時連不上，稍後再試。</p>';}}
async function voteWish(b){const id=+b.dataset.id,v=voted();if(v.includes(id)){toast('你已經投過囉');return;}
 v.push(id);localStorage.setItem('focus_voted',JSON.stringify(v));
 const sp=b.querySelector('span');sp.textContent=+sp.textContent+1;b.classList.add('voted');pop(b);const[x,y]=center(b);burst(x,y,12);
 try{const r=await fetch(API+'/wishes/'+id+'/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});const j=await r.json();if(j.votes)sp.textContent=j.votes;}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fb]');if(b)openFeedback('write');});


/* 加入主畫面提示 */
(function(){
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
 const standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
 let dismissed=false;try{dismissed=!!localStorage.getItem('focus_a2hs_ok')}catch(e){}
 let dp=null;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;paint();});
 function paint(){const old=$('#a2hs');if(old)old.remove();
  if(standalone||dismissed||!(ios||android))return;
  const el=document.createElement('div');el.id='a2hs';
  const txt=ios?'點下方分享鈕 →「加入主畫面」，明天打開紀錄都在':(dp?'裝到主畫面，一點就開，紀錄都在':'點右上選單 →「加到主畫面」，明天打開紀錄都在');
  el.innerHTML=`<span class="a2i">📲</span><span class="a2t">${txt}</span>${dp?'<button class="a2b" id="a2add">加入</button>':''}<button class="a2x" id="a2ok">知道了</button>`;
  $('#page-today').insertBefore(el,$('#page-today').firstChild);
  const ok=$('#a2ok');ok.onclick=()=>{try{localStorage.setItem('focus_a2hs_ok','1')}catch(e){}dismissed=true;el.style.maxHeight='0';el.style.opacity='0';el.style.margin='0';setTimeout(()=>el.remove(),500);};
  const ad=$('#a2add');if(ad)ad.onclick=async()=>{try{dp.prompt();await dp.userChoice}catch(e){}dp=null;paint();};}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
 window.__a2hsRepaint=paint;
})();


/* 8g 首頁動效：打字機、造訪人次數字滾動（不改功能邏輯） */
const reducedFx=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function typewriter(el,opts){
  if(!el)return;
  const html=el.getAttribute('data-tw')||el.innerHTML;
  el.setAttribute('data-tw',html);
  const plain=html.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
  el.setAttribute('aria-label',el.getAttribute('aria-label')||plain);
  if(reducedFx()){el.innerHTML=html;return;}
  const tokens=[];html.replace(/<[^>]+>|[^<]/g,m=>tokens.push(m));
  const caret=document.createElement('span');caret.className='tw-caret';caret.setAttribute('aria-hidden','true');
  let i=0,buf='',n=0;
  const delay=(opts&&opts.delay)||(window.__FX_TW_DELAY||55);
  const freezeAt=window.__FX_TW_FREEZE_AT;
  const done=opts&&opts.done;
  (function tick(){
    if(i>=tokens.length){
      el.innerHTML=html;
      if(done)done();
      return;
    }
    const tok=tokens[i++];buf+=tok;
    if(tok.charAt(0)==='<'){tick();return;}
    n++;
    el.innerHTML=buf;el.appendChild(caret);
    if(freezeAt&&n>=freezeAt)return;
    setTimeout(tick,delay);
  })();
}
function countTo(el,to,dur){
  if(!el)return;
  const fmt=n=>Math.round(n).toLocaleString('zh-TW');
  const from=parseInt(String(el.textContent||'0').replace(/\D/g,''),10)||0;
  if(reducedFx()||from===to){el.textContent=fmt(to);return;}
  const t0=performance.now();dur=dur||300;
  (function step(t){
    const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=fmt(from+(to-from)*e);
    if(p<1)requestAnimationFrame(step);
  })(t0);
}
function showVisits(d){
  if(!d||typeof d.total!=='number'||d.total<=0)return;
  $$('[data-visit-wrap]').forEach(w=>{w.hidden=false;w.classList.add('is-ready');});
  $$('[data-visit-total]').forEach(el=>countTo(el,d.total,300));
}
function loadFocusVisits(){
  const demo=window.__FOCUS_PREVIEW_VISITS__;
  if(demo&&typeof demo.total==='number'){showVisits(demo);return;}
  const preview=!!window.FOCUS_PREVIEW;
  let last=0;try{last=parseInt(localStorage.getItem('focus_visit_ts')||'0',10);}catch(e){}
  const now=Date.now();
  const shouldPost=!preview&&(now-last>10*60*1000);
  const req=shouldPost
    ?fetch(API+'/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({site:'focus'})})
    :fetch(API+'/visit?site=focus');
  req.then(r=>{if(!r.ok)throw 0;if(shouldPost){try{localStorage.setItem('focus_visit_ts',String(now));}catch(e){}}return r.json();})
    .then(showVisits).catch(()=>{});
}

/* 啟動 */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.focus&&S.focus.endAt)tickLast=Date.now();});
$$('.page').forEach(p=>p.classList.remove('active'));
switchTab('today');
typewriter($('#homeTitle'));
loadFocusVisits();
setTimeout(placeSlider,100);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeSlider);
window.__focusApp={state:()=>S};
})();

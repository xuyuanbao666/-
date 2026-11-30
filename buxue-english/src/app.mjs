import {BUILTINS} from './words.mjs';
import {KEY,dayKey,shiftDay,normalize,fresh,validate,word,getProgress,grade,toggleStar,overview,queue,parseWords,mergeWords,exportWords,options} from './engine.mjs';
const $=s=>document.querySelector(s), root=$('#view'), toastEl=$('#toast');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const uid=()=> 'c-'+(crypto.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
let savedProblem='',timer,state=fresh(),session=null,editing='',pendingConfirm=null,installPrompt=null;
let cfg={mode:'flash',direction:'en',scope:'today',book:''}, lib={q:'',book:'',status:'all',limit:36};
let day=dayKey();
try{const raw=localStorage.getItem(KEY);if(raw)state=validate(JSON.parse(raw),BUILTINS);}
catch{savedProblem='旧存档无法读取或浏览器禁用了存储。未覆盖原始存档。可先在设置导出原始存档或修复存储权限。';}
const all=()=>[...BUILTINS,...state.custom], byId=id=>all().find(w=>w.id===id);
const route=()=>['home','learn','library','stats','settings'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
const modes={flash:'翻卡自评',spell:'拼写',choice:'四选一'};
const scopes={today:'到期 + 新词',due:'仅到期',new:'仅新词',wrong:'错词本',stars:'收藏夹',all:'不限'};
const ratings={again:['忘了','今天仍到期'],hard:['困难','短间隔'],good:['记得','正常间隔'],easy:['很熟','更长间隔']};
const today=()=>state.daily[day]??{ids:[],count:0,correct:0};
function toast(msg){clearTimeout(timer);toastEl.hidden=false;toastEl.textContent=msg;timer=setTimeout(()=>toastEl.hidden=true,3600);}
function save(next,explicit=false){
 if(savedProblem&&!explicit){toast('存档保护已启用，请先在设置处理。');return false;}
 try{localStorage.setItem(KEY,JSON.stringify(next));state=next;savedProblem='';return true;}
 catch{toast('无法保存：请检查浏览器存储权限或空间。');return false;}
}
function signalFocus(id){requestAnimationFrame(()=>document.getElementById(id)?.focus({preventScroll:true}));}
function selectOptions(obj,v){return Object.entries(obj).map(([k,n])=>'<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(n)+'</option>').join('');}
function books(){return Object.fromEntries([['','全部词书'],...[...new Set(all().map(w=>w.book))].sort((a,b)=>a.localeCompare(b,'zh-CN')).map(b=>[b,b])]);}
const metric=(v,n)=>'<div class="card metric"><b>'+esc(v)+'</b><span>'+esc(n)+'</span></div>';
const btn=(a,label,cls='',extra='')=>'<button type="button" class="btn '+cls+'" data-action="'+a+'" '+extra+'>'+label+'</button>';
const pagehead=(label,title,sub,right='')=>'<header class="pagehead"><div><p class="eyebrow">'+label+'</p><h1>'+title+'</h1><p class="sub">'+sub+'</p></div>'+right+'</header>';
const challengeHelp='<p class="muted"><kbd class="key">空格</kbd> 翻卡 <span aria-hidden="true"> · </span> <kbd class="key">1–4</kbd> 评分或选择</p>';
const art='<svg class="hero-art" aria-hidden="true" viewBox="0 0 520 260" preserveAspectRatio="xMaxYMid slice"><defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#bfe490" opacity=".45"/></pattern></defs><path fill="url(#dots)" d="M115 0h405v260H115z"/><circle cx="358" cy="151" r="103" fill="#35614d"/><path d="M298 74h133v135H298z" fill="#a2d7a0" transform="rotate(13 364 138)"/><path d="M259 63h139v141H259z" fill="#e4f1b8" transform="rotate(-12 329 134)"/><path d="M272 87h118v129H272z" fill="#cadf91" transform="rotate(-12 331 151)"/><text x="283" y="173" font-size="79" font-weight="800" font-family="Georgia" fill="#294c3c" transform="rotate(-12 320 147)">Aa</text><path d="M448 66l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#e9eac1"/></svg>';
function home(){
 const o=overview(state,all(),day),pct=Math.min(100,o.today/state.goal*100);
 const welcome=!state.onboard?'<section class="card"><h2>先定一个轻松的目标</h2><p class="muted">每日目标按不同单词计数，重复答题不会刷进度。</p><form id="welcome" class="row"><label class="field">每日单词目标<select name="goal">'+selectOptions({'5':'5 词','10':'10 词','15':'15 词','20':'20 词','30':'30 词'},String(state.goal))+'</select></label><button class="btn primary">保存目标</button></form></section>':'';
 return pagehead('词汇练习簿','今日学习','每天一点，不必一次记完。','<span class="badge">'+esc(day)+'</span>')+
 '<section class="hero">'+art+'<div><span class="chip">先复习，再学新词</span><h2>别死记，<br>把词变熟。</h2><p>'+ (o.due?'有 '+o.due+' 个词到期，可以先从它们开始。':'当前没有到期词，今天可以认识几个新词。')+'</p>'+btn('quick','开始今日练习','primary')+'</div></section>'+
 '<div class="grid metrics">'+metric(o.today+'/'+state.goal,'今日完成')+metric(o.due,'到期待复习')+metric(o.streak+' 天','连续学习')+metric(all().length,'可练词条')+'</div>'+
 '<div class="grid"><section class="card"><div class="row between"><h2>今日目标</h2><span class="bar-num">'+Math.round(pct)+'%</span></div><div class="meter" role="progressbar" aria-label="今日目标" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct)+'"><div style="width:'+pct+'%"></div></div><p class="muted">先把到期词复习一遍，再用余量学新词。</p></section><section class="card"><h2>按自己的方式记</h2><p class="muted">翻卡自评、听词和例句、选择题或拼写。答错的词可再单独练。</p><a class="btn small" href="#learn">选一种练法</a></section></div>'+welcome;
}
function learn(){
 const filters='<form id="setup" class="card"><h2>选择练习</h2><div class="formgrid"><label class="field">模式<select name="mode">'+selectOptions(modes,cfg.mode)+'</select></label><label class="field">题目方向<select name="direction" '+(cfg.mode==='spell'?'disabled':'')+'>'+selectOptions({en:'英文 → 中文',zh:'中文 → 英文'},cfg.direction)+'</select></label><label class="field">词条范围<select name="scope">'+selectOptions(scopes,cfg.scope)+'</select></label><label class="field span2">词书<select name="book">'+selectOptions(books(),cfg.book)+'</select></label><div class="field">操作<button class="btn primary">开始一组</button></div></div><p class="muted">一组至多 '+state.goal+' 个词；拼写固定为中文提示。答错的词会留在到期队列。</p></form>';
 if(!session)return pagehead('主动回想','练习','用简单的回想和自测代替反复浏览。')+filters;
 if(session.index>=session.ids.length)return pagehead('一组练完','练习小结','进度已记到当前浏览器。')+'<div class="grid metrics">'+metric(session.ids.length,'练习词数')+metric(session.correct,'答对 / 记住')+metric(session.ids.length-session.correct,'需要再记')+metric(Math.round(session.correct*100/session.ids.length)+'%','本组正确率')+'</div><section class="card"><h2>下一步</h2><p class="muted">忘记的词仍然到期，也可以从错词本重新练习。</p><div class="row">'+btn('againSet','按同样设置再选一组','primary')+btn('end','返回练习设置')+'<a class="btn" href="#stats">查看统计</a></div></section>';
 const w=byId(session.ids[session.index]);if(!w){session=null;return learn();}
 const p=getProgress(state,w.id), m=session.cfg.mode, en=m!=='spell'&&session.cfg.direction==='en';
 const question=en?w.en:w.zh, answer=en?w.zh:w.en, revealed=session.revealed, answered=session.answered;
 let content='<span class="badge">'+esc(w.book)+' · '+(session.index+1)+' / '+session.ids.length+'</span><h2 class="big">'+esc(question)+'</h2>';
 if(m==='flash'){
  content+='<div class="answer" aria-live="polite">'+(revealed?'<strong>'+esc(answer)+'</strong>'+(w.example?'<br><span lang="en">'+esc(w.example)+'</span>':''):'先回想意思，再翻卡。')+'</div>';
  content+='<div class="row">'+(revealed?'':btn('flip','显示答案','primary','id="flipBtn"'))+(en||revealed?btn('speak','发音','small','data-id="'+esc(w.id)+'"'):'')+btn('star',p.star?'取消收藏':'收藏','small','data-id="'+esc(w.id)+'" aria-pressed="'+p.star+'"')+'</div>';
  if(revealed)content+='<div class="rate" aria-label="记忆评分">'+Object.entries(ratings).map(([k,[n,d]],i)=>btn('rate','<span>'+(i+1)+' '+n+'</span><small>'+d+'</small>','', 'data-rate="'+k+'"'+(i===0?' id="firstRate"':''))).join('')+'</div>';
 }else if(!answered&&m==='spell'){
  content+='<form id="spellForm" class="row"><label class="field" style="flex:1">输入英文<input id="spellInput" name="spelling" required autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="120"></label><button class="btn primary">提交</button>'+btn('giveup','显示答案')+'</form>';
 }else if(!answered){
  content+='<div class="opts" aria-label="选择答案">'+session.opts.map((x,i)=>btn('pick',(i+1)+'. '+esc(x),'','data-index="'+i+'"')).join('')+'</div>';
 }else{
  content+='<div class="answer" aria-live="polite"><strong class="feedback '+(session.hit?'ok':'no')+'">'+(session.hit?'答对了':'记下这个词')+'</strong><br>'+esc(answer)+(w.example?'<br><span lang="en">'+esc(w.example)+'</span>':'')+'</div><div class="row">'+btn('nextQ','继续','primary','id="continueBtn"')+btn('speak','发音','small','data-id="'+esc(w.id)+'"')+'</div>';
 }
 return pagehead('主动回想','正在练习',esc(modes[m]),btn('end','结束本组','small'))+
  '<div class="meter" aria-hidden="true"><div style="width:'+Math.min(100,(session.index+(answered?1:0))/session.ids.length*100)+'%"></div></div><section class="card challenge" style="margin-top:12px">'+content+'</section>'+challengeHelp;
}
function makeSession(){const list=queue(state,all(),{...cfg,limit:state.goal},day);if(!list.length){session=null;render();toast('这个范围暂时没有可练的词。换个范围试试。');return;}
 session={ids:list.map(w=>w.id),cfg:{...cfg},index:0,correct:0,revealed:false,answered:false,hit:false,opts:[]};prepareQuestion();if(route()!=='learn')location.hash='learn';else render();if(cfg.mode==='spell')signalFocus('spellInput');
}
function prepareQuestion(){const s=session;if(!s)return;s.revealed=false;s.answered=false;s.hit=false;s.opts=[];const w=byId(s.ids[s.index]);if(w&&s.cfg.mode==='choice')s.opts=options(w,all(),s.cfg.direction==='en'?'zh':'en');}
function answer(hit){if(!session||session.answered)return;day=dayKey();const id=session.ids[session.index];if(!save(grade(state,id,hit?'good':'again',day)))return;session.answered=true;session.hit=hit;session.correct+=hit?1:0;render();signalFocus('continueBtn');}
function next(){if(!session)return;session.index++;prepareQuestion();render();if(session.cfg.mode==='spell')signalFocus('spellInput');}
function rate(r){if(!session?.revealed||!Object.hasOwn(ratings,r))return;day=dayKey();if(save(grade(state,session.ids[session.index],r,day))){session.correct+=r==='again'?0:1;next();}}
function filtered(){
 const q=normalize(lib.q);
 return all().filter(w=>{
   const p=getProgress(state,w.id);
   return (!lib.book||w.book===lib.book)&&(!q||[w.en,w.zh,w.example,w.book].some(v=>normalize(v).includes(q)))&&
   (lib.status==='all'||(lib.status==='stars'&&p.star)||(lib.status==='wrong'&&p.wrong)||(lib.status==='due'&&p.due&&p.due<=day)||(lib.status==='new'&&!p.seen)||(lib.status==='custom'&&w.id.startsWith('c-')));
 });
}
function rows(){
 const list=filtered(),total=list.length;
 const html=list.slice(0,lib.limit).map(w=>{
  const p=getProgress(state,w.id),a='data-id="'+esc(w.id)+'"';
  return '<article class="word"><div><strong lang="en">'+esc(w.en)+'</strong> <span class="meta">'+esc(w.pos)+'</span><p>'+esc(w.zh)+'</p>'+(w.example?'<p lang="en" class="muted">'+esc(w.example)+'</p>':'')+'<div class="meta">'+esc(w.book)+' · '+(p.due?'复习：'+esc(p.due):'未学习')+(p.wrong?' · 错词':'')+'</div></div><div class="row">'+btn('speak','发音','small',a)+btn('star',p.star?'已收藏':'收藏','small '+(p.star?'active':''),a+' aria-pressed="'+p.star+'"')+(w.id.startsWith('c-')?btn('edit','编辑','small',a)+btn('remove','删除','small danger',a):'')+'</div></article>';
 }).join('');
 return '<p class="muted" role="status">'+total+' 个匹配词条'+(total>lib.limit?' · 显示前 '+lib.limit+' 个':'')+'</p>'+ (html||'<div class="empty">没有匹配的词，试试清空筛选，或新建词条。</div>')+(total>lib.limit?btn('more','显示更多'):'');
}
function library(){
 const w=editing?byId(editing):null;
 return pagehead('查找与积累','词库','搜索英文、释义和例句，自建词书，整理错词与收藏。','<span class="badge">'+all().length+' 词</span>')+
 '<section class="card"><div class="row controls"><label class="field">搜索<input id="q" type="search" placeholder="单词、中文或例句" value="'+esc(lib.q)+'"></label><label class="field">词书<select id="libBook">'+selectOptions(books(),lib.book)+'</select></label><label class="field">状态<select id="libStatus">'+selectOptions({all:'全部',stars:'收藏',wrong:'错词',due:'到期',new:'未学',custom:'自定义'},lib.status)+'</select></label>'+btn('clearFilter','清空筛选','small')+'</div><div id="wordRows" class="list">'+rows()+'</div></section>'+
 '<section class="card" style="margin-top:14px" id="wordEditor"><h2>'+(w?'编辑自定义词条':'新增自定义词条')+'</h2><form id="addWord" class="formgrid"><label class="field">英文<input name="en" id="wordEn" required maxlength="100" value="'+esc(w?.en)+'"></label><label class="field">中文释义<input name="zh" required maxlength="180" value="'+esc(w?.zh)+'"></label><label class="field">词书<input name="book" maxlength="50" placeholder="自定义" value="'+esc(w?.book)+'"></label><label class="field">词性<input name="pos" maxlength="24" value="'+esc(w?.pos)+'"></label><label class="field span2">例句<input name="example" maxlength="420" value="'+esc(w?.example)+'"></label><div class="row wide"><button class="btn primary">'+(w?'保存编辑':'添加词条')+'</button>'+(w?btn('cancelEdit','取消编辑'):'')+'</div></form></section>';
}
function statistics(){
 const o=overview(state,all(),day),days=Array.from({length:7},(_,i)=>shiftDay(day,i-6)),max=Math.max(1,...days.map(k=>state.daily[k]?.ids.length??0));
 const chart=days.map(k=>{const n=state.daily[k]?.ids.length??0;return '<div class="chart-col"><b>'+n+'</b><div class="chart-bar"><i aria-hidden="true" style="height:'+ (n?Math.max(5,n/max*100):2)+'%"></i></div><time datetime="'+k+'">'+k.slice(5)+'</time></div>';}).join('');
 return pagehead('给进步一点证据','学习统计','学习轨迹只保存在本机。掌握词指复习间隔已达到 30 天。')+
 '<div class="grid metrics">'+metric(o.totalSeen,'累计学过')+metric(o.mastered,'已掌握')+metric(o.accuracy===null?'—':o.accuracy+'%','今日正确率')+metric(o.streak+' 天','连续学习')+'</div>'+
 '<section class="card"><h2>最近 7 天</h2><p class="muted">每日练过的不重复单词数</p><div class="chart">'+chart+'</div></section><div class="grid"><section class="card"><h2>错词 · '+o.wrong+'</h2><p class="muted">答错进入错词本，之后正常答对可退出。</p>'+btn('goWrong','查看错词')+'</section><section class="card"><h2>收藏 · '+o.stars+'</h2><p class="muted">收录你想额外练习的词。</p>'+btn('goStars','查看收藏')+'</section></div>';
}
function settings(){
 const offline=document.body.dataset.platform?'已安装在设备上，学习内容无需联网。各平台的存档彼此独立，可用 JSON 备份迁移。':location.protocol==='file:'?'当前以文件打开，建议使用本地服务器以获得完整的离线和安装功能。':'首次在线打开时会缓存应用；如浏览器支持，可通过浏览器菜单安装。';
 return pagehead('掌控自己的数据','设置','调整目标、管理词库、保存一份属于自己的备份。')+
 '<div class="grid"><section class="card"><h2>学习偏好</h2><form id="prefs"><label class="field">每日目标（1–100）<input type="number" name="goal" min="1" max="100" required value="'+state.goal+'"></label><label class="field">界面主题<select name="theme">'+selectOptions({auto:'跟随系统',light:'明亮',dark:'深色'},state.theme)+'</select></label><p><button class="btn primary">保存偏好</button></p></form></section><section class="card"><h2>安装与离线</h2><p class="muted">'+offline+'</p><p class="muted">发音依赖系统的英语语音；离线时仅系统已安装的语音可用。</p>'+(installPrompt?btn('install','安装应用','primary'):'')+'</section></div>'+
 '<section class="card"><h2>导入和导出词库</h2><p class="muted">UTF-8 的 CSV 或 TSV；前两列是英文和中文，随后可填词书、词性、例句。导入会去重，不改动已有练习记录。</p><div class="row">'+btn('wordsImport','导入 CSV／TSV','primary')+btn('wordsExport','导出词库 CSV')+btn('exampleCSV','下载示例')+'</div><details style="margin-top:12px"><summary>直接粘贴词库文本</summary><form id="pasteWords"><label class="field">CSV 或 TSV<textarea name="content" required maxlength="3000000" placeholder="en,zh,book,pos,example"></textarea></label><p><button class="btn primary">导入粘贴内容</button></p></form></details></section>'+
 '<section class="card" style="margin-top:14px"><h2>备份与恢复</h2><p class="muted">完整备份包含自定义词条、练习记录和偏好。换浏览器前请导出一份。恢复会替换该浏览器的存档，建议先导出当前备份。</p><div class="row">'+btn('saveBackup','导出完整备份','primary')+btn('loadBackup','恢复 JSON 备份')+(savedProblem?btn('rawBackup','导出原始存档'):'')+btn('reset','清空本地数据','danger')+'</div><input id="importFile" type="file" hidden></section>';
}
function updateTheme(){const d=state.theme==='auto'?matchMedia('(prefers-color-scheme: dark)').matches:state.theme==='dark';document.documentElement.dataset.theme=d?'dark':'light';}
function render(){
 day=dayKey();updateTheme();const p=route(),pages={home,learn,library,stats:statistics,settings};
 root.innerHTML=(savedProblem?'<p class="notice" role="alert">'+esc(savedProblem)+' <a href="#settings">打开设置</a></p>':'')+pages[p]();
 document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===p)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 $('#online').textContent=navigator.onLine?'无需登录':'当前离线';
}
function download(name,data,type='text/plain'){if(window.buxueNativeFiles?.save){window.buxueNativeFiles.save(name,data).catch(()=>toast('系统未能保存文件；请重试或使用网页端导出。'));return;}const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const confirmBox=$('#confirm');
function ask(title,body,handler,label='确认'){pendingConfirm=handler;confirmBox.returnValue='cancel';$('#confirm-title').textContent=title;$('#confirm-body').textContent=body;$('#confirm-action').textContent=label;confirmBox.showModal();}
confirmBox.addEventListener('close',()=>{const f=pendingConfirm;pendingConfirm=null;if(confirmBox.returnValue==='confirm'&&f)f();});
function speak(w){
 if(w&&window.buxueNativeFiles?.speak){window.buxueNativeFiles.speak(w.en).catch(()=>toast('当前设备未能发音，请检查英语语音。'));return;}
 if(!w||!('speechSynthesis' in window)){toast('这个浏览器不支持系统发音。');return;}
 const voices=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
 const available=voices.filter(v=>v.localService);
 if(!navigator.onLine&&!available.length){toast('离线时没有可用的本地英语语音。');return;}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w.en);u.lang='en-US';u.rate=.88;
 const voice=available.find(v=>v.lang==='en-US')??available[0];if(voice)u.voice=voice;
 u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')toast('系统未能发音，请检查英语语音设置。');};speechSynthesis.speak(u);
}
function openImport(kind){const input=$('#importFile');if(!input)return;input.value='';input.accept=kind==='words'?'.csv,.tsv,.txt,text/csv,text/tab-separated-values':'.json,application/json';input.dataset.kind=kind;input.click();}
function addImported(raw){
 const parsed=parseWords(raw);const result=mergeWords(state,all(),parsed.items,uid);
 if(save(result.state)){render();toast('新增 '+result.added+' 条；重复 '+result.skipped+' 条；无效 '+parsed.bad+' 条。');}
}
async function importFile(file,kind){
 if(!file)return;
 if(file.size>3_000_000){toast('请选择不超过 3 MB 的文件。');return;}
 try{
  const raw=await file.text();
  if(kind==='words'){
   addImported(raw);
  }else{
   const clean=validate(JSON.parse(raw),BUILTINS);
   ask('恢复这份备份？','将替换当前学习记录和词库；文件包含 '+clean.custom.length+' 条自定义词。',()=>{if(save(clean,true)){session=null;editing='';lib={q:'',book:'',status:'all',limit:36};render();toast('已恢复备份。');}},'恢复');
  }
 }catch(e){toast('无法导入：'+(e.message||'文件格式不受支持'));}
}
function setLibrary(scope){lib={q:'',book:'',status:scope,limit:36};if(route()!=='library')location.hash='library';else render();}
root.addEventListener('input',e=>{if(e.target.id==='q'){lib.q=e.target.value;lib.limit=36;$('#wordRows').innerHTML=rows();}});
root.addEventListener('change',e=>{
 const el=e.target;if(el.id==='libBook'||el.id==='libStatus'){lib[el.id==='libBook'?'book':'status']=el.value;lib.limit=36;$('#wordRows').innerHTML=rows();}
 if(el.closest('#setup')){cfg[el.name]=el.value;if(el.name==='mode')el.form.elements.direction.disabled=el.value==='spell';}
 if(el.id==='importFile')importFile(el.files?.[0],el.dataset.kind);
});
root.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f));
 if(f.id==='setup'){cfg={...cfg,...o};makeSession();}
 if(f.id==='spellForm'){const w=byId(session?.ids[session.index]);if(w)answer(normalize(o.spelling)===normalize(w.en));}
 if(f.id==='welcome'||f.id==='prefs'){
  const goal=Number(o.goal),theme=o.theme??state.theme;
  if(Number.isInteger(goal)&&goal>=1&&goal<=100&&save({...state,goal,theme,onboard:true})){render();toast('偏好已保存。');}
 }
 if(f.id==='pasteWords')try{addImported(o.content);}catch(err){toast('无法导入：'+err.message);}
 if(f.id==='addWord')try{
  if(editing){const id=editing,v=word(o,id);if(all().some(w=>w.id!==id&&normalize(w.en)===normalize(v.en)&&normalize(w.zh)===normalize(v.zh)&&normalize(w.book)===normalize(v.book)))throw Error('同词书已有同一词条');
   if(save({...state,custom:state.custom.map(w=>w.id===id?v:w)})){editing='';render();toast('词条已更新。');}}
  else{const out=mergeWords(state,all(),[word(o,'')],uid);if(!out.added)throw Error('同词书已有同一词条');if(save(out.state)){lib={q:'',book:'',status:'custom',limit:36};render();toast('已添加词条。');}}
 }catch(err){toast(err.message);}
});
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const k=b.dataset.action,w=b.dataset.id?byId(b.dataset.id):null;
 if(k==='quick'){cfg={mode:'flash',direction:'en',scope:'today',book:''};makeSession();}
 if(k==='againSet')makeSession();
 if(k==='end'){session=null;render();}
 if(k==='flip'&&session){session.revealed=true;render();signalFocus('firstRate');}
 if(k==='rate')rate(b.dataset.rate);
 if(k==='giveup')answer(false);
 if(k==='nextQ'&&session?.answered)next();
 if(k==='pick'&&session&&!session.answered){const cur=byId(session.ids[session.index]);if(cur)answer(normalize(session.opts[Number(b.dataset.index)])===normalize(cur[session.cfg.direction==='en'?'zh':'en']));}
 if(k==='speak')speak(w);
 if(k==='star'&&w&&save(toggleStar(state,w.id))){if(route()==='library')$('#wordRows').innerHTML=rows();else render();toast(getProgress(state,w.id).star?'已收藏。':'已取消收藏。');}
 if(k==='goWrong')setLibrary('wrong');if(k==='goStars')setLibrary('stars');
 if(k==='clearFilter')setLibrary('all');
 if(k==='more'){lib.limit+=36;$('#wordRows').innerHTML=rows();}
 if(k==='edit'&&w?.id.startsWith('c-')){editing=w.id;render();$('#wordEditor').scrollIntoView({block:'nearest'});signalFocus('wordEn');}
 if(k==='cancelEdit'){editing='';render();}
 if(k==='remove'&&w?.id.startsWith('c-'))ask('删除 '+w.en+'？','这个词和对应的复习记录会从词库中删除。',()=>{const progress={...state.progress};delete progress[w.id];const daily=Object.fromEntries(Object.entries(state.daily).map(([k,v])=>[k,{...v,ids:v.ids.filter(id=>id!==w.id)}]));if(save({...state,progress,daily,custom:state.custom.filter(t=>t.id!==w.id)})){if(editing===w.id)editing='';session=null;render();toast('已删除词条。');}},'删除');
 if(k==='wordsImport')openImport('words');
 if(k==='loadBackup')openImport('backup');
 if(k==='wordsExport')download('不学英语-词库.csv',exportWords(all()),'text/csv;charset=utf-8');
 if(k==='exampleCSV')download('词库导入示例.csv',exportWords([{en:'make time',zh:'腾出时间',book:'我的短语',pos:'phr.',example:'I make time for reading on Sundays.'}]),'text/csv;charset=utf-8');
 if(k==='saveBackup')download('不学英语-备份-'+day+'.json',JSON.stringify(state,null,2),'application/json');
 if(k==='rawBackup')try{const raw=localStorage.getItem(KEY);if(raw===null)toast('未找到可导出的原始存档。');else download('不学英语-原始存档.json',raw,'application/json');}catch{toast('浏览器未允许读取原始存档。');}
 if(k==='reset')ask('清空当前浏览器的数据？','自定义词、设置和学习记录都会清空，内置词书会保留。建议先备份。',()=>{if(save(fresh(),true)){session=null;editing='';lib={q:'',book:'',status:'all',limit:36};render();toast('已清空本地数据。');}},'清空');
 if(k==='install'&&installPrompt){installPrompt.prompt();installPrompt.userChoice.finally(()=>{installPrompt=null;render();});}
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||route()!=='learn'||!session||confirmBox.open||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(session.cfg.mode==='flash'){
  if(e.code==='Space'&&!session.revealed&&!e.target.closest('button,a')){e.preventDefault();session.revealed=true;render();signalFocus('firstRate');}
  if(session.revealed&&/^[1-4]$/.test(e.key)){e.preventDefault();rate(Object.keys(ratings)[Number(e.key)-1]);}
 }else if(session.cfg.mode==='choice'&&!session.answered&&/^[1-4]$/.test(e.key)){root.querySelector('[data-index="'+(Number(e.key)-1)+'"]')?.click();}
});
window.addEventListener('hashchange',()=>{render();root.focus({preventScroll:true});window.scrollTo({top:0});});
window.addEventListener('storage',e=>{if(e.key===KEY&&!savedProblem){try{state=e.newValue?validate(JSON.parse(e.newValue),BUILTINS):fresh();session=null;editing='';render();toast('已载入另一个标签页保存的进度。');}catch{toast('另一标签页的存档无效，未覆盖当前数据。');}}});
window.addEventListener('online',render);window.addEventListener('offline',render);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(route()==='settings')render();});
window.addEventListener('appinstalled',()=>{installPrompt=null;if(route()==='settings')render();});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',updateTheme);
if(!document.body.dataset.platform&&'serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();

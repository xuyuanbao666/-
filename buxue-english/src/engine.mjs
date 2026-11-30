export const SCHEMA=1, KEY='buxue-english.v1';
const DAY=86400000;
export const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function shiftDay(k,n){const d=new Date(k+'T00:00:00Z');return new Date(d.getTime()+n*DAY).toISOString().slice(0,10);}
export const validDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
export const normalize=s=>String(s??'').normalize('NFKC').trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ').toLowerCase();
export const fresh=()=>({schema:SCHEMA,goal:15,theme:'auto',onboard:false,custom:[],progress:{},daily:{}});
const num=(v,min,max,d=min)=>Number.isInteger(v)?Math.max(min,Math.min(max,v)):d;
export function word(w,id){
 const clean=(v,max)=>String(v??'').replace(/[\u0000-\u0008\u000b-\u001f]/g,'').trim().slice(0,max);
 const x={id,en:clean(w.en,100),zh:clean(w.zh,180),pos:clean(w.pos,24),example:clean(w.example,420),book:clean(w.book,50)||'自定义'};
 if(!x.en||!x.zh)throw Error('英文和中文释义不能为空');
 return x;
}
const safeId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
export function validate(raw,builtins=[]){
 if(!raw||raw.schema!==SCHEMA||!Array.isArray(raw.custom)||raw.custom.length>10000||
    !raw.progress||typeof raw.progress!=='object'||Array.isArray(raw.progress)||!raw.daily||typeof raw.daily!=='object'||Array.isArray(raw.daily))throw Error('不是受支持的《不学英语》存档');
 const out=fresh();out.goal=num(raw.goal,1,100,15);out.theme=['auto','light','dark'].includes(raw.theme)?raw.theme:'auto';out.onboard=raw.onboard===true;
 const used=new Set(builtins.map(w=>w.id));
 for(const w of raw.custom){if(!w||!safeId(w.id)||!w.id.startsWith('c-')||used.has(w.id))throw Error('自定义词条编号重复或无效');out.custom.push(word(w,w.id));used.add(w.id);}
 for(const [id,p] of Object.entries(raw.progress)){if(!used.has(id)||!p||typeof p!=='object')continue;out.progress[id]={box:num(p.box,0,6),due:validDay(p.due)?p.due:null,seen:num(p.seen,0,1000000),misses:num(p.misses,0,1000000),wrong:p.wrong===true,star:p.star===true};}
 for(const [k,p] of Object.entries(raw.daily)){if(validDay(k)&&p&&typeof p==='object'){const ids=Array.isArray(p.ids)?p.ids.filter(x=>used.has(x)):[];const count=num(p.count,0,1000000);out.daily[k]={ids:[...new Set(ids)],count,correct:num(p.correct,0,count)};}}
 return out;
}
export function getProgress(s,id){return s.progress[id]??{box:0,due:null,seen:0,misses:0,wrong:false,star:false};}
export const intervals=[0,1,3,7,14,30,60];
export function grade(s,id,rating,day=dayKey()){
 if(!['again','hard','good','easy'].includes(rating)||!safeId(id)||!validDay(day))throw Error('评分参数无效');
 const prev=getProgress(s,id);const box=rating==='again'?0:rating==='hard'?Math.max(1,prev.box-1):rating==='good'?Math.min(6,prev.box+1):Math.min(6,prev.box+2);
 const due=shiftDay(day,intervals[box]);const entry={...prev,box,due,seen:prev.seen+1,misses:prev.misses+(rating==='again'?1:0),wrong:rating==='again'||(rating==='hard'&&prev.wrong)};
 const today=s.daily[day]??{ids:[],count:0,correct:0};
 return {...s,progress:{...s.progress,[id]:entry},daily:{...s.daily,[day]:{ids:today.ids.includes(id)?today.ids:[...today.ids,id],count:today.count+1,correct:today.correct+(rating==='again'?0:1)}}};
}
export function toggleStar(s,id){return {...s,progress:{...s.progress,[id]:{...getProgress(s,id),star:!getProgress(s,id).star}}};}
export function overview(s,words,day=dayKey()){
 let due=0,totalSeen=0,mastered=0,wrong=0,stars=0;
 for(const w of words){const p=getProgress(s,w.id);if(p.due&&p.due<=day)due++;if(p.seen>0)totalSeen++;if(p.box>=5)mastered++;if(p.wrong)wrong++;if(p.star)stars++;}
 let streak=0,k=s.daily[day]?.count?day:shiftDay(day,-1);while(s.daily[k]?.count){streak++;k=shiftDay(k,-1);}
 return {due,totalSeen,mastered,wrong,stars,streak,today:s.daily[day]?.ids.length??0,accuracy:s.daily[day]?.count?Math.round(s.daily[day].correct*100/s.daily[day].count):null};
}
export function queue(s,words,filter={},day=dayKey()){
 let list=words.filter(w=>{
  const p=getProgress(s,w.id);
  return (!filter.book||w.book===filter.book)&&
  (filter.scope==='all'||(filter.scope==='wrong'&&p.wrong)||(filter.scope==='stars'&&p.star)||(filter.scope==='due'&&!!p.due&&p.due<=day)||(filter.scope==='new'&&!p.seen)||(filter.scope==='today'&&(!p.seen||(p.due&&p.due<=day))));
 });
 const pos=w=>{const p=getProgress(s,w.id);return p.due&&p.due<=day?0:!p.seen?1:2;};
 return list.sort((a,b)=>pos(a)-pos(b)||(getProgress(s,a.id).due??'').localeCompare(getProgress(s,b.id).due??'')).slice(0,num(filter.limit,1,100,15));
}
export function parseDelimited(input,sep){
 if(typeof input!=='string'||input.length>3000000)throw Error('文件超过 3 MB 文本限制');
 const source=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 sep=sep??(source.split('\n').find(l=>l.trim())?.includes('\t')?'\t':',');
 const rows=[];let row=[],cell='',quoted=false,ended=false;
 for(let i=0;i<source.length;i++){
  const c=source[i];
  if(quoted){if(c==='"'){if(source[i+1]==='"'){cell+='"';i++;}else{quoted=false;ended=true;}}else cell+=c;continue;}
  if(c===sep||c==='\n'){row.push(cell);cell='';ended=false;if(c==='\n'){if(row.some(x=>x.trim()))rows.push(row);row=[];}continue;}
  if(ended){if(c===' ')continue;throw Error('引号结束后应为分隔符');}
  if(c==='"'&&cell===''){quoted=true;continue;}cell+=c;
 }
 if(quoted)throw Error('引号未闭合');
 row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 return rows;
}
export function parseWords(input){
 const rows=parseDelimited(input);
 if(!rows.length)throw Error('文件没有词条');
 if(['en','word','英文','单词'].includes(normalize(rows[0][0]))&&['zh','meaning','中文','释义'].includes(normalize(rows[0][1])))rows.shift();
 if(rows.length>10000)throw Error('单次最多导入 10000 条');
 const items=[];let bad=0;
 for(const [en,zh,book,pos,example] of rows){try{items.push(word({en,zh,book,pos,example},''));}catch{bad++;}}
 if(!items.length)throw Error('没有有效词条：每行至少需要英文和中文');
 return {items,bad};
}
export function mergeWords(state,existing,items,makeId){
 const used=new Set(existing.map(w=>normalize(w.en)+'\0'+normalize(w.zh)+'\0'+normalize(w.book)));
 const ids=new Set(existing.map(w=>w.id));const added=[];let skipped=0;
 for(const x of items){const key=normalize(x.en)+'\0'+normalize(x.zh)+'\0'+normalize(x.book);if(used.has(key)){skipped++;continue;}
  if(state.custom.length+added.length>=10000)throw Error('自定义词条上限为 10000 条');
  const id=makeId();if(!safeId(id)||!id.startsWith('c-')||ids.has(id))throw Error('词条编号冲突，请重试');
  added.push(word(x,id));ids.add(id);used.add(key);}
 return {state:{...state,custom:[...state.custom,...added]},added:added.length,skipped};
}
export function exportWords(words){
 const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';return '\uFEFFen,zh,book,pos,example\r\n'+words.map(w=>[w.en,w.zh,w.book,w.pos,w.example].map(quote).join(',')).join('\r\n');
}
export function shuffled(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function options(w,words,key='zh',rng=Math.random){
 const unique=new Set([normalize(w[key])]);const other=[];for(const x of shuffled(words,rng)){const value=normalize(x[key]);if(!value||unique.has(value))continue;unique.add(value);other.push(x[key]);if(other.length===3)break;}
 return shuffled([w[key],...other],rng);
}

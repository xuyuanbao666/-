import assert from 'node:assert/strict';
import test from 'node:test';
import {BUILTINS} from '../src/words.mjs';
import {dayKey,shiftDay,validDay,normalize,fresh,validate,grade,getProgress,overview,queue,parseDelimited,parseWords,mergeWords,exportWords,options,toggleStar} from '../src/engine.mjs';
const d='2026-11-30',w=BUILTINS[0];
test('120 original words, 6 books, unique stable IDs and complete examples',()=>{
 assert.equal(BUILTINS.length,120);assert.equal(new Set(BUILTINS.map(w=>w.book)).size,6);
 assert.equal(new Set(BUILTINS.map(w=>w.id)).size,120);
 assert.ok(BUILTINS.every(w=>w.en&&w.zh&&w.pos&&w.example));
});
test('local date and calendar arithmetic including leap day and rollover',()=>{
 assert.equal(dayKey(new Date(2026,10,30,23,59)),d);
 assert.equal(shiftDay(d,1),'2026-12-01');assert.equal(shiftDay('2024-02-28',1),'2024-02-29');
 assert.equal(validDay('2025-02-29'),false);
});
test('retains a wrong word today, and known answer schedules it for tomorrow',()=>{
 let s=grade(fresh(),w.id,'again',d);
 assert.deepEqual(getProgress(s,w.id),{box:0,due:d,seen:1,misses:1,wrong:true,star:false});
 s=grade(s,w.id,'good',d);assert.equal(s.progress[w.id].due,'2026-12-01');assert.equal(s.progress[w.id].wrong,false);
 assert.equal(overview(s,BUILTINS,d).today,1);assert.equal(overview(s,BUILTINS,d).accuracy,50);
});
test('easy and difficult ratings change intervals and never exceed the last box',()=>{
 let s=grade(fresh(),w.id,'easy',d);assert.equal(s.progress[w.id].due,'2026-12-03');
 for(let i=0;i<5;i++)s=grade(s,w.id,'easy',d);
 assert.equal(s.progress[w.id].box,6);
 s=grade(s,w.id,'hard',d);assert.equal(s.progress[w.id].box,5);
});
test('daily queue prioritizes due cards and excludes future cards',()=>{
 let s=grade(fresh(),BUILTINS[5].id,'again',d);s=grade(s,w.id,'good',d);
 assert.equal(queue(s,BUILTINS,{scope:'today',limit:3},d)[0].id,BUILTINS[5].id);
 assert.ok(!queue(s,BUILTINS,{scope:'today',limit:100},d).some(t=>t.id===w.id));
 assert.equal(queue(s,BUILTINS,{scope:'due',limit:10},'2026-12-01').length,2);
 assert.equal(queue(s,BUILTINS,{scope:'wrong',limit:10},d).length,1);
});
test('favorites work without making a word studied; streak counts real consecutive days',()=>{
 const s=grade(grade(toggleStar(fresh(),w.id),BUILTINS[1].id,'good','2026-11-29'),BUILTINS[2].id,'good',d);
 assert.equal(queue(s,BUILTINS,{scope:'stars'},d)[0].id,w.id);
 assert.equal(overview(s,BUILTINS,d).streak,2);
 assert.equal(overview(s,BUILTINS,'2026-12-02').streak,0);
 assert.equal(overview(s,BUILTINS,d).totalSeen,2);
});
test('CSV accepts quotes, commas, line breaks, BOM and CRLF; TSV works',()=>{
 const {items,bad}=parseWords('\uFEFFen,zh,book,pos,example\r\nmake time,腾出时间,D,phr.,"I said ""yes"", then left."\r\nmissing,\r\n');
 assert.equal(items[0].example,'I said "yes", then left.');assert.equal(bad,1);
 assert.deepEqual(parseDelimited('a\tb\nc\td'),[['a','b'],['c','d']]);
 assert.equal(parseDelimited('a,"line 1\nline 2"')[0][1],'line 1\nline 2');
 assert.throws(()=>parseWords('cat,"no end'),/未闭合/);
});
test('CSV round trip and import dedupe leave existing progress intact',()=>{
 const rows=parseWords(exportWords([w])).items;
 assert.deepEqual(rows[0],{...w,id:''});
 const s=grade(fresh(),w.id,'good',d);
 const out=mergeWords(s,BUILTINS,[w,{...w,book:'新词书'},{...w,book:'新词书'}],()=> 'c-1');
 assert.equal(out.added,1);assert.equal(out.skipped,2);assert.deepEqual(out.state.progress,s.progress);
});
test('backup round trip and invalid, duplicate, or unknown data handling',()=>{
 let s=mergeWords(fresh(),BUILTINS,[{en:'plan ahead',zh:'提前计划',book:'自定义'}],()=> 'c-one').state;
 s=grade(s,'c-one','again',d);s=toggleStar(s,'c-one');
 assert.deepEqual(validate(JSON.parse(JSON.stringify(s)),BUILTINS),s);
 assert.throws(()=>validate({...s,schema:9},BUILTINS),/不.*支持/);
 assert.throws(()=>validate({...s,custom:[s.custom[0],s.custom[0]]},BUILTINS),/重复/);
 assert.equal(Object.hasOwn(validate({...s,progress:{fake:{seen:9}}},BUILTINS).progress,'fake'),false);
});
test('spell normalization and choices include the correct distinct answer',()=>{
 assert.equal(normalize('  IT’S   NICE '),"it's nice");
 for(const key of ['en','zh']){
  const o=options(w,BUILTINS,key,()=>.31);assert.equal(o.length,4);assert.equal(new Set(o.map(normalize)).size,4);assert.ok(o.includes(w[key]));
 }
});

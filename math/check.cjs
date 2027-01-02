// Run with Node from any directory. No browser, account or external package needed.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
global.window=global;
const index=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,name] of index.matchAll(/<script defer src="([^"?]+)/g)){
  if(name!=='../app.js')require(path.resolve(__dirname,name));
}
const {bank,chapters,session,sample,fmt}=G2;
const {normalize,isCorrect,summarize}=MathQuiz;
const readback=s=>session.restore(JSON.parse(JSON.stringify(s)));
assert.deepEqual(chapters.map(c=>c.lessons.length),[9,8,7,8,10,9]);
assert.equal(bank.size,255);
assert.equal(new Set([...bank.values()].map(q=>q.prompt)).size,bank.size);
for(const q of MathQuiz.questions)assert.equal(bank.get(q.id).answer,q.answer);
let illustrated=0,choices=0;
for(const c of chapters){
  for(const l of c.lessons){
    assert.ok(l.title&&l.tip&&l.example);
    assert.equal(l.items.length,5);
    for(const q of l.items){
      assert.equal(q.chapter,c.id);
      assert.equal(q.lesson,l.number);
      assert.ok(q.prompt&&q.hint&&q.answer&&q.explanation);
      for(const s of [l.tip,l.example,q.prompt,q.hint,q.answer,q.explanation,...(q.options||[])]){
        assert.doesNotMatch(fmt(s),/\[\[|\]\]|undefined|NaN/);
      }
      if(q.visual){
        assert.match(q.visual,/aria-label=/);
        assert.doesNotMatch(q.visual,/NaN|undefined/);
        illustrated++;
      }
      assert.ok(isCorrect(q,q.answer));
      if(q.options){
        assert.ok(q.options.length>=2);
        assert.equal(q.options.length,new Set(q.options.map(normalize)).size);
        assert.equal(q.options.filter(v=>isCorrect(q,v)).length,1);
        choices++;
      }else{
        assert.match(q.answer,/^[٠-٩]{1,3}$/);
        assert.ok(isCorrect(q,normalize(q.answer)));
        for(const s of ['', ' ', '-1', '1.2', '۱۲x','9999'])assert.equal(isCorrect(q,s),false);
      }
    }
    const s=session.build('practice',[c.id],5,l.number);
    assert.equal(s.ids.length,5);
    assert.ok(s.ids.every(id=>bank.get(id).lesson===l.number));
    const a=bank.get(s.ids[0]).answer;
    assert.ok(session.record(s,a));
    assert.equal(session.record(s,a),false);
    assert.deepEqual(readback(s),s);
  }
}
// All nonempty chapter selections at every available length, with several reproducible draws.
let seed=112233;
const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
let trials=0;
for(let mask=1;mask<64;mask++){
  const cs=chapters.filter(c=>mask&(1<<(c.id-1)));
  const ids=cs.map(c=>c.id),lessons=cs.reduce((n,c)=>n+c.count,0);
  const lengths=ids.length===1?[5,10,20,lessons*5]:[10,20,lessons];
  for(const n of lengths){
    for(let pass=0;pass<30;pass++){
      const items=sample(ids,n,rng);
      assert.equal(items.length,n);
      assert.equal(new Set(items.map(q=>q.id)).size,n);
      assert.deepEqual(session.idsFor(items),ids);
      assert.equal(new Set(items.map(q=>[q.chapter,q.lesson].join('/'))).size,Math.min(lessons,n));
      if(n<lessons){
        const sizes=ids.map(id=>items.filter(q=>q.chapter===id).length);
        if(Math.min(...cs.map(c=>c.count))>=Math.floor(n/ids.length))assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
      }
      trials++;
    }
    let s=session.fresh('exam',sample(ids,n,rng),ids);
    const items=s.ids.map(id=>bank.get(id));
    for(const [i,q] of items.entries()){
      assert.equal(s.index,i);
      assert.equal(session.record(s,''),false);
      const wrong=q.options?q.options.find(o=>o!==q.answer):'999';
      assert.ok(session.record(s,wrong));
      if(i%3!==0)assert.ok(session.record(s,q.answer));
      session.advance(s);
      s=readback(s);
      assert.ok(s);
    }
    assert.ok(s.complete);
    const report=summarize(s.responses,items);
    assert.equal(report.total,n);
    assert.equal(report.correct,n-Math.ceil(n/3));
    assert.deepEqual(report.chapters.map(c=>c.chapter),ids);
    assert.equal(report.chapters.reduce((n,c)=>n+c.correct,0),report.correct);
    assert.equal(report.chapters.reduce((n,c)=>n+c.total,0),n);
    assert.equal(session.record(s,items.at(-1).answer),false);
  }
}
const legacy={version:1,index:1,complete:false,responses:{1:{value:'٣٢',hint:true}},hints:{1:true}};
assert.equal(readback(legacy).ids.length,20);
assert.equal(readback(legacy).responses[1].value,'٣٢');
assert.equal(readback({...legacy,complete:true}),null);
assert.equal(readback({...legacy,index:22}),null);
assert.equal(readback({...legacy,responses:{1:{value:'bad',hint:false}}}),null);
assert.equal(readback({...readback(legacy),scope:[5]}),null);
console.log({lessons:chapters.reduce((n,c)=>n+c.count,0),questions:bank.size,choices,illustrated,trials});
// The first slot must be the first operand in RTL, never a character reversal.
function slots(raw){
  const html=fmt(raw);
  assert.match(html,/class="equation" dir="rtl" role="math"/);
  return [...html.matchAll(/<bdi dir="ltr">(.+?)<\/bdi>/g)].map(m=>m[1]);
}
assert.deepEqual(slots('[[٩ − ٣ = ٦]]'),['٩','−','٣','=','٦']);
assert.deepEqual(slots('[[١٢ − ٣ = ٩]]'),['١٢','−','٣','=','٩']);
assert.deepEqual(slots('[[□ − ١٧ = ٢٣]]'),['□','−','١٧','=','٢٣']);
assert.deepEqual(slots('[[١٥ − ٨ = □]]'),['١٥','−','٨','=','□']);
assert.deepEqual(slots('[[٣٨ < ٨٣]]'),['٣٨','&gt;','٨٣']);
assert.deepEqual(slots('[[٥٣ > ٣٥]]'),['٥٣','&lt;','٣٥']);
assert.deepEqual(slots('[[<]]'),['&gt;']);
assert.deepEqual(slots('[[>]]'),['&lt;']);
assert.deepEqual(slots(bank.get(6).answer),['٣٥','←','٥٣','←','٦٢']);
assert.match(bank.get(8).visual,/←/);
assert.match(G2.column([80,26],'−'),/<span>−<\/span><span>٦<\/span><span>٢<\/span>/);
const family=bank.get('3.7.1');
assert.ok(isCorrect(family,'[[١٢ − ٣ = ٩]]'));
assert.ok(!isCorrect(family,'[[٩ − ٣ = ٦]]'));
assert.equal(fmt('54'),'٥٤');
let checked=0;
const texts=chapters.flatMap(c=>c.lessons.flatMap(l=>[l.tip,l.example,...l.items.flatMap(q=>[q.prompt,q.hint,q.answer,q.explanation,...(q.options||[])])]));
for(const text of texts){
  for(const [expr,raw] of text.matchAll(/\[\[(.*?)\]\]/g)){
    const tokens=raw.split(/\s+/);
    assert.deepEqual(slots(expr),tokens.map(p=>p==='<'?'&gt;':p==='>'?'&lt;':p));
    checked++;
  }
}
console.log('RTL expressions checked:',checked);

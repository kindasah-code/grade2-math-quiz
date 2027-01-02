(function(G2){
  'use strict';
  const {bank,shuffle,sample,chapters}=G2;
  const {normalize,questions}=window.MathQuiz;
  const idsFor=items=>[...new Set(items.map(q=>q.chapter))].sort((a,b)=>a-b);
  function fresh(mode,items,scope,lesson=null){
    return {
      version:2,mode,scope,lesson,ids:items.map(q=>q.id),index:0,complete:false,
      orders:items.map(q=>shuffle((q.options||[]).map((_,i)=>i))),
      responses:{},hints:{},draft:''
    };
  }
  function build(mode,scope,n,lesson=null){
    const items=lesson?shuffle(chapters[scope[0]-1].lessons[lesson-1].items):sample(scope,n);
    return fresh(mode,items,scope,lesson);
  }
  function validate(q,value) {
    return typeof value==='string'&&(q.options?q.options.includes(value):/^\d{1,3}$/.test(normalize(value)));
  }
  function restore(s){
    if(!s||typeof s!=='object')return null;
    if(s.version===1){
      const items=questions.map(q=>bank.get(q.id));
      s={...fresh('practice',items,[1,2]),responses:s.responses,hints:s.hints,index:s.index,complete:s.complete};
    }
    if(s.version!==2||!['practice','exam','review'].includes(s.mode)||!Array.isArray(s.ids)||!s.ids.length||
       !Number.isInteger(s.index)||s.index<0||s.index>=s.ids.length||typeof s.complete!=='boolean'||
       new Set(s.ids).size!==s.ids.length||s.ids.some(id=>!bank.has(id))||
       !Array.isArray(s.orders)||s.orders.length!==s.ids.length||
       !s.responses||typeof s.responses!=='object'||!s.hints||typeof s.hints!=='object'||
       typeof s.draft!=='string'||s.draft.length>150)return null;
    const items=s.ids.map(id=>bank.get(id));
    if(JSON.stringify(s.scope)!==JSON.stringify(idsFor(items)))return null;
    if(s.lesson!==null&&(s.scope.length!==1||items.some(q=>q.lesson!==s.lesson)))return null;
    for(const [i,q] of items.entries()){
      const r=s.responses[q.id],order=s.orders[i];
      if(!Array.isArray(order)||order.length!==(q.options?.length||0)||new Set(order).size!==order.length||
         order.some(k=>!Number.isInteger(k)||k<0||k>=order.length))return null;
      if((s.complete||i<s.index)&&!r)return null;
      if(r&&(!validate(q,r.value)||typeof r.hint!=='boolean'))return null;
      if(s.mode==='exam'&&(s.hints[q.id]||r?.hint))return null;
    }
    return s;
  }
  // A practice answer is final once checked. In exams, edits are allowed up to submission.
  function record(s,value){
    const q=bank.get(s.ids[s.index]);
    if(s.complete||!validate(q,value)||(s.mode!=='exam'&&s.responses[q.id]))return false;
    s.responses[q.id]={value,hint:!!s.hints[q.id]};
    s.draft='';
    return true;
  }
  function advance(s){
    if(s.complete||!s.responses[s.ids[s.index]])return;
    s.draft='';
    if(s.index===s.ids.length-1)s.complete=s.ids.every(id=>s.responses[id]);
    else s.index++;
  }
  G2.session={fresh,build,restore,record,advance,idsFor,validate};
})(window.G2);

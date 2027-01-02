(function(root) {
  'use strict';
  const {questions:original}=root.MathQuiz;
  const arabic=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // In Arabic the first operand sits on the right. Each whole numeral occupies
  // one slot, so neither a two-digit number nor a blank can change places.
  const spoken={'+':'زائد','−':'ناقص','=':'يساوي','<':'أصغر من','>':'أكبر من','□':'فراغ','؟':'كم','←':'ثم'};
  function equation(text){
    const parts=arabic(text).trim().split(/\s+/);
    const label=parts.map(p=>spoken[p]||p).join(' ');
    const slots=parts.map(p=>{
      // Mirror the comparison glyph once, also when it is the whole choice.
      const glyph=p==='<'?'>':p==='>'?'<':p;
      return `<bdi dir="ltr">${esc(glyph)}</bdi>`;
    });
    return `<span class="equation" dir="rtl" role="math" aria-label="${esc(label)}">${slots.join(' ')}</span>`;
  }
  function fmt(value){
    const s=arabic(value);
    if(/^[٠-٩]+(?: ← [٠-٩]+)+$/.test(s))return equation(s);
    return s.split(/\[\[(.+?)\]\]/g).map((piece,i)=>i%2?equation(piece):esc(piece)).join('');
  }
  const chapters=[
    ['الأول','القيمة المنزلية حتى ١٠٠ والأنماط',9],
    ['الثاني','طرائق الجمع',8],
    ['الثالث','طرائق الطرح',7],
    ['الرابع','تمثيل البيانات وقراءتها',8],
    ['الخامس','جمع الأعداد المكوّنة من رقمين',10],
    ['السادس','طرح الأعداد المكوّنة من رقمين',9]
  ].map(([ordinal,title,count],i)=>({id:i+1,label:'الفصل '+ordinal,title,count,lessons:[]}));
  const bank=new Map();
  function lesson(chapter,number,title,tip,example,questions) {
    const c=chapters[chapter-1];
    if(!c||number<1||number>c.count||c.lessons[number-1])throw Error('Unknown or duplicate lesson');
    const items=questions.map((q,i)=>{
      const id=q.id??`${chapter}.${number}.${i+1}`;
      if(bank.has(id))throw Error('Duplicate question '+id);
      const item={...q,id,chapter,lesson:number,skill:title,type:q.options?'choice':'number'};
      bank.set(id,item);
      return item;
    });
    c.lessons[number-1]={chapter,number,title,tip,example,items};
  }
  function shuffle(list,rng=Math.random){
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  // For a comprehensive selection, every lesson gets one turn before any repeats.
  // Shorter mixed sets balance by chapter and then by lesson within each chapter.
  function sample(ids,n,rng=Math.random) {
    const mix=a=>shuffle(a,rng);
    const pools=ids.map(id=>chapters[id-1].lessons.map(l=>mix(l.items)));
    const picked=[];
    while(picked.length<n) {
      const queues=pools.map(pool=>mix(pool.filter(qs=>qs.length)));
      if(!queues.some(q=>q.length))break;
      while(queues.some(q=>q.length)){
        for(const queue of mix(queues.filter(q=>q.length))){
          picked.push(queue.pop().pop());
          if(picked.length===n)return picked;
        }
      }
    }
    return picked;
  }

  function diagram(contents,label,caption=''){
    return `<div class="visual"><div role="img" aria-label="${esc(label)}">${contents}</div>${caption?`<p class="visual-caption">${esc(caption)}</p>`:''}</div>`;
  }
  function column(values,op) {
    const digits=values.map((v,i)=>`<span>${i===values.length-1?op:''}</span><span>${arabic(v%10)}</span><span>${v>=10?arabic(Math.floor(v/10)):''}</span>`).join('');
    return diagram(`<div class="vertical-sum"><small></small><small>آحاد</small><small>عشرات</small>${digits}</div>`,values.map(arabic).join(op==='+'?' زائد ':' ناقص '));
  }
  function rods(tens,ones){
    return `<div class="blocks">${tens?`<div class="tens">${'<i class="rod"></i>'.repeat(tens)}</div>`:''}${ones?`<div class="ones">${'<i class="cube"></i>'.repeat(ones)}</div>`:''}</div>`;
  }
  function blocks(n) {
    return diagram(rods(Math.floor(n/10),n%10),`العشرات ${arabic(Math.floor(n/10))}، الآحاد ${arabic(n%10)}`,'كل عمود أخضر يمثّل عشرة، وكل مكعّب برتقالي يمثّل واحدًا.');
  }
  function dots(n,object,mark){
    return Array.from({length:n},(_,i)=>object==='pencil'?'<span class="pencil">✏️</span>':`<i class="dot${mark&&i===n-1?' extra':''}"></i>`).join('');
  }
  function groups(nums,object,near=false){
    const body=nums.map(n=>`<div class="group">${n?dots(n,object,near&&n===Math.max(...nums)):'<span class="zero">لا شيء</span>'}</div>`).join('<span class="plus">+</span>');
    return diagram(`<div class="groups">${body}</div>`,'مجموعات من '+(object==='pencil'?'الأقلام':'الدوائر')+'، '+nums.map(arabic).join(' و'));
  }
  function ten(a,b) {
    const cells=Array.from({length:10},(_,i)=>`<span class="ten-cell">${i<a?dots(1):''}</span>`).join('');
    return diagram(`<div class="groups"><div class="ten-frame">${cells}</div><span class="plus">+</span><div class="group">${dots(b)}</div></div>`,`إطار العشرة فيه ${arabic(a)} دوائر، ومعه ${arabic(b)} دوائر أخرى`);
  }
  function oldVisual(v) {
    switch(v.type){
      case 'blocks':return blocks(10*v.tens+v.ones);
      case 'groups':case 'swap':case 'near':return groups(v.groups,v.object,v.type==='near');
      case 'ten':return ten(v.a,v.b);
      case 'place':return diagram(`<div class="place"><div><span>العشرات</span><strong>${v.tens}</strong></div><div><span>الآحاد</span><strong>${v.ones}</strong></div></div>`,`العشرات ${v.tens}، الآحاد ${v.ones}`);
      case 'compare':return diagram(`<div class="compare">${v.numbers.map(n=>`<div><strong>${arabic(n)}</strong>${rods(Math.floor(n/10),n%10)}</div>`).join('')}</div>`,'تمثيل بالعشرات والآحاد للعددين '+v.numbers.map(arabic).join(' و'));
      case 'cards':case 'sequence':return diagram(`<div class="sequence">${v.items.map(x=>`<span class="number-tile">${x}</span>`).join(v.type==='sequence'?'<span class="sequence-arrow">←</span>':'')}</div>`,v.items.join('، '));
      case 'shapes':return diagram(`<div class="sequence">${v.items.map(s=>s==='?'?'<span class="number-tile">؟</span>':`<span class="shape ${s}"></span>`).join('')}</div>`,'من اليمين، دائرة، مثلث، مثلث، دائرة، مثلث، شكل مفقود');
      case 'line':return diagram(`<div class="number-line">${Array.from({length:v.end-v.start+1},(_,i)=>`<div class="line-point">${i<v.jumps?'<i class="jump">↷</i>':''}<b></b><span>${arabic(v.start+i)}</span></div>`).join('')}</div>`,`خط أعداد من ${arabic(v.start)} إلى ${arabic(v.end)}${v.jumps?'، عدد القفزات '+arabic(v.jumps):''}`);
    }
  }
  function old(id){
    const q=original.find(q=>q.id===id);
    return {...q,visual:oldVisual(q.visual)};
  }
  root.G2={arabic,esc,fmt,chapters,bank,lesson,shuffle,sample,column,blocks,groups,ten,old,diagram};
})(window);

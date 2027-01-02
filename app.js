(function(){
  'use strict';
  const main=document.getElementById('main');
  if(!window.G2){
    // A visitor with the former library HTML still cached may load this script.
    if(main)main.innerHTML='<a class="primary" href="./math/">افتح رياضيات الصف الثاني</a>';
    return;
  }
  const {chapters,bank,art,icon,arabic:ar,fmt,esc,session,shuffle}=window.G2;
  const {isCorrect,summarize,normalize}=window.MathQuiz;
  if(!session||!art||chapters.some(c=>c.lessons.filter(Boolean).length!==c.count)){
    main.innerHTML='<p class="notice">لم تكتمل الدروس. تأكّد من اتصالك بالإنترنت ثم <a href="./">أعد فتح الصفحة</a>.</p>';
    return;
  }
  const byId=id=>document.getElementById(id);
  const chapter=id=>chapters[id-1];
  const allIds=chapters.map(c=>c.id);
  const key='grade2-math-quiz-v2';
  let storageOK=true;
  function read(k){
    try{return JSON.parse(localStorage.getItem(k));}
    catch(e){if(!(e instanceof SyntaxError))storageOK=false;return null;}
  }
  function save(k,data){
    try{localStorage.setItem(k,JSON.stringify(data));}
    catch{storageOK=false;}
  }
  let state=session.restore(read(key))||session.restore(read('grade2-math-quiz-v1'));
  const historyKey=key+'-scores';
  const progress=read(historyKey);
  const scores=progress&&typeof progress==='object'?progress:{};
  const currentItems=()=>state.ids.map(id=>bank.get(id));
  const persist=()=>save(key,state);
  const warning=()=>storageOK?'':'<p class="notice">الحفظ غير متاح في هذا المتصفّح. أبقِ الصفحة مفتوحة حتى تنتهي.</p>';
  const countLabel=n=>ar(n)+(n<=10?' أسئلة':' سؤالًا');
  const back=(href='#chapters',name='كلّ الفصول')=>`<a class="back" href="${href}">${icon('back',19)}${name}</a>`;
  const chapterLink=(id,n=10)=>`#chapter/${id}${n!==10?'/'+n:''}`;
  const mixLink=(ids,n)=>`#mix/${ids.join(',')}/${n}`;
  const scopeLink=s=>s.scope.length===1?chapterLink(s.scope[0],s.lesson||s.mode==='review'?10:s.ids.length):mixLink(s.scope,s.ids.length);
  const pageTitle='رحلة الأعداد | رياضيات الصف الثاني';
  const modeLabel=s=>({practice:'تدريب',exam:'اختبار',review:'مراجعة الأخطاء'})[s.mode];
  const scopeLabel=s=>s.lesson?chapter(s.scope[0]).lessons[s.lesson-1].title:
    s.scope.length===1?chapter(s.scope[0]).label:s.scope.length===6?'كلّ الفصول':'الفصول '+s.scope.map(ar).join('، ');
  function top(){
    const title=main.querySelector('h1');
    if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
    window.scrollTo(0,0);
  }
  const shareControl=label=>`<button class="link-btn" id="share">${icon('link',18)}${label}</button>`;
  const shareStatus='<div id="share-status" class="share-status" role="status"></div>';
  function share(getLink){
    byId('share').onclick=async()=>{
      const link=getLink(),status=byId('share-status');
      if(!link)return;
      const url=new URL(link,location.href);
      if(!/^https?:$/.test(url.protocol)){status.textContent='يمكنك نسخ الرابط من الموقع المنشور.';return;}
      try{await navigator.clipboard.writeText(url.href);status.textContent='نُسخ الرابط من دون إجاباتك أو نتيجتك.';}
      catch{status.innerHTML=`<a href="${esc(url.href)}" dir="ltr">${esc(url.href)}</a>`;}
    };
  }
  function resumeBanner(id){
    if(!state||(id&&!state.scope.includes(id)))return '';
    const n=currentItems().filter(q=>state.responses[q.id]).length;
    return `<div class="resume"><div><strong>${modeLabel(state)} · ${esc(scopeLabel(state))}</strong>
      <span>${state.complete?'اكتملت المحاولة':`أجبت عن ${ar(n)} من ${ar(state.ids.length)}`}</span></div>
      <a href="#run" class="secondary">${state.complete?'عرض نتيجتي':'أكمل من هنا'} ${icon('left',17)}</a></div>`;
  }
  function progressLabel(id){
    const score=scores['chapter-'+id];
    if(!score||!Number.isInteger(score.correct)||!Number.isInteger(score.total))return '';
    return `<span class="last-score">آخر اختبار ${ar(score.correct)} من ${ar(score.total)}</span>`;
  }
  function home(){
    main.innerHTML=`<section class="heading-row">
      <div><p class="kicker">الرياضيات · الصف الثاني الابتدائي · الجزء الأول</p>
        <h1>اختر فصلًا</h1><p>افتح الدروس للتدرّب، أو ابدأ اختبار الفصل.</p></div>
      <a class="primary" href="#mix">${icon('mix')}اختبار من عدّة فصول</a>
    </section>${resumeBanner()}${warning()}
    <nav class="shelf" aria-label="فصول الرياضيات">${chapters.map(c=>`
      <a href="${chapterLink(c.id)}" class="book theme${c.id}">
        <div class="book-body"><div><span class="chapter-label">${c.label}</span><h2>${c.title}</h2>${progressLabel(c.id)}</div>${art(c.id)}</div>
        <div class="book-foot"><span>${ar(c.count)} دروس</span>${icon('left')}</div>
      </a>`).join('')}</nav>`;
  }
  function start(s){
    if(state&&!state.complete&&(Object.keys(state.responses).length||state.draft)&&
      !confirm('لديك محاولة لم تنتهِ بعد. هل تريد استبدالها بهذه المحاولة؟'))return;
    state=s;persist();
    if(location.hash==='#run'){showRun();top();}
    else location.hash='run';
  }
  function countChoices(scope,mixed){
    const lessons=scope.reduce((n,id)=>n+chapter(id).count,0);
    return [...new Set(mixed?[10,20,...(lessons>10?[lessons]:[])]:[5,10,20,lessons*5])].sort((a,b)=>a-b);
  }
  function panel(mixed){
    return `<section class="setup"><h2>${mixed?'طول الاختبار':'اختبار الفصل'}</h2>
      <fieldset><legend>عدد الأسئلة</legend><div id="lengths" class="lengths"></div></fieldset>
      <p class="coverage" id="coverage" aria-live="polite"></p>
      <button class="primary" id="start">ابدأ الاختبار ${icon('left')}</button>
      <p>سترى النتيجة والشرح في النهاية.</p>
      ${mixed?'':`<div class="training"><button class="secondary" id="practice">${icon('note',20)} تدرّب على الفصل</button><p>تلميحات وشرح بعد كل إجابة.</p></div>`}
    </section>`;
  }
  function configure(defaultScope,preferred,mixed){
    const scope=()=>mixed?[...main.querySelectorAll('[name="chapter"]:checked')].map(el=>Number(el.value)):defaultScope;
    let n=preferred;
    function update(){
      const ids=scope(),counts=countChoices(ids,mixed);
      if(!counts.includes(n))n=10;
      byId('lengths').innerHTML=counts.map(k=>`<label><input type="radio" name="length" value="${k}" ${n===k?'checked':''} aria-label="${countLabel(k)}"><span>${ar(k)}</span></label>`).join('');
      byId('start').disabled=byId('share').disabled=!ids.length;
      if(mixed)byId('toggle-all').textContent=ids.length===chapters.length?'إلغاء تحديد الكلّ':'تحديد الكلّ';
      describe();
    }
    function describe(){
      const ids=scope(),size=ids.reduce((a,id)=>a+chapter(id).count,0);
      byId('coverage').textContent=!size?'اختر فصلًا واحدًا على الأقل.':
        n===size*5?'جميع أسئلة الفصل.':n===size?'سؤال واحد من كل درس.':
        n>size?'يشمل جميع الدروس.':mixed?'أسئلة من كل فصل اخترته.':'أسئلة من خمسة دروس مختلفة.';
    }
    const link=()=>mixed?mixLink(scope(),n):chapterLink(scope()[0],n);
    function saveSettings(){
      history.replaceState(null,'',scope().length?link():'#mix/none');
      byId('share-status').textContent='';
    }
    byId('lengths').onchange=e=>{n=Number(e.target.value);describe();saveSettings();};
    if(mixed){
      byId('toggle-all').onclick=()=>{
        const select=scope().length!==chapters.length;
        main.querySelectorAll('[name="chapter"]').forEach(el=>el.checked=select);
        update();saveSettings();
      };
      byId('mix-list').onchange=()=>{update();saveSettings();};
    }else byId('practice').onclick=()=>start(session.build('practice',scope(),n));
    byId('start').onclick=()=>{if(scope().length)start(session.build('exam',scope(),n));};
    share(link);
    update();
  }
  function lessonRow(l){
    const score=scores[`lesson-${l.chapter}-${l.number}`];
    return `<details class="lesson" id="lesson-${l.number}">
      <summary><b>${ar(l.number)}</b><span>${esc(l.title)}</span>
        ${Number.isInteger(score)?`<small>${ar(score)} من ٥</small>`:''}${icon('down',18)}</summary>
      <div class="lesson-content"><p>${fmt(l.tip)}</p><div class="example"><strong>مثال</strong>${fmt(l.example)}</div>
      <button class="secondary" data-lesson="${l.number}">تدرّب على الدرس · ٥ أسئلة ${icon('left',18)}</button></div>
    </details>`;
  }
  function chapterPage(c,n){
    document.title=c.title+' | رحلة الأعداد';
    main.innerHTML=`<div class="crumbs">${back()}${shareControl('نسخ رابط الفصل')}</div>${shareStatus}
      <div class="chapter-head theme${c.id}"><div><strong>${c.label}</strong><h1>${c.title}</h1></div>${art(c.id)}</div>
      ${resumeBanner(c.id)}${warning()}
      <div class="study-layout">${panel(false)}
        <section class="lesson-list"><h2>دروس الفصل</h2><p>افتح درسًا لقراءة المثال وحلّ أسئلته.</p>
          ${c.lessons.map(lessonRow).join('')}</section>
      </div>`;
    configure([c.id],n,false);
    main.querySelectorAll('[data-lesson]').forEach(btn=>btn.onclick=()=>start(session.build('practice',[c.id],5,Number(btn.dataset.lesson))));
  }
  function mixedPage(ids,n){
    main.innerHTML=`<div class="crumbs">${back()}${shareControl('نسخ رابط الاختبار')}</div>${shareStatus}
      <h1 class="mix-title">اختر فصول الاختبار</h1>${warning()}
      <div class="study-layout">${panel(true)}
        <section class="lesson-list"><div class="mix-heading"><h2>فصول الكتاب</h2><button class="link-btn" id="toggle-all"></button></div>
        <div id="mix-list">${chapters.map(c=>`<label class="mix-option theme${c.id}"><input type="checkbox" name="chapter" value="${c.id}" ${ids.includes(c.id)?'checked':''}>
          <span><small>${c.label}</small>${c.title}</span>${art(c.id)}</label>`).join('')}</div></section>
      </div>`;
    configure(ids,n,true);
  }

  function numberPad(value,locked){
    const key=(action,content,label='',style='')=>`<button type="button" class="pad-key ${style}" id="key-${action}" data-key="${action}" ${label?`aria-label="${label}"`:''}>${content}</button>`;
    const erase='<svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12l6-8h12q2 0 2 2v12q0 2-2 2H8zM11.5 9l6 6m0-6-6 6"/></svg>';
    return `<div class="pad-display"><label for="number-answer">إجابتك</label>
      <output id="number-answer" dir="rtl" aria-live="polite" aria-atomic="true">${esc(value)}</output></div>
      ${locked?'':`<div id="keypad" role="group" aria-label="لوحة الأرقام" dir="rtl">
        ${[1,2,3,4,5,6,7,8,9].map(n=>key(n,ar(n))).join('')}
        ${key('back',erase,'حذف آخر رقم','pad-back')}${key(0,'٠')}${key('clear','مسح','مسح الكل','pad-clear')}
      </div>`}`;
  }
  // The display isn't editable. Touch and hardware keys share the same path.
  window.addEventListener('keydown',e=>{
    if(!byId('keypad')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.defaultPrevented)return;
    const k=normalize(e.key);
    let action=/^\d$/.test(k)?k:k==='Backspace'?'back':k==='Delete'?'clear':null;
    if(e.key==='Enter'&&!e.target.closest?.('button,a'))action='check';
    if(!action)return;
    e.preventDefault();
    if(!e.repeat)byId(action==='check'?'check':'key-'+action)?.click();
  });

  function field(q,value,locked){
    if(!q.options)return numberPad(value,locked);
    const long=q.options.some(o=>o.replace(/[\[\]]/g,'').length>8);
    return `<div class="input-title" id="answer-label">اختر الإجابة</div>
      ${q.sequenceOptions?'<p class="number-note">اقرأ كل اختيار من اليمين إلى اليسار باتجاه السهم.</p>':''}
      <div class="choices ${long?'wide-choices':''}" role="group" aria-labelledby="answer-label">
      ${state.orders[state.index].map(i=>{
        const o=q.options[i],selected=value===o,correct=locked&&q.answer===o;
        return `<button type="button" data-choice="${i}" class="choice ${selected?'selected':''} ${correct?'correct':locked&&selected?'incorrect':''}"
          aria-pressed="${selected}" ${locked?'disabled':''}><span>${fmt(o)}</span>
          <span class="choice-marker" aria-hidden="true">${correct?'✓':selected?locked?'×':'✓':''}</span></button>`;
      }).join('')}</div>`;
  }
  function feedback(q,response,last){
    const ok=isCorrect(q,response.value);
    return `<div class="feedback ${ok?'':'wrong'}" id="feedback" tabindex="-1" role="status">
      <h2>${ok?'أحسنت، إجابة صحيحة!':'لنجرّب معًا'}</h2>
      ${ok?'':`<p>الإجابة الصحيحة هي <strong>${fmt(q.answer)}</strong>.</p>`}
      <p>${fmt(q.explanation)}</p>
      <button id="next" class="primary">${last?'اعرض نتيجتي':'السؤال التالي'} ${icon('left',18)}</button></div>`;
  }
  function finishStep(){
    session.advance(state);
    if(state.complete){
      const stats=summarize(state.responses,currentItems());
      if(state.lesson)scores[`lesson-${state.scope[0]}-${state.lesson}`]=stats.correct;
      if(state.mode==='exam'&&state.scope.length===1)scores['chapter-'+state.scope[0]]={correct:stats.correct,total:stats.total};
      save(historyKey,scores);
    }
    persist();showRun();top();
  }
  function question(){
    const {index,ids,mode}=state;
    const id=ids[index],q=bank.get(id),c=chapter(q.chapter),r=state.responses[id];
    const exam=mode==='exam',locked=!!r&&!exam,last=index===ids.length-1;
    let value=state.draft||r?.value||'';
    const done=ids.filter(k=>state.responses[k]).length;
    document.title=`${modeLabel(state)} · ${c.label} | رحلة الأعداد`;
    const numeric=!q.options;
    if(numeric)value=/^\d{1,3}$/.test(normalize(value))?ar(normalize(value)):'';
    const hintText=!exam?`<p class="hint-text" id="hint-text" ${state.hints[id]?'':'hidden'}>${fmt(q.hint)}</p>`:'';
    main.innerHTML=`<div class="runner${numeric?' numeric':''}">
      <div class="crumbs">${back(scopeLink(state),storageOK?'احفظ وارجع':'رجوع')}<span>${modeLabel(state)} · ${c.label}</span></div>${warning()}
      <div class="track-header"><span>السؤال ${ar(index+1)} من ${ar(ids.length)}</span>
        <progress value="${done}" max="${ids.length}" aria-label="التقدّم"></progress></div>
      <section class="question-card theme${q.chapter}">
        <div class="question-body">
          <span class="skill-pill">${esc(exam?c.title:q.skill)}</span>
          <h1>${fmt(q.prompt)}</h1>${q.visual?`<div class="drawing">${q.visual}</div>`:''}
          ${numeric?hintText:''}
        </div>
        <div class="answer-area">
          <form id="answer-form" novalidate>${field(q,value,locked)}<p class="validation" id="validation" role="alert"></p>
            ${!locked?`<div class="question-actions">
              ${exam?(index?`<button type="button" class="secondary" id="previous">${icon('back',18)} السابق</button>`:'<span></span>'):
              `<button type="button" class="hint-button" id="hint" aria-expanded="${!!state.hints[id]}" aria-controls="hint-text">${icon('bulb',18)} تلميح</button>`}
              <button class="primary" type="submit" id="check" ${!value?'disabled':''}>
                ${exam?last?'تسليم الاختبار':'التالي':'تحقّق من إجابتي'} ${icon(exam&&!last?'left':'check',18)}</button></div>`:''}
          </form>
          ${!numeric?hintText:''}
          ${locked?feedback(q,r,last):''}
        </div>
      </section></div>`;
    const form=byId('answer-form');
    form.onsubmit=e=>e.preventDefault();
    if(locked){byId('next').onclick=finishStep;return;}
    if(!exam){
      byId('hint').onclick=()=>{
        state.hints[id]=true;persist();
        const hint=byId('hint-text');
        hint.hidden=!hint.hidden;
        byId('hint').setAttribute('aria-expanded',String(!hint.hidden));
        if(!hint.hidden)hint.scrollIntoView({block:'nearest'});
      };
    }else if(index){
      byId('previous').onclick=()=>{
        if(session.validate(q,value))session.record(state,value);
        state.index--;state.draft='';persist();question();top();
      };
    }
    function select(v){
      value=v;
      if(exam)delete state.responses[id];
      state.draft=v;
      byId('validation').textContent='';
      byId('check').disabled=!value;
      persist();
    }
    if(q.options){
      const buttons=main.querySelectorAll('[data-choice]');
      buttons.forEach(btn=>btn.onclick=()=>{
        select(q.options[Number(btn.dataset.choice)]);
        buttons.forEach(el=>{
          el.classList.toggle('selected',el===btn);
          el.setAttribute('aria-pressed',String(el===btn));
          el.querySelector('.choice-marker').textContent=el===btn?'✓':'';
        });
      });
    }else{
      const display=byId('number-answer');
      main.querySelectorAll('[data-key]').forEach(button=>button.onclick=()=>{
        const k=button.dataset.key;
        if(k==='clear')select('');
        else if(k==='back')select(value.slice(0,-1));
        else if(value.length<3)select(value+ar(k));
        else{
          byId('validation').textContent='يمكنك كتابة ٣ أرقام فقط. احذف رقمًا لتغييره.';
          return;
        }
        display.value=value;
      });
    }
    form.onsubmit=e=>{
      e.preventDefault();
      if(!session.record(state,value)){
        byId('validation').textContent=q.options?'اختر إجابة أولًا.':'اختر عددًا من لوحة الأرقام.';
        byId('key-1')?.focus();
        return;
      }
      if(exam){finishStep();return;}
      persist();question();
      byId('feedback').focus({preventScroll:true});
      byId('feedback').scrollIntoView({block:'nearest'});
    };
  }

  function review(q,i){
    const r=state.responses[q.id],ok=isCorrect(q,r.value);
    return `<details class="review-item" ${ok?'':'open'}><summary>
      <span class="review-mark ${ok?'':'wrong'}" aria-label="${ok?'صحيحة':'تحتاج مراجعة'}">${ok?'✓':'↺'}</span>
      <span><small>${chapter(q.chapter).label} · ${esc(q.skill)}</small><b>${ar(i+1)}.</b> ${fmt(q.prompt)}</span></summary>
      <div class="review-content">${q.visual?`<div class="drawing">${q.visual}</div>`:''}
      <div class="review-answer"><span>إجابتك <strong>${fmt(r.value)}</strong></span>
      ${!ok?`<span>الإجابة الصحيحة <strong>${fmt(q.answer)}</strong></span>`:''}
      ${r.hint?'<span>استعملت تلميحًا</span>':''}</div><p>${fmt(q.explanation)}</p></div></details>`;
  }
  function results(){
    const items=currentItems(),stats=summarize(state.responses,items);
    const missed=items.filter(q=>!isCorrect(q,state.responses[q.id].value));
    const caption=stats.percent===100?'أحسنت، كل إجاباتك صحيحة!':stats.percent>=70?'أحسنت، واصل التقدّم!':'كلّ محاولة تعلّمنا شيئًا جديدًا';
    document.title='نتيجتي | رحلة الأعداد';
    main.innerHTML=`<section class="results">
      <div class="crumbs">${back()}${shareControl(state.scope.length===1?'نسخ رابط الفصل':'نسخ رابط الفصول')}</div>${shareStatus}
      <div class="results-heading"><div class="score-ring"><strong>${ar(stats.correct)}</strong><span>من ${ar(stats.total)}</span></div>
      <h1>${caption}</h1><p>${modeLabel(state)} · ${esc(scopeLabel(state))}</p></div>
      <div class="results-stats"><div><strong>${ar(stats.percent)}٪</strong>الإجابات الصحيحة</div>
      <div><strong>${ar(missed.length)}</strong>للمراجعة</div>
      <div><strong>${ar(state.mode==='exam'?stats.total:stats.hints)}</strong>${state.mode==='exam'?'عدد الأسئلة':'تلميحات'}</div></div>
      <div class="actions result-actions">
        ${missed.length?'<button class="primary" id="mistakes">أراجع أخطائي</button>':''}
        <button class="${missed.length?'secondary':'primary'}" id="retry">${state.mode==='exam'?'اختبار جديد':'أحاول مرّة أخرى'}</button>
        <a class="secondary" href="${scopeLink(state)}">${state.scope.length===1?'دروس الفصل':'اختر الفصول'}</a>
        <button class="link-btn" id="print">اطبع النتيجة</button>
      </div>
      <div class="result-chapters">${stats.chapters.map(s=>`<article class="results-card"><div class="chapter-score"><span>${chapter(s.chapter).label}</span><strong>${ar(s.correct)} من ${ar(s.total)}</strong></div><h2>${chapter(s.chapter).title}</h2><div class="result-track"><span style="width:${s.correct/s.total*100}%"></span></div></article>`).join('')}</div>
      <div class="review-heading"><h2>مراجعة الحلول</h2><button id="expand" class="link-btn">افتح كلّ الشروح</button></div>
      ${items.map(review).join('')}</section>`;
    const all=[...main.querySelectorAll('details')];
    const sync=()=>{const expanded=all.every(el=>el.open);byId('expand').textContent=expanded?'أغلق كلّ الشروح':'افتح كلّ الشروح';byId('expand').setAttribute('aria-expanded',String(expanded));};
    all.forEach(el=>el.ontoggle=()=>{if(el.isConnected)sync();});
    sync();
    byId('expand').onclick=()=>{const open=!all.every(el=>el.open);all.forEach(el=>el.open=open);sync();};
    byId('print').onclick=()=>window.print();
    byId('retry').onclick=()=>start(state.mode==='review'?session.fresh('review',shuffle(items),state.scope):session.build(state.mode,state.scope,items.length,state.lesson));
    if(missed.length)byId('mistakes').onclick=()=>start(session.fresh('review',shuffle(missed),session.idsFor(missed)));
    share(()=>scopeLink(state));
  }
  function showRun(){state.complete?results():question();}
  function route(){
    const [name,scope='',size]=location.hash.slice(1).split('/');
    document.title=pageTitle;
    if(name==='run'&&state)showRun();
    else if(name==='chapter'&&/^[1-6]$/.test(scope))chapterPage(chapter(+scope),Number(size));
    else if(name==='mix'){
      const ids=allIds.filter(id=>scope.split(',').includes(String(id)));
      mixedPage(scope==='none'?[]:ids.length?ids:allIds,Number(size));
    }else home();
    top();
  }
  let printed=[];
  window.addEventListener('beforeprint',()=>{
    printed=[...main.querySelectorAll('.review-item')].map(el=>[el,el.open]);
    printed.forEach(([el])=>el.open=true);
  });
  window.addEventListener('afterprint',()=>printed.forEach(([el,open])=>el.open=open));
  window.addEventListener('hashchange',route);
  document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();};
  route();
})();

'use strict';
const main = document.querySelector('#main');
const chapters = [
  null,
  {name:'القيمة المنزلية',brief:'اكتشف قيمة الرقم من مكانه.',color:'#d9eae5',tone:'#226759'},
  {name:'الجمع والطرح',brief:'اجمع واطرح، ثم تحقّق بالتقدير.',color:'#ffdfac',tone:'#8d500f'},
  {name:'تنظيم البيانات وعرضها وتفسيرها',brief:'اقرأ القصّة التي يحكيها الرسم.',color:'#e5dff4',tone:'#67488e'},
  {name:'الأنماط والجبر',brief:'اكتشف القاعدة وأكمل النمط.',color:'#d9e8f7',tone:'#3d6284'},
  {name:'الضرب في عدد من رقم واحد',brief:'من القواسم والمضاعفات إلى إعادة التجميع.',color:'#f7dcd0',tone:'#935236'}
];
const chapterNames=['','الأول','الثاني','الثالث','الرابع','الخامس'];
const icons={book:'<path d="M3 5.5c3.5-1 6-.5 9 1.6 3-2.1 5.5-2.6 9-1.6v13c-3-1-6-.5-9 1.5-3-2-6-2.5-9-1.5zM12 7v12"/>',quiz:'<rect x="5" y="4.5" width="14" height="16" rx="2"/><rect x="9" y="2.5" width="6" height="4" rx="1.5"/><path d="m8.5 14 2.3 2.2 4.8-5"/>',chart:'<path d="M3 20h18M6 16v-4m6 4V7m6 9V4"/>',grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',pencil:'<path d="m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4m-13 5 4 4"/>',star:'<path d="m12 2 2.8 6.2 6.7 1-5 4.8 1.2 6.8-5.7-3.2-6 3.2 1.2-6.8-5-4.8 6.9-1z"/>',bulb:'<path d="M8 15a7 7 0 1 1 8 0l-1 2H9zM10 21h4"/>',check:'<path d="m4 12 5 5L20 6"/>',trophy:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5m-4 2v4m-4 1h8"/>',home:'<path d="m2 11 10-8 10 8m-3-2v11H5V9m5 11v-6h4v6"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',repeat:'<path d="M20 8a9 9 0 1 0 1 8M20 3v6h-6"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>'};
function icon(key,size=21){return '<svg aria-hidden="true" focusable="false" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(icons[key]||'')+'</svg>'}
const key='math-lab-g4-1448-v1';
let state={skills:{},practice:{},exams:{},history:[],counter:{},last:null,review:null};
let persistent=true;
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&typeof saved==='object')Object.assign(state,saved);}catch{persistent=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}}
function skill(id){return state.skills[id]||(state.skills[id]={streak:0,tried:0,earned:0,needs:false});}
function record(id,passed){const s=skill(id);s.tried++;if(passed){s.streak++;s.earned++;if(s.streak>=2)s.needs=false}else{s.streak=0;s.needs=true}}
const byId=id=>lessons.find(l=>l.id===id);
const units=ch=>lessons.filter(l=>l.chapter===Number(ch));
const mastered=id=>(state.skills[id]?.streak||0)>=2;
function fresh(id){const v=state.counter[id]||0;state.counter[id]=v+1;return {id,v};}
function obj(item){return byId(item.id).make(item.v);}
function normalize(s){return String(s).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٬,،\u200e\u200f\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();}
function eq(a,b){const x=normalize(a),y=normalize(b);return /^\d+$/.test(x)&&/^\d+$/.test(y)?Number(x)===Number(y):x===y;}
const val=s=>typeof s==='number'||/^\d+$/.test(String(s))?n(Number(s)):s;
function alternate(item){
 const original=obj(item);
 const signature=q=>q.prompt.replace(/<[^>]*>/g,'').replace(/[٠-٩0-9٬]+/g,'#').replace(/\s+/g,' ').trim();
 const start=state.counter[item.id]||0;
 let fallback=null;
 for(let offset=0;offset<36;offset++){
   const v=start+offset,candidate=byId(item.id).make(v);
   if(candidate.prompt===original.prompt&&candidate.visual===original.visual&&eq(candidate.answer,original.answer))continue;
   if(fallback===null)fallback=v;
   if(signature(original)===signature(candidate)&&!!candidate.choices===!!original.choices){fallback=v;break;}
 }
 const chosen=fallback??start;
 const next=newPractice(item.id);
 next.v=chosen;
 state.counter[item.id]=chosen+1;
 return next;
}
const navlink=(url,title,cls='',i='')=>'<a class="'+cls+'" href="#'+url+'">'+(i?icon(i):'')+title+'</a>';
const button=(action,title,cls='btn',i='',attr='')=>'<button type="button" data-action="'+action+'" class="'+cls+'" '+attr+'>'+(i?icon(i):'')+title+'</button>';
const ordered=list=>'<ol class="steps">'+list.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
function crumb(ch,extra=''){return '<div class="crumb">'+navlink('home','فصولي')+(ch?'<span>‹</span>'+navlink('chapter/'+ch,'الفصل '+chapterNames[ch]):'')+(extra?'<span>‹</span><span>'+extra+'</span>':'')+'</div>';}
function pageHead(title,sub='',extra=''){return '<div class="pagehead"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+extra+'</div>';}
function progressBar(a,b){return '<progress value="'+a+'" max="'+(b||1)+'" aria-label="التقدّم">'+n(a)+' / '+n(b)+'</progress>';}
function art(ch){
 const rect=(x,y,w,h,fill,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 let shape='';
 if(ch===1){for(let j=0;j<3;j++){shape+=rect(23+j*29,15,4,55,'#387367',1);for(let i=0;i<[3,1,2][j];i++)shape+=rect(16+j*29,57-i*12,18,9,['#317b6b','#eaa23a','#87b8a4'][j],4);}shape+=rect(10,66,87,6,'#24594e',3);}
 if(ch===2){shape='<g transform="rotate(-11 40 42)">'+rect(12,20,47,47,'#c17428',8)+rect(12,17,47,47,'#f6b34e',8)+'<path d="M24 40h23m-11.5-11v22" stroke="#74431a" stroke-width="6" stroke-linecap="round"/></g><g transform="rotate(10 76 49)">'+rect(58,32,36,36,'#527a70',6)+rect(58,29,36,36,'#8dbbab',6)+'<path d="M68 47h16" stroke="#244f47" stroke-width="5" stroke-linecap="round"/></g>';}
 if(ch===3){shape='<path d="M12 12v54h83" stroke="#796496" stroke-width="3" fill="none" stroke-linecap="round"/>'+rect(21,39,15,25,'#a28aba',3)+rect(44,18,15,46,'#705893',3)+rect(67,30,15,34,'#e0a75a',3);}
 if(ch===4){shape='<path d="M12 55 35 43 63 44 87 18" fill="none" stroke="#6689a5" stroke-width="3" stroke-dasharray="4 4"/>'+rect(9,42,24,24,'#477999',5)+dot(51,40,13,'#dfa34c')+'<path d="m80 9 16 25H65z" fill="#6da9a0"/>';}
 if(ch===5){for(let i=0;i<3;i++)for(let j=0;j<4;j++){shape+=dot(22+j*19,21+i*18,7.5,j===3?'#eda44b':'#af6953');shape+=dot(20+j*19,19+i*18,2,'#ffffff75');}}
 return '<svg class="chapter-art" viewBox="0 0 108 83" aria-hidden="true">'+shape+'</svg>';
}
let rows=3;
function counterLab(){let counters='';for(let i=0;i<rows;i++)counters+='<div class="beadrow" aria-hidden="true">'+Array.from({length:4},(_,j)=>'<i class="'+(j===3?'gold':'')+'"></i>').join('')+'</div>';return '<div class="lab-paper"><div class="paper-caption"><i></i> شبكة الضرب</div><div class="counter-field">'+counters+'</div><div class="lab-answer" aria-live="polite">'+m(rows+' × 4 = '+rows*4)+'</div></div><div class="lab-control"><span>غيّر عدد الصفوف</span><div dir="ltr">'+button('rows-down',icon('minus',17),'round','','aria-label="احذف صفًا" '+(rows<=1?'disabled':''))+button('rows-up',icon('plus',17),'round','','aria-label="أضف صفًا" '+(rows>=5?'disabled':''))+'</div></div>';}
function home(){return '<section class="feature"><div class="feature-text"><span class="flag"><i></i> الفصل الخامس</span><h1>الضرب في عدد <br>من <span>رقم واحد</span></h1><p>ابدأ بشبكة من الصفوف. ثم جرّب القواسم والمضاعفات، وتعلّم كيف تضرب أعدادًا أكبر.</p><div class="actions">'+navlink('chapter/5','تدرّب على الضرب','btn','pencil')+'<a class="text-btn" href="#chapters">تصفّح الفصول</a></div></div><div class="lab" id="counterlab">'+counterLab()+'</div></section>'+
 (state.last&&byId(state.last)?'<div class="continue"><span>'+icon('book')+' آخر درس فتحته <strong>'+byId(state.last).title+'</strong></span>'+navlink('lesson/'+state.last,'أكمل الدرس','text-btn')+'</div>':'')+
 '<section id="chapters" class="chapters"><div class="sectionhead"><div><div class="overline"><i></i> الجزء الأول · طبعة ١٤٤٨ هـ</div><h2>فصولي الدراسية</h2></div><span class="countpill">'+n(5)+' فصول</span></div><div class="cardgrid">'+chapters.slice(1).map((c,i)=>{const ch=i+1,total=units(ch).length,done=units(ch).filter(l=>mastered(l.id)).length;return '<a class="chapter-card" style="--wash:'+c.color+';--tone:'+c.tone+'" href="#chapter/'+ch+'"><div class="card-art">'+art(ch)+'<span>الفصل '+chapterNames[ch]+'</span></div><div class="card-copy"><h3>'+c.name+'</h3><p>'+c.brief+'</p><div class="card-end"><span>'+icon('book',17)+n(total)+' دروس وأنشطة</span>'+(done?'<b>'+n(done)+' متقنة</b>':'')+'</div></div></a>';}).join('')+'</div></section><div class="extras"><div>'+icon('trophy',32)+'<div><h3>أبطال الضرب</h3><p>تمرّن على جداول الضرب من ١ إلى ١٠.</p></div></div><a class="btn light" href="../multiplication/">افتح اللعبة</a></div>';}
function chapter(ch){const c=chapters[ch],list=units(ch);return crumb(null,'الفصل '+chapterNames[ch])+ '<section class="chapter-head" style="--wash:'+c.color+'"><div><span class="overline">الفصل '+chapterNames[ch]+'</span><h1>'+c.name+'</h1><p>'+c.brief+'</p></div>'+art(ch)+'</section><div class="sectionhead"><h2>اختر درسًا</h2>'+navlink('tests/'+ch,'اختبار الفصل','btn light','quiz')+'</div><div class="lesson-list">'+list.map((l,i)=>'<a href="#lesson/'+l.id+'" class="lesson-row"><span class="lesson-num">'+n(i+1)+'</span><strong>'+l.title+'</strong><small>ص '+n(l.page)+'</small><span class="lesson-state">'+(mastered(l.id)?icon('check')+' أتقنتها':state.skills[l.id]?.needs?'تحتاج مراجعة':icon('book'))+'</span></a>').join('')+'</div>'+(ch===5?'<div class="extras"><div>'+icon('trophy',30)+'<div><h3>أبطال الضرب</h3><p>هل تريد مراجعة أحد جداول الضرب؟</p></div></div><a href="../multiplication/" class="btn light">تدرّب على الجداول</a></div>':'');}
function learn(l){state.last=l.id;save();return crumb(l.chapter,'شرح الدرس')+'<article class="study">'+pageHead(l.title,'صفحة '+n(l.page)+' من كتاب الرياضيات')+'<section class="idea"><h2>'+icon('bulb')+' فكرة الدرس</h2><p>'+l.concept+'</p></section><section class="example"><h2>'+icon('pencil')+' مثال محلول</h2>'+ordered(l.example)+'</section><div class="actions">'+navlink('practice/'+l.id,'أتدرّب بنفسي','btn','pencil')+navlink('chapter/'+l.chapter,'دروس الفصل','text-btn')+'</div></article>';}
function newPractice(id,prev=''){return {...fresh(id),attempts:0,hinted:false,solved:false,shown:false,submitted:null,draft:'',prev};}
function nextLesson(l){const i=lessons.findIndex(x=>x.id===l.id),next=lessons[i+1];return next&&next.chapter===l.chapter?navlink('lesson/'+next.id,'الدرس التالي','text-btn'):navlink('tests/'+l.chapter,'اختبار الفصل','text-btn');}
function currentPractice(id){return state.practice[id]||(state.practice[id]=newPractice(id));}
function choiceOrder(q,item){if(!q.choices)return [];let seed=5381;for(const c of (item.id+'#'+item.v))seed=(Math.imul(33,seed)^c.charCodeAt(0))>>>0;const arr=[...q.choices];for(let i=arr.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr;}
function answerForm(q,item,draft,btnLabel){
 const options=choiceOrder(q,item);
 const fields=options.length?'<fieldset class="options"><legend>اختر إجابة واحدة</legend>'+options.map((x,i)=>'<label><input type="radio" name="answer" value="'+i+'" '+(draft!==''&&eq(draft,x)?'checked':'')+' required><span>'+val(x)+'</span></label>').join('')+'</fieldset>':'<label class="answer-label" for="answer">اكتب إجابتك بالأرقام</label><input id="answer" name="answer" type="text" dir="ltr" inputmode="numeric" autocomplete="off" required maxlength="22" value="'+escapeHTML(draft??'')+'" placeholder="…">';
 return '<form id="answerform">'+fields+'<div class="actions"><button class="btn" type="submit">'+btnLabel+'</button></div><p class="field-msg" role="alert" id="field-msg"></p></form>';
}
function readAnswer(f,q,item){const d=new FormData(f).get('answer');if(d===null||!String(d).trim())return null;if(q.choices)return choiceOrder(q,item)[Number(d)];if(!/^\d+$/.test(normalize(d)))return null;return normalize(d);}
function practice(id){const l=byId(id),item=currentPractice(id),q=obj(item);state.last=id;save();
 const finished=item.solved||item.shown,failed=item.attempts>0&&!finished;
 const feedback=finished?'<div class="feedback '+(item.solved?'success':'')+'" role="status"><h3>'+icon(item.solved?'check':'bulb')+(item.solved?'أحسنت، إجابتك صحيحة':'لنحلّها معًا')+'</h3>'+ordered(q.steps)+'</div>':failed?'<div class="feedback" role="status"><h3>'+icon('bulb')+' جرّب مرة أخرى</h3><p>'+(q.diagnose?.(normalize(item.submitted))||q.hint)+'</p></div>':item.hinted?'<div class="feedback" role="status"><b>تلميح</b><p>'+q.hint+'</p></div>':'';
 return crumb(l.chapter,'تدريب')+'<article class="study"><div class="training-kicker">'+icon('pencil')+' تدريب الدرس</div><h1 class="studytitle">'+l.title+'</h1><div class="question"><div class="qtitle">'+q.prompt+'</div>'+(q.visual||'')+feedback+(finished?'<div class="actions">'+button('similar',item.shown||item.attempts>1||item.hinted?'جرّب سؤالًا مشابهًا':'سؤال جديد','btn','repeat')+nextLesson(l)+navlink('chapter/'+l.chapter,'العودة للدروس','text-btn')+'</div>':answerForm(q,item,item.draft,'تحقّق من إجابتي')+'<div class="help">'+(!item.hinted&&!failed?button('hint','أحتاج تلميحًا','soft','bulb'):'')+((failed||item.hinted)?button('solution','أرني خطوات الحل','soft','list'):'')+navlink('lesson/'+id,'راجع شرح الدرس','text-btn')+'</div>')+'</div></article>';
}
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
function examItems(scope){const ls=scope==='all'?shuffle(chapters.slice(1).flatMap((_,i)=>shuffle(units(i+1)).slice(0,2))):shuffle(units(Number(scope)));return ls.map(l=>fresh(l.id));}
const testName=s=>s==='all'?'اختبار الفصول الخمسة':'اختبار الفصل '+chapterNames[Number(s)];
function tests(scope){if(!scope)return crumb(null,'اختبر نفسي')+pageHead('اختبر نفسي','اختر اختبار فصل واحد أو اجمع الفصول الخمسة في اختبار واحد.')+'<div class="test-all">'+icon('quiz',40)+'<div><h2>اختبار الفصول الخمسة</h2><p>١٠ أسئلة، سؤالان من كل فصل.</p></div>'+navlink('tests/all','افتح الاختبار','btn')+'</div><section class="lesson-list">'+chapters.slice(1).map((c,i)=>'<a class="lesson-row" href="#tests/'+(i+1)+'"><span class="lesson-num">'+n(i+1)+'</span><strong>'+c.name+'</strong><small>'+n(units(i+1).length)+' أسئلة</small></a>').join('')+'</section>';
 const test=state.exams[scope];const length=scope==='all'?10:units(scope).length;return crumb(scope==='all'?null:Number(scope),'اختبار')+'<section class="study examintro"><span class="bigicon">'+icon('quiz',36)+'</span>'+pageHead(testName(scope),scope==='all'?'سؤالان من كل فصل.':chapters[scope].name)+'<p>أجب عن '+n(length)+' أسئلة على مهلك. يمكنك الرجوع وتغيير إجاباتك قبل إنهاء الاختبار. بعده سترى درجتك وشرح كل إجابة.</p><div class="actions">'+(test?navlink('exam/'+scope,'أكمل اختباري','btn','quiz'):button('beginexam','ابدأ الاختبار','btn','quiz'))+navlink('tests','اختر اختبارًا آخر','text-btn')+'</div></section>';}
function exam(scope){const test=state.exams[scope];if(!test)return tests(scope);const item=test.items[test.pos],q=obj(item),len=test.items.length, draft=test.answers[test.pos]??'';return '<article class="study">'+crumb(null,'اختبار')+'<h1 class="exam-name">'+testName(scope)+'</h1><div class="exam-meter"><b>السؤال '+n(test.pos+1)+' من '+n(len)+'</b>'+progressBar(test.pos+1,len)+'</div><div class="question"><div class="qtitle">'+q.prompt+'</div>'+(q.visual||'')+answerForm(q,item,draft,test.pos===len-1?'إنهاء الاختبار وعرض النتيجة':'حفظ ومتابعة')+'<div class="help">'+(test.pos?button('prevexam','السؤال السابق','soft'):'')+navlink('tests/'+scope,'أكمل لاحقًا','text-btn')+'</div></div></article>';}
function report(entry){if(!entry)return tests();const wrong=entry.items.filter((x,i)=>!eq(entry.answers[i],obj(x).answer));const len=entry.items.length,score=len-wrong.length;return crumb(null,'نتيجة الاختبار')+'<div class="result-banner">'+icon('trophy',44)+'<h1>'+testName(entry.scope)+'</h1><strong>'+n(score)+' من '+n(len)+'</strong><p>'+(wrong.length?'افتح أي سؤال لتعرف خطوات الحل، ثم جرّب سؤالًا مشابهًا.':'أجبت عن كل الأسئلة إجابة صحيحة.')+'</p></div><div class="sectionhead"><h2>مراجعة الإجابات</h2>'+navlink('tests/'+entry.scope,'اختبار جديد','btn light','repeat')+'</div><div class="reviewlist">'+entry.items.map((item,i)=>{const q=obj(item),ok=eq(entry.answers[i],q.answer),l=byId(item.id);return '<details class="report-item" '+(!ok?'open':'')+'><summary><span class="tag '+(ok?'good':'again')+'">'+(ok?'صحيحة':'للمراجعة')+'</span><b>'+n(i+1)+' · '+l.title+'</b></summary><div class="report-body"><p>'+q.prompt+'</p>'+(q.visual||'')+'<p>إجابتك <b>'+val(entry.answers[i])+'</b> · الإجابة الصحيحة <b>'+val(q.answer)+'</b></p>'+ordered(q.steps)+button('review-similar','تدرّب بسؤال مشابه','soft','pencil','data-id="'+l.id+'" data-seed="'+item.v+'"')+'</div></details>';}).join('')+'</div>';}
function progress(){const needs=lessons.filter(l=>state.skills[l.id]?.needs);return crumb(null,'تقدّمي')+pageHead('تقدّمي','تتقن المهارة عندما تجيب عن سؤالين متتاليين فيها من المحاولة الأولى دون تلميح.')+'<div class="progresscards">'+chapters.slice(1).map((c,i)=>{const ls=units(i+1),k=ls.filter(l=>mastered(l.id)).length;return '<a href="#chapter/'+(i+1)+'"><h3>'+c.name+'</h3>'+progressBar(k,ls.length)+'<p>'+n(k)+' من '+n(ls.length)+' مهارات متقنة</p></a>'}).join('')+'</div><section class="progresssection"><h2>أحتاج إلى مراجعة</h2>'+(needs.length?'<div class="lesson-list">'+needs.map(l=>navlink('practice/'+l.id,l.title,'lesson-row','pencil')).join('')+'</div>':'<p>ستظهر هنا المهارات التي تحتاج إلى تدريب إضافي بعد أول محاولة.</p>')+'</section><section class="progresssection"><h2>اختباراتي الأخيرة</h2>'+(state.history.length?'<div class="lesson-list">'+state.history.map(e=>'<a class="lesson-row" href="#report/'+e.uid+'"><strong>'+testName(e.scope)+'</strong><small>'+new Date(e.date).toLocaleDateString('ar-SA')+'</small><b>'+n(e.score)+' / '+n(e.items.length)+'</b></a>').join('')+'</div>':'<p>بعد إنهاء أول اختبار ستجد نتيجته هنا.</p>')+'</section><p class="storage">'+(persistent?'يُحفظ تقدّمك في هذا المتصفح على هذا الجهاز.':'التخزين غير متاح في هذا المتصفح. سيبقى تقدّمك خلال هذه الزيارة فقط.')+'</p>';}
function sources(){return crumb(null,'المصادر')+'<article class="study">'+pageHead('عن المحتوى والمصادر')+'<p>بُني ترتيب الدروس على كتاب الرياضيات للصف الرابع الابتدائي، الجزء الأول من المقرر، طبعة ١٤٤٨ هـ. يغطي المختبر الفصول من الأول إلى الخامس، وتظهر صفحة الكتاب في شرح كل درس.</p><p>الشروح والأمثلة والأسئلة هنا أُعدّت للتدريب المستقل. يمكنك الرجوع إلى الدرس في الكتاب إذا أردت شرحًا آخر.</p><div class="source-links"><a href="https://manahij.darh.net/books/g4-math-p1/download/">نسخة كتاب الطالب · طبعة ١٤٤٨ هـ</a><a href="https://madrasatibeta.moe.gov.sa/books/4CA6303C97B95A3B4B6B927B2B9D8C4A?Language=1">كتب الصف الرابع · منصة مدرستي</a></div></article>';}
let route=[],lastPath='';
function go(path){if(location.hash==='#'+path)render();else location.hash=path;}
function render(reset=false){
 route=location.hash.slice(1).split('/');let [view,id]=route;if(!view)view='home';const l=byId(id),validChapter=!!chapters[id]&&/^([1-5])$/.test(id),scope=id==='all'||validChapter,active=['tests','exam','report'].includes(view)?'tests':view==='progress'?'progress':'home';
 document.querySelector('#nav').innerHTML=[['home','فصولي','book'],['tests','اختبر نفسي','quiz'],['progress','تقدّمي','chart']].map(([v,t,i])=>'<a href="#'+v+'" '+(v===active?'aria-current="page"':'')+'>'+icon(i,19)+t+'</a>').join('');
 document.querySelector('#library-icon').innerHTML=icon('grid',18);
 let content=view==='chapter'&&validChapter?chapter(Number(id)):view==='lesson'&&l?learn(l):view==='practice'&&l?practice(id):view==='tests'?tests(scope?id:null):view==='exam'&&scope?exam(id):view==='report'?report(state.history.find(x=>x.uid===id)):view==='progress'?progress():view==='sources'?sources():home();
 main.innerHTML=content;document.title=['home','chapters'].includes(view)?'مختبر الرياضيات | الصف الرابع':(main.querySelector('h1')?.textContent||'تدريب الرياضيات')+' | مختبر الرياضيات';
 if(reset||location.hash!==lastPath){if(view==='chapters')document.querySelector('#chapters')?.scrollIntoView();else {window.scrollTo(0,0);main.focus({preventScroll:true})}}lastPath=location.hash;
}
main.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action,[view,id]=route;
 if(a.startsWith('rows-')){rows=Math.min(5,Math.max(1,rows+(a==='rows-up'?1:-1)));document.querySelector('#counterlab').innerHTML=counterLab();const next=document.querySelector('[data-action="'+a+'"]:not(:disabled)')||document.querySelector('#counterlab button:not(:disabled)');next?.focus({preventScroll:true});return;}
 if(view==='practice'&&byId(id)){const s=currentPractice(id);if(a==='hint')s.hinted=true;if(a==='solution'&&!s.solved&&!s.shown){if(!s.attempts)record(id,false);s.shown=true;}if(a==='similar')state.practice[id]=s.shown||s.attempts>1||s.hinted?alternate(s):newPractice(id);save();render();if(a==='similar')main.querySelector('.qtitle')?.scrollIntoView({block:'center'});return;}
 if(a==='beginexam'&&['tests','exam'].includes(view)){state.exams[id]={items:examItems(id),pos:0,answers:[]};save();go('exam/'+id);return;}
 if(a==='prevexam'&&state.exams[id]){state.exams[id].pos=Math.max(0,state.exams[id].pos-1);save();render();main.focus();return;}
 if(a==='review-similar'&&byId(el.dataset.id)){state.practice[el.dataset.id]=alternate({id:el.dataset.id,v:Number(el.dataset.seed)});save();go('practice/'+el.dataset.id);}
});
main.addEventListener('input',e=>{const f=e.target.closest('#answerform');if(!f)return;const [view,id]=route;const item=view==='practice'?state.practice[id]:state.exams[id]?.items[state.exams[id].pos];if(!item)return;const q=obj(item);const raw=new FormData(f).get('answer');if(raw===null)return;const draft=q.choices?choiceOrder(q,item)[Number(raw)]:String(raw);if(view==='practice')item.draft=draft;else state.exams[id].answers[state.exams[id].pos]=draft;save();});
main.addEventListener('submit',e=>{
 if(e.target.id!=='answerform')return;e.preventDefault();const [view,id]=route;const item=view==='practice'?currentPractice(id):state.exams[id]?.items[state.exams[id].pos];if(!item)return;
 const q=obj(item),ans=readAnswer(e.target,q,item);if(ans===null||ans===undefined){document.querySelector('#field-msg').textContent=q.choices?'اختر إجابة أولًا.':'اكتب عددًا، مثل ١٢ أو 12.';return;}
 if(view==='practice'){if(item.solved||item.shown)return;const correct=eq(ans,q.answer);if(item.attempts===0)record(id,correct&&!item.hinted);item.attempts++;item.solved=correct;item.submitted=ans;item.draft=correct?ans:'';save();render();main.querySelector('.feedback')?.scrollIntoView({block:'center'});return;}
 const test=state.exams[id];test.answers[test.pos]=ans;if(test.pos<test.items.length-1){test.pos++;save();render();main.focus();window.scrollTo(0,0);return;}
 const entry={...test,scope:id,uid:Date.now().toString(36),date:Date.now(),score:0};entry.items.forEach((it,i)=>{const ok=eq(entry.answers[i],obj(it).answer);record(it.id,ok);if(ok)entry.score++});state.history.unshift(entry);state.history=state.history.slice(0,25);delete state.exams[id];save();go('report/'+entry.uid);
});
window.addEventListener('hashchange',()=>render(true));render();

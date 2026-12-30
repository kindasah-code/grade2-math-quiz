'use strict';
const $ = id => document.getElementById(id);
const num = n => String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const unique = a=>[...new Set(a)];
const norm = s=>s.replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').trim();
const item = id=>words.find(w=>w.id===id);
const shuffle = a=>{
  const out=[...a];
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
};
const paths={
 star:'M12 2 15 8.4 22 9.4 17 14.4 18.2 21.5 12 18 5.8 21.5 7 14.4 2 9.4 9 8.4Z',
 cards:'M8 3h11q2 0 2 2v12q0 2-2 2H8q-2 0-2-2V5q0-2 2-2ZM2 7v12q0 3 3 3h11M11 8h5m-5 5h3',
 quiz:'M9 4H5q-2 0-2 2v14q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-4M9 2h6v4H9ZM8 14l3 3 6-7',
 list:'M3 4h18v16H3ZM3 9h18M3 14h18M15 4v16',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 mix:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
 left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
 meaning:'M4 8.5h16M4 15.5h16',
 opposite:'M3 8h18l-5-5m5 13H3l5 5M21 8l-5 5M3 16l5-5',
 example:'M7 17H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 4Zm0-9h10m-7 4h7',
 explanation:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4M9 9q0-2 2-3',
 pos:'M3 4h9l10 10-8 8L3 11ZM9 8a1.3 1.3 0 1 1-2.6 0A1.3 1.3 0 1 1 9 8',
 base:'M4 21h16M12 21v-5Q3 16 3 8q9 0 9 8v-5Q12 2 21 2q0 9-9 9',
 root:'M12 3v18M2 9h20M12 10l-6 4-2 5m2-5 2 5m4-9 6 4 2 5m-2-5-2 5M12 5 8 2m4 4 5-3',
 singular:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 dual:'M2 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0m12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 plural:'M8 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0m12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0'
};
const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const key='lughaty.grade2.part1.v1';
let state={flags:[],seen:[],unit:'',lesson:'',marked:false,order:[],index:0,quiz:null};
function storageError(){ $('storage').textContent='التخزين غير متاح. سيبقى التقدّم حتى إغلاق الصفحة فقط.'; }
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageError()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{storageError()}}
let tab='cards', flipped=false, hint=false, query='', topic='book', count=5;
let s=state, timer;
if(window.location?.hash==='#table'){tab='list';s.unit=s.lesson='';s.marked=false}
else if(s.quiz&&!s.quiz.done)tab='quiz';
function notify(t){clearTimeout(timer);$('notice').textContent=t;timer=setTimeout(()=>$('notice').textContent='',3200)}
const flagged=w=>s.flags.includes(w.id);
const pool=()=>words.filter(w=>(!s.unit||w.unit===s.unit)&&(!s.lesson||w.lesson===s.lesson)&&(!s.marked||flagged(w)));
const opts=(all,values,selected)=>'<option value="">'+all+'</option>'+values.map(v=>`<option ${v===selected?'selected':''}>${v}</option>`).join('');
function controls(){
 $('review').innerHTML=icon('star')+' مراجعتي <b>'+num(s.flags.length)+'</b>';
 $('review').setAttribute('aria-pressed',s.marked);
 $('nav').innerHTML=Object.entries({cards:'بطاقات',quiz:'اختبار',list:'جدول الكلمات'}).map(([id,t])=>`<button data-a="tab" data-id="${id}" aria-pressed="${tab===id}">${icon(id)}${t}</button>`).join('');
 $('unit').innerHTML=opts('كل الوحدات',unique(words.map(w=>w.unit)),s.unit);
 $('lesson').innerHTML=opts('كل الدروس',unique(words.filter(w=>!s.unit||w.unit===s.unit).map(w=>w.lesson)),s.lesson);
 $('scope').hidden=!!(tab==='quiz'&&s.quiz);
}
function resetDeck(){s.order=pool().map(w=>w.id);s.index=0;flipped=hint=false;query='';save()}
function syncDeck(){
 const ids=pool().map(w=>w.id);
 s.order=s.order.filter(id=>ids.includes(id)).concat(ids.filter(id=>!s.order.includes(id)));
 s.index=Math.max(0,Math.min(s.index,s.order.length-1));
}
function star(w,small=false){
 const t=flagged(w)?'في مراجعتي':'أضف للمراجعة';
 return `<button class="star ${small?'small':''}" aria-label="${flagged(w)?'أزل من المراجعة':'أضف للمراجعة'} · ${w.word}" aria-pressed="${flagged(w)}" data-a="star" data-id="${w.id}">${icon('star')}${small?'':t}</button>`;
}
function toggleFlag(id){
 const w=item(id),was=flagged(w);
 s.flags=was?s.flags.filter(x=>x!==id):[...s.flags,id];
 if(s.marked&&was){flipped=hint=false}
 save();notify(was?'أُزيلت من مراجعتي':'حُفظت في مراجعتي ★');
 if(s.marked&&tab!=='quiz'){render();return}
 controls();
 document.querySelectorAll('[data-a="star"][data-id="'+id+'"]').forEach(el=>{const focus=el===document.activeElement;el.outerHTML=star(w,el.classList.contains('small'));if(focus)document.querySelector('[data-a="star"][data-id="'+id+'"]')?.focus({preventScroll:true})});
}
function sound(w,example=false){
 return 'speechSynthesis' in window?`<button data-a="${example?'hearExample':'hear'}" data-id="${w.id}" class="sound" aria-label="${example?'استمع للجملة':'استمع للكلمة'}">${icon('sound')}</button>`:'';
}
function say(text){
 const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=0.82;
 const synth=window.speechSynthesis;
 const voice=synth.getVoices().find(v=>v.lang.startsWith('ar'));
 if(voice)u.voice=voice;
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notify('تعذّر النطق. تحقّق من توفر صوت عربي في جهازك.')};
 synth.cancel();synth.speak(u);
}
const ref=w=>`<span class="ref">${w.unit} · ${w.lesson} · ص ${num(w.page)}</span>`;
const opposite=w=>w.opposite||'لا ضِدَّ مُبَاشِرًا لَهَا';
const pos=w=>w.pos+' · '+w.detail;
const forms={singular:'المفرد',dual:'المثنّى',plural:'الجمع'};
const inflections=w=>Object.entries(forms).filter(([k])=>w[k]).map(([k,v])=>[v,w[k]]);
// Keep the visual cues consistent without adding symbols to spoken labels or exports.
const cue=k=>`<span class="cue cue-${k}" aria-hidden="true">${icon(k)}</span>`;
const field=(k,label)=>`<span class="field">${cue(k)}<span>${label}</span></span>`;
const row=(k,label,v)=>`<div><dt>${field(k,label)}</dt><dd>${v}</dd></div>`;
const example=w=>`<div class="example">${field('example','مثال')}<span>${w.example}</span>${sound(w,true)}</div>`;
function details(w){
 const other=Object.entries(forms).filter(([k])=>w[k]).map(([k,label])=>row(k,label,w[k])).join('');
 return `<p class="explain">${field('explanation','الشرح')}<span>${w.explanation}</span></p>
 <dl>${row('meaning','المعنى أو المرادف',w.meaning)}
 ${row('opposite',w.contextual?'العكس في الجملة':'الضدّ',opposite(w))}
 ${row('pos','النوع',pos(w))}${row('base','الأصل',w.base)}${row('root','الجذر',w.root)}${other}</dl>
 ${example(w)}`;
}
const progress=(i,n,label)=>`<div class="progress"><b>${label} ${num(i)} من ${num(n)}</b><progress max="${n}" value="${i}"></progress></div>`;
const action=(k,t,cls='',disabled=false)=>`<button data-a="${k}" class="${cls}" ${disabled?'disabled':''}>${t}</button>`;
const empty=()=>`<div class="panel center"><h2>${s.flags.length?'لا توجد كلمات محفوظة في هذا الدرس':'قائمة المراجعة فارغة'}</h2><p>اضغط على النجمة بجوار الكلمة لتعود إليها هنا.</p>${action('all','عرض كل الكلمات','primary')}</div>`;
function cards(){
 syncDeck();
 if(!s.order.length)return empty();
 const w=item(s.order[s.index]),end=s.index===s.order.length-1;
 return `<div class="bar">${progress(s.index+1,s.order.length,'البطاقة')}${action('mix',icon('mix')+'اخلط','plain',s.order.length<2)}</div>
 <article class="deck ${flipped?'back':''}">
 <div class="bar">${ref(w)}${star(w)}</div>
 <div class="face"><div><div class="word"><h2>${w.word}</h2>${sound(w)}</div>
 ${flipped?'':`<p>${w.id===29?'يَشُقُّ طَرِيقَهُ إِلَى سَطْحِ الْأَرْضِ':'هَلْ تَعْرِفُ الْمَعْنَى؟'}</p>
 <div class="actions">${action('flip',icon('meaning')+' اكشف المعنى','primary')}${action('hint',icon('example')+(hint?'أخفِ الجملة':'في جملة'),'soft')}</div>`}</div>
 ${flipped?'':'<img alt="" src="garden.svg" width="255" height="207">'}</div>
 ${flipped?details(w):hint?example(w):''}
 </article>
 <div class="bar turn">${action('prev',icon('right')+' السابقة','soft',!s.index)}
 ${flipped?action('flip',icon('meaning')+'أخفِ المعنى','plain'):''}
 ${action('next',end?'من البداية':'التالية '+icon('left'),'primary')}</div>
 <p class="note">كشفتَ معاني ${num(s.order.filter(i=>s.seen.includes(i)).length)} من ${num(s.order.length)} في هذه المجموعة.</p>`;
}
const modes={book:'تدريبات الكتاب',meaning:'المعنى',opposite:'الضدّ',pos:'نوع الكلمة',root:'الجذر',explanation:'خمّن الكلمة',number:'المفرد والمثنّى والجمع',mix:'اختبار منوّع'};
const eligible=(w,t)=>t==='number'?!!inflections(w).length:t!=='opposite'||!!w.opposite;
function setup(){
 if(!pool().length)return empty();
 const n=pool().filter(w=>eligible(w,topic)).length;
 return `<section class="panel setup"><h2>اخْتَبِرْ نَفْسَكَ</h2>
 <label>ماذا تريد أن تتدرّب عليه؟<select id="topic">${Object.entries(modes).map(([k,v])=>`<option value="${k}" ${topic===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <p>${({book:'سؤال لكل بطاقة بحسب المطلوب في الكتاب، ومن خريطة المفردة عند ورودها.',opposite:'يشمل الكلمات التي لها ضدّ أو مقابل في سياق الدرس فقط.',explanation:'اقرأ الشرح واختر الكلمة المناسبة.',pos:'في العبارات نسأل عن الكلمة الأولى.',number:'تظهر الكلمات التي تتوفّر لها صيغ أخرى في الجدول.'})[topic]||'اختر الإجابة، ثم اقرأ التوضيح.'}</p>
 <label>عدد الأسئلة<select id="count">${[5,10,20].filter(x=>x<n).map(x=>`<option value="${x}" ${x===count?'selected':''}>${num(x)}</option>`).join('')}<option value="0" ${!count||count>=n?'selected':''}>الكل (${num(n)})</option></select></label>
 ${action('start','ابدأ الاختبار '+icon('left'),'primary',!n)}
 <p>${n?'تُضاف الكلمات التي تخطئ فيها أو تختار «لا أعرف» إلى مراجعتي تلقائيًا.':'لا توجد أسئلة من هذا النوع هنا. اختر درسًا أو نوعًا آخر.'}</p></section>`;
}
const random=a=>shuffle(a)[0];
const near=(w,f)=>shuffle(words.filter(v=>v.id!==w.id&&v.pos===w.pos&&v[f])).map(v=>v[f]);
const formsQuiz={
 9:['قِطَارٌ','مَسَارٌ'],18:['مَشْعَرٌ','مَسْجِدٌ'],19:['مَنْسَكٌ','مَشْعَلٌ'],
 22:{dual:['الْحُجْرَةُ','الْحُجُرَاتُ'],plural:['الْحُجْرَةُ','الْحُجْرَتَانِ']},
 26:['قَلَمٌ','عَالِمٌ'],31:['نَخْلَةٌ','ثَمَرَةٌ'],32:['جِذْعِي','جِذْعَايَ']
};
// Hand-picked alternatives for the reverse exercise on each card.
const extraChoice={
 1:'زِيَارَتُهُمْ',2:'تُقَرِّبُنَا مِنْهُمْ',3:'حَنُونٌ',4:'تَنْدَمَ عَلَى خَطَئِكَ',
 5:'رَفْضٌ',6:'غَادَرَ',7:'سَخِطَ',8:'تَأَسَّفَ',10:'نِيَّةٌ',11:'الْحَدِيثُ',
 12:'خَفِيفًا',13:'هَادِئًا',14:'إِيقَادٌ',15:'سُرُورٌ',16:'يَعْلُو',
 17:'الْمُعَظَّمَةُ',20:'يَصِلُ',21:'نَمَا',24:'أَفْرَحُ',25:'أَتْرُكُهُ كَمَا هُوَ',
 27:'يَسْقِينِي',28:'تَيْبَسُ',29:'يُغْلِقُ الطَّرِيقَ',30:'لَيِّنَةٌ',33:'خَفِيفٌ',34:'تَجْذِبُ'
};
function question(w,t){
 if(t==='book')t=w.task==='معنى'?'meaning':w.task==='ضد'?'opposite':random(({22:['dual','plural','pos'],26:['singular','pos'],30:['opposite','pos']})[w.id]||['meaning','opposite','pos']);
 if(t==='mix')t=random(['meaning','opposite','pos','explanation','root','number'].filter(k=>eligible(w,k)));
 if(t==='number')t=random(Object.keys(forms).filter(k=>w[k]));
 let prompt=({meaning:'مَا مَعْنَى',opposite:w.contextual?'مَا الْمَعْنَى الْمُعَاكِسُ فِي الدَّرْسِ':'مَا ضِدُّ',pos:'مَا نَوْعُ',root:'مَا جَذْرُ',explanation:'مَا الْكَلِمَةُ أَوِ الْعِبَارَةُ الْمُنَاسِبَةُ لِهَذَا الشَّرْحِ'})[t]||'ما '+forms[t]+' لكلمة';
 let label=['pos','root','singular','plural','dual'].includes(t)?w.word.split(' ')[0]:w.word;
 let answer=w[t], other=[];
 if(t==='pos')other=['اسم','فعل','حرف'];
 else if(t==='root')other=near(w,t);
 else if(forms[t])other=w.id===22?formsQuiz[22][t]:formsQuiz[w.id];
 else if(t==='explanation'){label=w.explanation;answer=w.word;other=near(w,'word')}
 else{
  if(w.id===29&&t==='opposite')label='يَشُقُّ طَرِيقَهُ إِلَى سَطْحِ الْأَرْضِ';
  if(w.id===29&&t==='meaning')label='يَشُقُّ طَرِيقَهُ';
  if(w.id===15)label='مَكْرُوهٌ فِي «لَمْ يُصِبْهُ مَكْرُوهٌ»';
  if(w.id===26)label='أَعْلَامٌ (أَعْلَامُ الدُّوَلِ)';
  if(w.id===32)label='جِذْعِي (تَقُولُ النَّخْلَةُ)';
  if(w.id===34)label='تَشُدُّ (الْحَبْلَ)';
  const original=w.task==='ضد'?'opposite':'meaning';
  other=t===original?w.distractors:[w[original],extraChoice[w.id]];
  if(w.task==='خريطة'&&t==='opposite')other=[w.meaning,({7:'صَرَخَ',11:'الْجَمِيلُ',16:'يَعْلُو',30:'لَيِّنَةٌ',34:'تَجْذِبُ'})[w.id]];
 }
 const options=shuffle([answer,...unique(other).filter(x=>x&&norm(x)!==norm(answer)).slice(0,2)]);
 return {id:w.id,t,prompt,label,answer,options};
}
function start(items){
 s.quiz={items,index:0,done:false};save();render(true);
}
function answer(i){
 const q=s.quiz,cur=q.items[q.index];
 if(cur.choice!==undefined||q.done)return;
 cur.choice=i;cur.right=cur.options[i]===cur.answer;
 if(!cur.right&&!s.flags.includes(cur.id))s.flags.push(cur.id);
 save();render();
 $('feedback').focus({preventScroll:true});
 $('feedback').scrollIntoView({block:'nearest'});
}
function quiz(){
 const q=s.quiz;
 if(!q)return setup();
 const missed=q.items.filter(x=>!x.right);
 if(q.done)return `<section class="panel center"><h2>نتيجتك ${num(q.items.length-missed.length)} من ${num(q.items.length)}</h2><p>${missed.length?'راجع الكلمات التالية وجرّب مرة أخرى.':'أحسنت! أجبت عن كل الأسئلة إجابة صحيحة.'}</p>
 <div class="actions">${missed.length?action('retry','أعد أسئلة المراجعة','primary'):''}${action('finish','اختبار جديد','soft')}</div>
 ${missed.map(x=>`<details><summary>${item(x.id).word} ${field(x.t,x.answer)}</summary>${details(item(x.id))}</details>`).join('')}</section>`;
 const x=q.items[q.index],w=item(x.id),reveal=x.choice!==undefined;
 return `<div class="bar">${progress(q.index+1,q.items.length,'السؤال')}${action('stop','إنهاء','plain')}</div>
 <article class="panel quiz"><div class="bar">${ref(w)}${star(w)}</div>
 <div class="center"><p class="question">${cue(x.t)}${x.prompt}${x.t==='explanation'?'؟':''}</p><h2>${x.label}${x.t==='explanation'?'':'؟'}</h2></div>
 <div class="options">${x.options.map((v,i)=>`<button data-a="answer" data-id="${i}" ${reveal?'disabled':''} class="${reveal?v===x.answer?'good':i===x.choice?'bad':'':''}">${reveal?v===x.answer?'✓ ':i===x.choice?'✗ ':'':''}${v}</button>`).join('')}</div>
 ${!reveal?action('unknown','لا أعرف · أضف للمراجعة','plain unknown'):`<section id="feedback" tabindex="-1"><h3>${x.right?'أحسنت!': 'الإجابة الصحيحة هي '+x.answer}</h3><p class="explain">${field('explanation','الشرح')}<span>${w.word} · ${w.explanation}</span></p>
 ${action('advance',q.index===q.items.length-1?'عرض النتيجة':'السؤال التالي ←','primary')}
 <details><summary>خريطة الكلمة ومثال</summary>${details(w)}</details></section>`}</article>
 <p class="note">يمكنك فتح البطاقات ثم العودة لإكمال اختبارك.</p>`;
}
const columns=['الكلمة','المعنى أو المرادف','الضدّ أو المقابل','النوع','الأصل','الجذر','مثال','صيغ أخرى','الوحدة','الدرس','الصفحة','تمرين الكتاب','شرح مبسّط'];
const columnKeys=['cards','meaning','opposite','pos','base','root','example','list'];
const columnLabel=j=>field(columnKeys[j],columns[j]);
const values=w=>[w.word,w.meaning,(w.contextual?'في السياق · ':'')+opposite(w),pos(w),w.base,w.root,w.example,inflections(w).map(p=>p.join(' ')).join('، ')||'—',w.unit,w.lesson,w.page,w.task,w.explanation];
const matching=()=>pool().filter(w=>norm(values(w).join(' ')).includes(norm(query)));
function results(){
 const a=matching();
 $('total').textContent=num(a.length)+' من '+num(pool().length);
 $('rows').innerHTML=a.length?`<table><thead><tr>${columns.slice(0,8).map((_,j)=>'<th scope="col">'+columnLabel(j)+'</th>').join('')}</tr></thead><tbody>${a.map(w=>`<tr>${values(w).slice(0,8).map((v,j)=>j?`<td><span class="mobile-label" aria-hidden="true">${columnLabel(j)}</span><span>${v}</span></td>`:`<th scope="row">${star(w,true)}<button data-a="open" data-id="${w.id}" class="plain">${v}</button><small>${w.lesson} · ص ${num(w.page)}</small></th>`).join('')}</tr>`).join('')}</tbody></table>`:'<p>لم أجد كلمة مطابقة. جرّب البحث بكلمة أقصر.</p>';
}
function list(){
 if(!pool().length)return empty();
 return `<div class="tools"><input type="search" id="search" aria-label="بحث في الكلمات والمعاني" placeholder="ابحث عن كلمة أو معنى…"><b id="total"></b>${action('csv','تنزيل الجدول','soft')}${action('json','JSON','soft')}${action('print','طباعة','plain')}</div><p class="note">اضغط على الكلمة لفتح بطاقتها. في العبارات، النوع والأصل والجذر للكلمة الأولى.</p><div id="rows"></div><p class="note">التدريب مبنيّ على فقرة «أنمّي لغتي». الشروح والأمثلة والمعلومات الإضافية للمذاكرة.</p>`;
}
function download(fmt){
 const a=matching();if(!a.length)return notify('لا توجد نتائج للتنزيل');
 const csv=[columns,...a.map(values)].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([fmt==='csv'?'\ufeff'+csv:JSON.stringify(a,null,2)],{type:fmt==='csv'?'text/csv;charset=utf-8':'application/json'}));
 const link=document.createElement('a');link.download='Lughati-2-'+a.length+'.'+fmt;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function render(focus=false){
 if(tab!=='list'&&window.location?.hash==='#table')history.replaceState(null,'',location.pathname);
 controls();
 const active=tab==='quiz'&&s.quiz;
 $('stage').innerHTML=(s.marked&&!active?'<div class="filter">★ كلمات المراجعة فقط '+action('all','عرض الكل','plain')+'</div>':'')+(tab==='cards'?cards():tab==='quiz'?quiz():list());
 if($('search')){$('search').value=query;results()}
 save();
 if(focus){
  $('stage').focus({preventScroll:true});
  if($('stage').getBoundingClientRect().top<0)$('stage').scrollIntoView({block:'start'});
 }
}
$('review').onclick=()=>{
 s.marked=!s.marked;s.unit=s.lesson='';if(tab==='quiz'&&s.quiz)tab='cards';resetDeck();render();
};
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;results()}});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='unit'||id==='lesson'){s[id]=value;if(id==='unit')s.lesson='';resetDeck()}
 if(id==='topic')topic=value;
 if(id==='count'){count=Number(value);return}
 render();$(id)?.focus({preventScroll:true});
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-a]');if(!btn||btn.disabled)return;
 const a=btn.dataset.a,id=Number(btn.dataset.id),q=s.quiz;
 switch(a){
 case 'tab':tab=btn.dataset.id;break;
 case 'star':return toggleFlag(id);
 case 'hear':return say(item(id).word);
 case 'hearExample':return say(item(id).example);
 case 'all':s.unit=s.lesson='';s.marked=false;resetDeck();break;
 case 'open':syncDeck();s.index=s.order.indexOf(id);tab='cards';flipped=true;hint=false;window.scrollTo(0,0);break;
 case 'mix':{const before=s.order[s.index];s.order=shuffle(s.order);if(s.order[0]===before&&s.order.length>1)s.order.push(s.order.shift());s.index=0;flipped=hint=false;break;}
 case 'flip':flipped=!flipped;break;
 case 'hint':hint=!hint;break;
 case 'prev':case 'next':s.index=a==='next'?(s.index+1)%s.order.length:Math.max(0,s.index-1);flipped=hint=false;break;
 case 'start':{
  count=Number($('count').value);
  const bag=shuffle(pool().filter(w=>eligible(w,topic)));
  return start(bag.slice(0,count||bag.length).map(w=>question(w,topic)));
 }
 case 'unknown':return answer(-1);
 case 'answer':return answer(id);
 case 'advance':if(q.index+1===q.items.length)q.done=true;else q.index++;break;
 case 'retry':return start(q.items.filter(x=>!x.right).map(({choice,right,...x})=>({...x,options:shuffle(x.options)})));
 case 'stop':if(!confirm('إنهاء الاختبار الحالي؟ ستبقى كلمات المراجعة محفوظة.'))return;s.quiz=null;break;
 case 'finish':s.quiz=null;break;
 case 'csv':case 'json':return download(a);
 case 'print':return window.print();
 }
 if(tab==='cards'&&flipped&&!s.seen.includes(s.order[s.index]))s.seen.push(s.order[s.index]);
 render(true);
});
render();

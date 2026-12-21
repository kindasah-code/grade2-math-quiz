const student=document.getElementById("student"), share=document.getElementById("share")
const slot=new URLSearchParams(location.search).get('student')||'1'
for(let i=1;i<=8;i++)student.add(new Option("الطالب "+digits(i),i))
student.value=/^[1-8]$/.test(slot)?slot:'1'
const storageKey="khutwa4v1:"+student.value
student.onchange=()=>{stop();location.replace(location.pathname+"?student="+student.value)}
share.onclick=async()=>{
 const url=location.origin+location.pathname
 try{
 if(navigator.share){await navigator.share({title:'خطوة | رياضيات رابع',url});return}
 await navigator.clipboard.writeText(url);share.textContent='تم نسخ الرابط'
 setTimeout(()=>share.textContent='مشاركة الاختبار ↗',2400)
 }catch(e){if(e.name!=='AbortError')prompt('انسخ رابط الاختبار',url)}
}
const app=document.getElementById('app'),dlg=document.getElementById('dlg'),scope=document.getElementById('scope'),len=document.getElementById('len'),defer=document.getElementById('defer')
const link='https://kotobisa.com/p4/math/f1/'
chapters.forEach((x,i)=>scope.add(new Option(digits(i+1)+' · '+x,i)))
let state,selected=null,synth=window.speechSynthesis,utter
function sizes(){
let all=scope.value==-1
len.innerHTML=''
;(all?[6,12,24,36]:[3,6,12]).forEach((x,i)=>len.add(new Option(digits(x)+(x<=10?' أسئلة':' سؤالًا')+' · '+(all?['سريع','متوسط','موسّع','شامل']:['سريع','شامل','تدريب مكثّف'])[i],x)))
document.getElementById('hint').textContent=all?'كل ٦ أسئلة تغطّي الفصول الستة. الشامل يختبر الأنواع الـ٣٦.':'في التدريب المكثّف تحلّ نسختين من كل نوع.'
}
function settings(){stop();scope.value=state.scope;sizes();len.value=state.size;defer.checked=state.defer;dlg.showModal()}
function shuffle(a){for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function item(id,v){return {id,v,order:shuffle([0,1,2,3])}}
function start(s=-1,n=6,d=false,first=false){
let rows=[],types=chapters.map(()=>first?[0,1,2,3,4,5]:shuffle([0,1,2,3,4,5])),seed=Math.floor(Math.random()*16)
for(let i=0;rows.length<n;i++){
let cs=s<0?(first?[2,0,1,3,4,5]:shuffle([0,1,2,3,4,5])):[s]
for(let c of cs)rows.push(item(c*6+types[c][i%6],first?0:(seed+c+i%6+Math.floor(i/6))%16))
}
state={rows,scope:s,size:n,defer:d};render()}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
function stop(){utter=null;synth?.cancel();let b=document.querySelector('#speak');if(b)b.textContent='استمع للسؤال'}
function listen(index){
if(utter){stop();return}
let r=state.rows[index],q=make(r.id,r.v),b=document.querySelector('#speak'),msg=document.querySelector('#msg')
function failed(){stop();msg.textContent='تعذّرت القراءة. جرّب متصفحًا يدعم النطق وثبّت صوتًا عربيًا من إعدادات الجهاز.'}
if(!synth||!window.SpeechSynthesisUtterance)return failed()
let voices=synth.getVoices().filter(x=>/^ar\b/i.test(x.lang))
let u=utter=new SpeechSynthesisUtterance(q.title+' '+q.say)
u.voice=voices.find(x=>x.localService&&x.lang==='ar-SA')||voices.find(x=>x.localService)||voices[0]||null
u.lang=u.voice?.lang||'ar-SA';u.rate=.86;u.onend=()=>{if(u===utter)stop()};u.onerror=()=>{if(u===utter)failed()};b.textContent='إيقاف القراءة';synth.speak(u)
}
function review(q,r){
return '<div class="feedback"><b>'+(r.a===0?'أحسنت، إجابة صحيحة!':'الإجابة الصحيحة هي '+fmt(q.answers[0]))+'</b><p>'+digits(q.why)+'</p><a href="'+link+'" target="_blank" rel="noopener">فهرس الكتاب ↗</a> · '+q.skill+' · ص '+digits(q.page)+'</div>'
}
function fmt(s){return '<bdi dir="'+(/^[0-9]/.test(s)?'ltr':'rtl')+'">'+digits(s)+'</bdi>'}
function render(){
stop();persist();selected=null;window.scrollTo(0,0)
let rows=state.rows,i=rows.findIndex(r=>r.a===undefined)
if(i<0)return result()
let r=rows[i],q=make(r.id,r.v)
app.innerHTML='<div class="row"><b>السؤال '+digits(i+1)+' من '+digits(rows.length)+'</b><span class="muted">'+(state.retry?'مراجعة الأخطاء':state.scope>=0?'تدريب الفصل':rows.length===6?'اختبار سريع':'اختبار متنوّع')+'</span></div><div class="track">'+rows.map((x,j)=>'<i class="'+(j===i?'now':j>i?'':state.defer?'now':x.a===0?'yes':'no')+'"></i>').join('')+'</div><article><div class="row"><span class="tag">'+chapters[q.c]+'</span><button class="listen" onclick="listen('+i+')"><svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg><span id="speak">استمع للسؤال</span></button></div><small id="msg" role="status"></small><h1>'+digits(q.title)+'</h1>'+(q.fig?'<div class="figure">'+q.fig.replace(/>[^<>]+</g,s=>digits(s))+'</div>':'')+'<div class="answers '+(q.answers.some(x=>x.length>11)?'long':'')+'">'+r.order.map((x,j)=>'<button class="option" aria-pressed="false"><b>'+'أبجد'[j]+'</b>'+fmt(q.answers[x])+'</button>').join('')+'</div><div id="fb" aria-live="polite"></div><footer><aside>اختر إجابة واحدة</aside><button class="primary" id="go" disabled>تحقّق من إجابتي</button></footer></article>'
let buttons=[...app.querySelectorAll('.option')],go=document.getElementById('go'),next=i===rows.length-1?'عرض النتيجة':'السؤال التالي ←'
if(state.defer)go.textContent=next
buttons.forEach((b,j)=>b.onclick=()=>{selected=r.order[j];buttons.forEach(x=>{x.classList.toggle('chosen',x===b);x.setAttribute('aria-pressed',x===b)});go.disabled=false})
go.onclick=()=>{
stop();r.a=selected
if(state.defer)return render()
persist();buttons.forEach((x,j)=>{x.disabled=true;x.classList.remove('chosen');if(!r.order[j])x.classList.add('good');else if(r.order[j]===selected)x.classList.add('bad')})
document.getElementById('fb').innerHTML=review(q,r);go.textContent=next;go.onclick=render;app.querySelector('aside').textContent=selected===0?'ممتاز!':'راجع الحل ثم تابع';go.scrollIntoView({block:'nearest',behavior:'smooth'})
}}
function retry(){let prev=state;state={...prev,previous:prev,retry:true,defer:false,rows:prev.rows.filter(r=>r.a!==0).map(r=>item(r.id,(r.v+1)%16))};render()}
function back(){state=state.previous;render()}
function result(){
let rows=state.rows,miss=rows.filter(x=>x.a!==0)
app.innerHTML='<article><h1>'+(state.retry?'نتيجة المراجعة':'نتيجة الاختبار')+'</h1><div class="score">'+digits(rows.length-miss.length)+' من '+digits(rows.length)+'</div><p class="center">'+(miss.length?'افتح أي سؤال لمراجعة الحل.':'أحسنت! كل إجاباتك صحيحة.')+'</p><div class="row wrap">'+(miss.length?'<button class="primary" onclick="retry()">تدرّب على أخطائي</button>':'')+'<button class="soft" onclick="settings()">اختبار جديد</button>'+(state.retry?'<button onclick="back()">النتيجة السابقة</button>':'')+'</div><h2>مراجعة المهارات</h2>'+rows.map((r,j)=>{let q=make(r.id,r.v);return '<details><summary>'+digits(j+1)+' · '+q.skill+'　'+(r.a===0?'✓ صحيح':'للمراجعة')+'</summary><p>'+digits(q.title)+'</p><div class="figure">'+q.fig.replace(/>[^<>]+</g,s=>digits(s))+'</div>إجابتك '+fmt(q.answers[r.a])+review(q,r)+'</details>'}).join('')+'<p class="muted">الصفحات بحسب فهرس الجزء الأول ١٤٤٨هـ وقد تختلف في طبعتك.</p></article>'
}
try{state=JSON.parse(localStorage.getItem(storageKey))}catch{}
if(state)render();else start(-1,6,false,true)

(() => {
  const pick = (items, index) => items[index % items.length];
  const list = items => items.map(n).join('، ');
  const eq = (a, op, b, result) => m(a + ' ' + op + ' ' + b + ' = ' + result);
  const mul = (a, b) => eq(a, '×', b, a * b);
  const ordered = (choices, seed) => {
    const offset = seed % choices.length;
    return choices.slice(offset).concat(choices.slice(0, offset));
  };
  const tenColor = '#08756d';
  const rods = count => Array.from({length:count}, () =>
    '<span style="display:inline-block;width:9px;height:50px;border:1px solid #075c55;border-radius:2px;background:repeating-linear-gradient(to top,' + tenColor + ' 0 4px,#c9efe7 4px 5px)"></span>').join('');
  const cubes = count => Array.from({length:count}, () =>
    '<span style="display:inline-block;width:9px;height:9px;border:1px solid #82500a;border-radius:2px;background:#f0b956"></span>').join('');
  function blocks(tens, units, groups) {
    const group = '<div style="display:flex;align-items:flex-end;gap:3px;border:1px solid #9caeb5;border-radius:8px;padding:7px;background:#fff">' +
      rods(tens) + '<span style="display:grid;grid-template-columns:repeat(2,9px);gap:2px;margin-inline-start:4px">' + cubes(units) + '</span></div>';
    return '<figure style="margin:.75rem 0;text-align:center"><div aria-hidden="true" style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap">' +
      group.repeat(groups) + '</div><figcaption style="font-size:.9rem;margin-block-start:6px">كل إطار مجموعة فيها ' +
      n(tens) + ' من قضبان العشرات و' + n(units) + ' من مكعبات الآحاد. كل قضيب يساوي عشرة مكعبات.</figcaption></figure>';
  }
  function dotArray(rows, cols) {
    const dot = '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + tenColor + '"></span>';
    return '<figure style="margin:.75rem 0;text-align:center"><div aria-hidden="true" dir="ltr" style="display:inline-grid;grid-template-columns:repeat(' +
      cols + ',10px);gap:5px;padding:10px;border:1px solid #94bdb3;border-radius:8px">' + dot.repeat(rows * cols) +
      '</div><figcaption style="font-size:.9rem">' + n(rows) + ' صفوف متساوية، في كل صف ' + n(cols) + ' نقاط.</figcaption></figure>';
  }
  lesson(5,'5-1','القواسم والمضاعفات',139,
    'إذا وزّعت أشياء في مجموعات متساوية ولم يبقَ شيء، فعدد المجموعات قاسم للعدد الكلي. ولإيجاد مضاعفات عدد، ابدأ به وأضفه مرة بعد مرة، والصفر أيضًا من مضاعفاته.',
    ['رتّب ١٢ خرزة في ٣ صفوف، في كل صف ٤ خرزات. ' + mul(3,4) + '.' + dotArray(3,4),
     'إذن ٣ و٤ قاسمان للعدد ١٢. وبالعكس، ١٢ مضاعف لكل منهما.',
     'لإيجاد كل القواسم، ابحث عن أزواج حاصل ضربها ١٢. الأزواج هي ١ مع ١٢، و٢ مع ٦، و٣ مع ٤.'],
    v => {
      const k = Math.floor(v / 3);
      if (v % 3 === 0) {
        const total = pick([18,20,24,30,28,36,32,40], k);
        const factors = Array.from({length: total}, (_,i)=>i+1).filter(i=> total % i === 0);
        const answer = list(factors);
        const pairs = factors.filter(x=>x*x<=total).map(x=>m(x + ' × ' + total/x)).join('، ');
        return {prompt:'أي قائمة تضم جميع قواسم العدد ' + n(total) + '؟', answer,
          choices: ordered([answer,list(factors.slice(1)),list([...factors.slice(0,-1),total+1]),list([total,total*2,total*3])],k+1),
          diagnose:response=>response===normalize(list([total,total*2,total*3]))?'هذه القائمة تعدّ قفزات بعدد ثابت، فتعطي مضاعفات. ابحث هذه المرة عن أعداد تقسم العدد دون باقٍ.':'تذكّر أن ١ والعدد نفسه قاسمان أيضًا. اختبر كل عدد في القائمة بالقسمة.',hint:'ابحث عن أزواج أعداد حاصل ضربها العدد المطلوب. ابدأ بالواحد والعدد نفسه.',
          steps:['أزواج الضرب التي تعطي ' + n(total) + ' هي ' + pairs + '.','اكتب الأعداد التي ظهرت في هذه الأزواج مرة واحدة. القواسم هي ' + answer + '.']};
      }
      if (v % 3 === 1) {
        const factor = pick([4,7,6,8,9,3,5], k);
        const first = 2 + k%4, a = factor*first, answer = a+2*factor;
        return {prompt:'نعدّ بمضاعفات ' + n(factor) + '. ما العدد الذي يأخذ مكان المربع في ' + m(a+' ، '+(a+factor)+' ، □ ، '+(a+3*factor)) + '؟',
          answer, hint:'انظر إلى الفرق بين أول عددين، ثم أضفه إلى العدد الذي قبل المربع.',
          steps:['الزيادة بين كل عدد والذي يليه هي ' + n(factor) + '.','نضيفها فنحصل على ' + eq(a+factor,'+',factor,answer) + '.','للتحقق نضيفها مرة أخرى، فنصل إلى ' + n(a+3*factor) + ' كما في السؤال.']};
      }
      const rows = 3 + k%3, cols = 3 + (k+1)%4, total=rows*cols;
      const answer = n(rows)+' قاسم للعدد '+n(total);
      return {prompt:'أي جملة تصف علاقة عدد الصفوف بعدد النقاط كلها؟', visual:dotArray(rows,cols), answer,
        choices: ordered([answer,n(total)+' قاسم للعدد '+n(rows),n(rows)+' مضاعف للعدد '+n(total)],k+2),
        hint:'إذا أمكن تقسيم النقاط على عدد الصفوف دون باقٍ، فماذا نسمّي عدد الصفوف؟',
        steps:['عدد النقاط كلها يساوي '+mul(rows,cols)+'.','قسمة '+n(total)+' على '+n(rows)+' تعطينا '+n(cols)+' دون باقٍ. إذن '+answer+'، و'+n(total)+' مضاعف للعدد '+n(rows)+'.']};
    });

  lesson(5,'5-2','الضرب في مضاعفات ١٠ و١٠٠ و١٠٠٠',142,
    'فكّر في قيمة المنزلة. ثلاث مئات مضروبة في أربعة تعطينا اثنتي عشرة مئة. ابدأ بحقيقة الضرب الصغيرة، ثم احسب قيمتها بالعشرات أو المئات أو الألوف.',
    ['في ٤ صناديق، في كل واحد ٣٠٠ قطعة.','أحسب عدد المئات أولًا. '+mul(4,3)+'.','١٢ مئة تساوي ١٢٠٠، إذن '+mul(4,300)+'.'],
    v => {
      const unit = [10,100,1000][v%3], digit = 2 + (Math.floor(v/3)+v%3)%8, groups=2+(v*3+Math.floor(v/5))%8;
      const number=digit*unit, answer=groups*number;
      const unitLabel=unit===10?'عشرات':unit===100?'مئات':'آلاف';
      const prompt = v%2 ? 'في كل حزمة '+n(number)+' ورقة. كم ورقة في '+n(groups)+' حزم مثلها؟' : 'احسب '+m(number+' × '+groups)+'.';
      return {prompt,answer,diagnose:response=>{const g=Number(response);if(g===digit*groups)return 'حسبت حقيقة الضرب. الآن فكّر في منزلتها: هل تعدّ عشرات أم مئات أم ألوفًا؟';if(g===answer/10||g===answer*10)return 'راجع عدد الأصفار. اكتب '+n(number)+' على صورة '+m(digit+' × '+unit)+' قبل إكمال الضرب.';return '';},hint:'احسب '+m(digit+' × '+groups)+' أولًا. تذكّر أن كل وحدة تحسبها هنا تساوي '+n(unit)+'.',
        steps:[n(number)+' يعني '+n(digit)+' من '+unitLabel+'.',mul(digit,groups)+'، فيكون لدينا '+n(digit*groups)+' من '+unitLabel+'.',mul(digit*groups,unit)+'. إذن الناتج '+n(answer)+'.']};
    });

  lesson(5,'5-3','هل الإجابة معقولة؟',145,
    'قبل أن تقبل ناتجًا، قرّب العدد الكبير واضربه ذهنيًا. قارن تقديرك بالإجابة المقترحة. إذا كان أحدهما بالمئات والآخر بالعشرات فقط، فراجع الحساب.',
    ['حسبت هند عدد المقاعد في ٤ قاعات، في كل قاعة ٥٢ مقعدًا. هل ٢٨ مقعدًا معقول؟',
      'نقرّب ٥٢ إلى ٥٠، فنحصل على '+mul(4,50)+'.',
      '٢٨ أقل حتى من عدد مقاعد قاعة واحدة. نتوقع عددًا قريبًا من ٢٠٠، لذلك نراجع الإجابة.'],
    v => {
      const a=pick([39,51,79,62,98,41,69,81],v), b=3+Math.floor(v/2)%6;
      const rounded=Math.round(a/10)*10, estimate=rounded*b, exact=a*b;
      const good=(v%4===1||v%4===2);
      const proposed = good?exact:(v%4===0?Math.round(estimate/10):estimate*10);
      const answer=good?'نعم، العدد قريب من تقديري':'لا، العدد بعيد عن تقديري';
      return {prompt:'في كل علبة '+n(a)+' خرزة. قالت مها إن في '+n(b)+' علب '+n(proposed)+' خرزة. هل عددها معقول؟',
        answer,choices:ordered([answer,good?'لا، العدد بعيد عن تقديري':'نعم، العدد قريب من تقديري'],v),
        hint:'قرّب عدد الخرز في علبة إلى أقرب عشرة، ثم اضربه في عدد العلب.',
        steps:['أقرب عشرة إلى '+n(a)+' هي '+n(rounded)+'.','نتوقع نحو '+n(estimate)+' خرزة لأن '+mul(rounded,b)+'.',
          'العدد المقترح '+n(proposed)+(good?' قريب من ':' بعيد عن ')+n(estimate)+'، لذا '+(good?'نقبل معقوليته.':'نراجع الحساب.')+' والعدد الدقيق هو '+n(exact)+'.']};
    });

  lesson(5,'5-4','تقدير نواتج الضرب',147,
    'قرّب العامل الكبير إلى المنزلة المطلوبة وأبقِ العامل الصغير كما هو. اضرب بعد التقريب واستعمل كلمة «تقريبًا» عند كتابة الناتج.',
    ['لتقدير '+m('186 × 3')+' إلى أقرب مئة، انظر إلى العشرات في ١٨٦.','في منزلة العشرات ٨، فنقرّب ١٨٦ إلى ٢٠٠.','نحسب '+mul(200,3)+'، فيكون التقدير ٦٠٠ تقريبًا.'],
    v => {
      const place=[10,100,1000][v%3], word=['عشرة','مئة','ألف'][v%3];
      const leading=2+Math.floor(v/3)%6, rem=pick([0.3,0.72,0.54,0.47,0.87,0.25,0.63],v+Math.floor(v/4));
      const a=leading*place+Math.round(place*rem), b=2+(v*3+Math.floor(v/4))%8;
      const rounded=Math.round(a/place)*place, answer=rounded*b;
      return {prompt:'قدّر '+m(a+' × '+b)+' بتقريب '+n(a)+' إلى أقرب '+word+'.',answer,
        diagnose:response=>Number(response)===a*b?'هذا هو الناتج الدقيق. المطلوب تقدير. قرّب العامل الكبير أولًا، ثم اضرب.':'',hint:'قارن '+n(a)+' بالعددين '+n(leading*place)+' و'+n((leading+1)*place)+'. إذا كان في المنتصف تمامًا، فنقرّبه إلى العدد الأكبر.',
        steps:['المسافة إلى '+n(leading*place)+' هي '+n(a-leading*place)+'، وإلى '+n((leading+1)*place)+' هي '+n((leading+1)*place-a)+'.',
          (a-leading*place === (leading+1)*place-a ? 'المسافتان متساويتان، فنختار العدد الأكبر. ' : '')+'نقرّب '+n(a)+' إلى '+n(rounded)+' ونُبقي '+n(b)+' كما هو.','تقدير الناتج هو '+mul(rounded,b)+' تقريبًا.']};
    });

  lesson(5,'5-5','ضرب عدد من رقمين دون إعادة التجميع',151,
    'فكّك العدد إلى عشرات وآحاد. اضرب كل جزء في العامل نفسه، ثم اجمع الناتجين. عندما يكون حاصل ضرب الآحاد أقل من عشرة، تبقى الآحاد في منزلتها.',
    ['لحساب '+m('32 × 3')+'، فكّك ٣٢ إلى ٣٠ و٢.','ثلاث مرات ٢ تساوي ٦ آحاد. وثلاث مرات ٣٠ تساوي ٩٠.','نجمع الجزأين فنحصل على '+eq(90,'+',6,96)+'.'],
    v => {
      const [a,b]=pick([[21,4],[32,2],[31,3],[43,2],[12,4],[23,3],[42,2],[22,4],[11,7],[13,3],[34,2]],v);
      const ten=Math.floor(a/10)*10, one=a%10, answer=a*b;
      return {prompt:v%2?'في كل مغلّف '+n(a)+' بطاقة. كم بطاقة في '+n(b)+' مغلّفات؟':'ما ناتج '+m(a+' × '+b)+'؟',
        visual:v%3===0?blocks(ten/10,one,b):undefined, answer,
        hint:'اكتب '+n(a)+' على صورة '+m(ten+' + '+one)+'، واضرب كل جزء في '+n(b)+'.',
        steps:['نضرب الآحاد فنجد '+mul(one,b)+'.','نضرب العشرات بقيمتها فنجد '+mul(ten,b)+'.','نجمع الجزأين. '+eq(ten*b,'+',one*b,answer)+'.']};
    });

  lesson(5,'5-ex','استكشاف إعادة التجميع بالمكعبات',155,
    'تخيّل أن كل عشرة مكعبات صغيرة تُستبدل بقضيب عشرات واحد. يبقى العدد الكلي كما هو، ويسهل بعدها جمع القضبان والمكعبات.',
    ['لتمثيل '+m('16 × 2')+'، ارسم مجموعتين. ضع في كل مجموعة قضيبًا و٦ مكعبات.'+blocks(1,6,2),'عندك الآن قضيبان و١٢ مكعبًا. استبدل ١٠ مكعبات بقضيب جديد.','صار معك ٣ قضبان ومكعبان. قيمتها ٣٢.'],
    v => {
      const [a,b]=pick([[14,3],[17,2],[16,4],[13,4],[18,3],[15,3],[26,2],[25,3],[28,3],[19,4]],v);
      const tens=Math.floor(a/10), units=a%10, total=units*b, newTens=Math.floor(total/10), left=total%10;
      const kind=v%3;
      const prompt=['كم قضيب عشرات جديدًا يمكنك تكوينه من المكعبات الصغيرة وحدها؟',
        'بعد تحويل كل عشرة مكعبات إلى قضيب، كم مكعب آحاد يبقى؟','بعد إعادة التجميع، كم قضيب عشرات لديك إذا حسبت القضبان القديمة والجديدة معًا؟'][kind];
      return {prompt:'يمثّل الرسم '+m(a+' × '+b)+'. '+prompt,answer:[newTens,left,tens*b+newTens][kind],
        visual:blocks(tens,units,b),
        hint:'اجمع المكعبات الصغيرة في كل الإطارات. كل عشرة منها تعطي قضيبًا جديدًا.',
        steps:['عدد المكعبات الصغيرة '+mul(units,b)+'.','نفكّك '+n(total)+' إلى '+n(newTens)+' من العشرات و'+n(left)+' من الآحاد.',
          'القضبان القديمة عددها '+n(tens*b)+'، والجديدة '+n(newTens)+'. يصبح لدينا '+n(tens*b+newTens)+' من العشرات و'+n(left)+' من الآحاد.']};
    });

  lesson(5,'5-6','ضرب عدد من رقمين مع إعادة التجميع',157,
    'ابدأ من الآحاد. إذا اجتمع عشرة آحاد أو أكثر، اكتب رقم الآحاد واحتفظ بالعشرات الجديدة. بعد ضرب منزلة العشرات، أضف إليها ما احتفظت به.',
    ['لحساب '+m('27 × 3')+'، نضرب الآحاد فنجد '+mul(7,3)+'.',
      'نكتب ١ في الآحاد ونحتفظ بعشرتين.','نضرب ٢ من العشرات في ٣، ثم نضيف العشرتين. لدينا الآن ٨ عشرات وآحادها ١، أي ٨١.'],
    v => {
      const a=pick([26,38,47,59,64,76,85,94,36,57,29],v), b=pick([3,4,5,6,7,8,9],v+Math.floor(v/4));
      const ones=a%10, tens=Math.floor(a/10), oneprod=ones*b, carry=Math.floor(oneprod/10), tenprod=tens*b, totalTens=tenprod+carry, answer=a*b;
      return {prompt:v%2?'رتّبت هدى '+n(b)+' رفوف. وضعت '+n(a)+' كتابًا على كل رف. كم كتابًا رتّبت؟':'احسب '+m(a+' × '+b)+' مع إعادة التجميع.',answer,
        hint:'ابدأ بضرب '+m(ones+' × '+b)+'. اكتب رقم الآحاد، وانقل العشرات الجديدة إلى منزلة العشرات.',
        diagnose:response=>{const guess=Number(String(response).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,]/g,'')); if(guess===tenprod*10+oneprod%10) return 'رقم الآحاد صحيح. راجع العشرات التي تكوّنت حين ضربت الآحاد، وأضفها إلى ناتج ضرب العشرات.'; if(guess===a+b) return 'كل مجموعة فيها العدد نفسه. حاول تمثيل المجموعات بجمع العدد الكبير عدة مرات.'; return 'افصل العشرات عن الآحاد. سجّل العشرات الجديدة بجانب منزلة العشرات لتتذكّر إضافتها.';},
        steps:['في الآحاد '+mul(ones,b)+'. نكتب '+n(oneprod%10)+' ونحتفظ بـ'+n(carry)+' من العشرات.',
          'في العشرات '+mul(tens,b)+'. نضيف العشرات المحتفظ بها. '+eq(tenprod,'+',carry,totalTens)+'.',
          'قيمة '+n(totalTens)+' من العشرات هي '+n(10*totalTens)+'. نضيف الآحاد لنحصل على '+eq(10*totalTens,'+',oneprod%10,answer)+'.']};
    });

  lesson(5,'5-7','اختيار خطة لحل مسألة الضرب',161,
    'اسأل نفسك عمّا تعرفه وعمّا تبحث عنه. المجموعات المتساوية يمكن تمثيلها برسم أو بجملة ضرب، والجدول ينظّم ما يتكرر. إذا ظهرت أعداد تتغيّر بالطريقة نفسها، فابحث عن نمطها.',
    ['يزرع سالم ٦ شتلات كل يوم. كم شتلة يزرع في ٤ أيام؟','أختار جدولًا. بعد يوم ٦، وبعد يومين ١٢، وبعد ثلاثة ١٨، وبعد أربعة ٢٤.','أتحقق بجملة ضرب لأن كل يوم يضيف المجموعة نفسها. '+mul(6,4)+'.'],
    v => {
      const k=Math.floor(v/3), b=3+k%5, a=12+(k*7)%32, extra=3+k%5;
      if (v%3===0) {
        const answer='أضرب عدد الأكياس في عدد الأقلام في الكيس، ثم أضيف الأقلام المفردة';
        return {prompt:'مع نوف '+n(b)+' أكياس في كل واحد '+n(a)+' قلمًا، ومعها '+n(extra)+' أقلام خارج الأكياس. أي خطة تحسب جميع أقلامها؟',answer,
          choices:ordered([answer,'أضرب عدد الأكياس في الأقلام المفردة فقط','أجمع عدد الأكياس وعدد الأقلام في الكيس والأقلام المفردة'],k+1),
          hint:'احسب ما داخل الأكياس أولًا. الأقلام التي خارج الأكياس لا تتكرر مع كل كيس.',
          steps:['الأقلام داخل الأكياس مجموعات متساوية، لذا نضرب. '+mul(a,b)+'.','نضيف الأقلام الخارجية مرة واحدة. '+eq(a*b,'+',extra,a*b+extra)+'.']};
      }
      if (v%3===1) {
        const growth=2+k%5, start=3+k%6, target=5+k%4, answer=start+(target-1)*growth;
        return {prompt:'عند مدخل معرض صفوف من الأعلام. يزداد كل صف عن السابق بالمقدار نفسه. كم علمًا في الصف رقم '+n(target)+'؟',
          visual:table(['رقم الصف','عدد الأعلام'],[[n(1),n(start)],[n(2),n(start+growth)],[n(3),n(start+2*growth)]]),
          answer,hint:'قارن عدد الأعلام في كل صف بالصف الذي قبله. واصل النمط حتى تصل إلى الصف المطلوب.',
          steps:['من صف إلى آخر نضيف '+n(growth)+' أعلام.','الصف الأول فيه '+n(start)+'، ونزيد بعده '+n(target-1)+' مرات.',
            'أعداد الأعلام حتى الصف المطلوب هي '+list(Array.from({length:target},(_,i)=>start+i*growth))+'. إذن في الصف المطلوب '+n(answer)+' علمًا.']};
      }
      const answer=b*a-extra;
      return {prompt:'جمعت مريم '+n(b)+' علب، في كل منها '+n(a)+' ملصقًا. أعطت أختها '+n(extra)+' من ملصقاتها. كم بقي لدى مريم؟',
        answer, hint:'ارسم إطارًا لكل علبة أو اضرب لحساب ما كان معها أولًا. ماذا حدث بعد ذلك؟',
        steps:['نكتب جملة ضرب للعلب المتساوية. '+mul(a,b)+'.','نعرف عدد الملصقات التي خرجت، فنطرحها. '+eq(a*b,'−',extra,answer)+'.',
          'نتحقق بإعادتها. '+eq(answer,'+',extra,a*b)+'.']};
    });

  lesson(5,'5-8','ضرب عدد من ثلاثة أرقام في عدد من رقم واحد',163,
    'ابدأ بالآحاد، ثم العشرات، ثم المئات. عند كل منزلة، اضرب أولًا، ثم أضف ما انتقل من المنزلة السابقة. قد يتكوّن في النهاية رقم في منزلة الألوف.',
    ['لحساب '+m('146 × 3')+' نبدأ بـ'+mul(6,3)+'. نكتب ٨ وننقل عشرة واحدة.',
      'في العشرات، '+mul(4,3)+'، ومع العشرة المنقولة يصبح لدينا ١٣ عشرة. نكتب ٣ وننقل مئة.',
      'في المئات، '+mul(1,3)+'، ثم نضيف المئة المنقولة. الناتج ٤ مئات و٣ عشرات و٨ آحاد، أي ٤٣٨.'],
    v => {
      const a=pick([213,306,428,562,704,819,356,607,935,241,387,925],v);
      const b=pick([3,5,4,6,7,8,9],v+Math.floor(v/6));
      const units=a%10, tens=Math.floor(a/10)%10, hundreds=Math.floor(a/100), u=units*b, tc=Math.floor(u/10), t=tens*b+tc, hc=Math.floor(t/10), h=hundreds*b+hc, answer=a*b;
      return {prompt:v%2?'في كل صندوق '+n(a)+' خرزة. كم خرزة في '+n(b)+' صناديق؟':'أوجد ناتج '+m(a+' × '+b)+'.',answer,
        hint:'ابدأ بالآحاد، وسجّل ما ينتقل إلى العشرات. عندما تصل إلى الصفر في منزلة، اضربه وأضف أي مقدار انتقل إليها.',
        steps:['نبدأ بالآحاد. '+mul(units,b)+'. رقم الآحاد '+n(u%10)+'، وينتقل إلى العشرات '+n(tc)+'.',
          'نضرب رقم العشرات. '+mul(tens,b)+'. ومع المنقول يصبح لدينا '+n(t)+' من العشرات. نكتب '+n(t%10)+'، وينتقل إلى المئات '+n(hc)+'.',
          'في المئات نحصل على '+mul(hundreds,b)+'، ومع المنقول يكون العدد '+n(h)+' من المئات.',
          'نجمع القيم فنحصل على '+m(h*100+' + '+(t%10)*10+' + '+u%10+' = '+answer)+'.']};
    });
})();

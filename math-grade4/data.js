(() => {
  const ink = '#263451';
  const palette = ['#39816c', '#6951a4', '#cf792a', '#327aa1'];
  const arMath = s => m(s);
  const rowTable = (names, rows) => table(names, rows.map(row => row.map(value => typeof value === 'number' ? n(value) : value)));
  const textAlt = (titles, rows) => '<details style="margin:.4rem auto;text-align:center"><summary style="cursor:pointer">اقرأ الرسم في جدول</summary>' + rowTable(titles, rows) + '</details>';
  function graph(title, type, labels, values, unit, axisName, tick) {
    const max = Math.ceil(Math.max(...values) / tick) * tick;
    const y = value => 152 - (value / max) * 124;
    const x = i => 68 + i * (216 / (labels.length - 1));
    const svgText = (tx, ty, str, size = 13) => '<text x="' + tx + '" y="' + ty + '" text-anchor="middle" fill="' + ink + '" font-size="' + size + '" font-family="Tahoma,Arial,sans-serif">' + str + '</text>';
    const ticks = [];
    for (let value = 0; value <= max; value += tick) {
      ticks.push('<line x1="42" x2="316" y1="' + y(value) + '" y2="' + y(value) + '" stroke="' + (value === 0 ? ink : '#dadde6') + '"/>' + svgText(25, y(value) + 4, n(value)));
    }
    const marks = type === 'line'
      ? '<polyline fill="none" stroke="#59438b" stroke-width="3.5" points="' + values.map((value, i) => x(i) + ',' + y(value)).join(' ') + '"/>' + values.map((value, i) => '<circle cx="' + x(i) + '" cy="' + y(value) + '" r="5" fill="#fff" stroke="#59438b" stroke-width="3"/>').join('')
      : values.map((value, i) => '<rect x="' + (x(i)-16) + '" width="32" y="' + y(value) + '" height="' + (152-y(value)) + '" rx="3" fill="' + palette[i] + '"/>').join('');
    return '<figure style="margin:1rem auto;max-width:440px;text-align:center"><figcaption><b>' + title + '</b> · ' + unit + '</figcaption><svg role="img" aria-label="' + title + '" viewBox="0 0 336 182" style="width:100%;height:auto;display:block;background:#fff;border-radius:14px">' + ticks.join('') + marks + labels.map((l,i) => svgText(x(i),174,l,14)).join('') + '</svg>' + textAlt([axisName, unit], labels.map((l,i)=>[l,values[i]])) + '</figure>';
  }
  function sectorGraph(labels, weights) {
    const total = weights.reduce((a,b)=>a+b,0);
    const pct = (angle, radius) => [120 + radius * Math.cos(angle), 91 + radius * Math.sin(angle)];
    let angle = -Math.PI/2;
    const sectors = [], letters = [];
    weights.forEach((w, i) => {
      const end = angle + 2 * Math.PI * w / total;
      const startPoint = pct(angle,80).join(','), endPoint = pct(end,80).join(',');
      sectors.push('<path d="M120,91 L' + startPoint + ' A80,80 0 ' + (w/total>0.5?1:0) + ',1 ' + endPoint + ' Z" fill="' + palette[i] + '" stroke="#fff" stroke-width="2"/>');
      const [cx,cy] = pct((angle + end) / 2, 48);
      letters.push('<text text-anchor="middle" x="' + cx + '" y="' + (cy+5) + '" fill="#fff" stroke="#332543" paint-order="stroke" stroke-width="0.9" font-family="Tahoma,Arial,sans-serif" font-size="15">' + labels[i] + '</text>');
      angle = end;
    });
    return '<figure style="margin:1rem auto;max-width:340px;text-align:center"><figcaption><b>النادي الذي اختاره الطلاب</b></figcaption><svg viewBox="0 0 240 182" role="img" aria-label="دائرة تبين حصص الأندية" style="width:100%;max-height:190px;display:block">' + sectors.join('') + letters.join('') + '</svg>' + textAlt(['النادي','جزؤه من الدائرة'], labels.map((label,i) => [label, weights[i] === 2 ? 'نصف' : 'ربع'])) + '</figure>';
  }
  function counters(first,second,subtract) {
    const circles = [];
    const count = subtract ? first : first + second;
    for(let i=0;i<count;i++) {
      const cx=17 + (i%8)*27, cy=17 + Math.floor(i/8)*27;
      circles.push('<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + (i<first?'#39816c':'#6951a4') + '"/>');
      if (subtract && i >= first-second) circles.push('<path d="M' + (cx-8) + ' ' + (cy-8) + 'l16 16m0 -16l-16 16" stroke="#251539" stroke-width="3"/>');
    }
    const desc = subtract ? 'رُسمت ' + n(first) + ' دوائر وشُطب منها ' + n(second) : 'تظهر ' + n(first) + ' دوائر خضراء و' + n(second) + ' بنفسجية';
    return '<svg viewBox="0 0 223 ' + (8+27*Math.ceil(count/8)) + '" role="img" aria-label="' + desc + '" style="width:min(100%,300px);margin:.8rem auto;display:block">' + circles.join('') + '</svg>';
  }

  lesson(3,'3-1','جمع البيانات وتنظيمها',79,
    'اسأل زملاءك سؤالًا واحدًا وسجّل كل إجابة مرة. بعد ذلك اجمع الإجابات المتشابهة في صف واحد. عدد مرات ظهور الإجابة اسمه التكرار.',
    ['سألت أربعة زملاء عن لعبتهم المفضلة، فأجابوا: سباحة، جري، سباحة، سباحة.','أضع علامة كلما قرأت «سباحة». تظهر ثلاث علامات.','في جدول التكرار أكتب ٣ أمام السباحة و١ أمام الجري. المجموع ٤، وهو عدد الإجابات.'],
    v => {
      const labels = ['تفاح','موز','عنب'];
      const base = v%6, counts = [2 + base%3, 1 + Math.floor(base/2), 2 + base%2];
      const target = base%3, responses = [];
      for(let time=0; time<Math.max(...counts);time++) {
        for (let j=0;j<3;j++) {
          const i=(j+base+time)%3;
          if(time<counts[i]) responses.push(labels[i]);
        }
      }
      const answer = counts[target];
      if (v % 2 === 1) {
        const count = 6 + (v % 7), subject = labels[target];
        const tallyGroup = (size) => {
          let lines = '';
          for(let i=0;i<Math.min(4,size);i++) lines += '<path d="M' + (5+i*7) + ' 3v18"/>';
          if (size === 5) lines += '<path d="M1 20L31 4"/>';
          return '<svg aria-hidden="true" viewBox="0 0 35 25" style="width:35px;height:25px;vertical-align:middle;stroke:currentColor;stroke-width:2.5;fill:none">' + lines + '</svg>';
        };
        const groups = Array.from({length:Math.floor(count/5)},()=>tallyGroup(5));
        if(count%5) groups.push(tallyGroup(count%5));
        const tally = '<span role="img" aria-label="' + n(Math.floor(count/5)) + ' من مجموعات الخمس و' + n(count%5) + ' علامات مفردة">' + groups.join(' ') + '</span>';
        return {prompt:'وضعت نورة إشارة لكل صوت في المسح. كم صوتًا حصل عليه «' + subject + '»؟',visual:rowTable(['الفاكهة','إشارات العدّ'],[[subject,tally]]),answer:count,
          hint:'أربع إشارات يقطعها خط مائل تُحسب خمس إشارات. اجمع الخمسات ثم عُدّ الإشارات المفردة.',
          steps:['عدد المجموعات المكتملة ' + n(Math.floor(count/5)) + '، وفي كل مجموعة خمس إشارات.','قيمة المجموعات المكتملة ' + n(5*Math.floor(count/5)) + '، وبقيت ' + n(count%5) + ' من الإشارات المفردة.','إجمالي الأصوات هو ' + m(5*Math.floor(count/5)+' + '+count%5+' = '+count) + '.']};
      }
      return {prompt:'سجّلت لمى الفاكهة المفضلة لكل زميلة. ما التكرار الذي تكتبه أمام «' + labels[target] + '»؟', visual:rowTable(['إجابات الزميلات'], [[responses.join('، ')]]),answer,
        hint:'اقرأ الكلمات بالترتيب، وارفع إصبعًا كلما قرأت «' + labels[target] + '».',
        steps:['نبحث عن «' + labels[target] + '» وحدها في القائمة.','نجدها في الأماكن ' + responses.map((x,i)=>x===labels[target]?n(i+1):'').filter(Boolean).join('، ') + '.','عدد هذه الأماكن ' + n(answer) + '، وهذا هو التكرار المطلوب.']};
    });

  lesson(3,'3-2','حل المسألة بإنشاء جدول',82,
    'إذا تكرر عمل بالمقدار نفسه، اكتب ما يحدث في كل مرة داخل جدول. تتبّع الصفوف بالترتيب حتى تصل إلى المطلوب.',
    ['تضيف نورة ملصقين إلى دفترها كل يوم. بدأت بدفتر فارغ.','في نهاية اليوم الأول معها ٢، وفي نهاية اليوم الثاني معها ٤.','أضيف ٢ في كل صف. في نهاية اليوم الثالث يصبح معها ٦ ملصقات.'],
    v => {
      const daily = 2+v%4, target = 4+v%3, start = 1+v%6;
      const answer=start+daily*target;
      return {prompt:'قبل اليوم الأول كانت مع شهد ' + n(start) + ' من بطاقات القراءة. تضيف إلى رصيدها العدد نفسه كل يوم، وهو ' + n(daily) + '. أكمل الجدول حتى اليوم ' + n(target) + '. كم بطاقة تكون معها في نهايته؟',
        visual:rowTable(['عدد الأيام التي مرّت','مجموع البطاقات'],[[0,start],[1,start+daily],[2,start+2*daily],[target,'؟']]), answer,
        hint:'ابدأ من صف اليوم الثاني. أضف عدد البطاقات الجديدة مرة عن كل يوم يمرّ.',
        steps:['حصلت شهد قبل البدء على ' + n(start) + ' من البطاقات.', 'أعداد البطاقات من نهاية اليوم الأول بالتتابع هي ' + Array.from({length:target}, (_,i)=>n(start+(i+1)*daily)).join('، ') + '.', 'اقرأ مجموع اليوم ' + n(target) + '، فتجد ' + n(answer) + '.']};
    });

  lesson(3,'3-3','التمثيل بالأعمدة',84,
    'لكل فئة عمود. انظر أسفل العمود لتعرف الفئة، ثم اتبع قمته إلى تدريج الأعداد. احسب قيمة المسافة بين علامتين قبل مقارنة عمودين.',
    ['في رسم للكتب المستعارة يشير التدريج إلى ٠، ٢، ٤، ٦. إذن كل مسافة تمثّل كتابين.' + graph('كتب استعارها طلاب الصف','bar',['قصص','علوم','تاريخ'],[6,2,4],'عدد الكتب','نوع الكتاب',2),'يصل عمود القصص إلى ٦ وعمود العلوم إلى ٢.','لمعرفة كم تزيد القصص أطرح ' + m('6 − 2 = 4') + '، فالفرق أربعة كتب.'],
    v => {
      const labs=['قصص','علوم','تاريخ'], vals=[4+2*(v%3), 2+2*(v%2), 10+2*(v%2)], mode=v%3;
      const visual=graph('كتب استعارها طلاب الصف','bar',labs,vals,'عدد الكتب','نوع الكتاب',2);
      if(mode===0) return {prompt:'كم كتابًا من القصص استعار الطلاب؟', visual,answer:vals[0],hint:'ابحث عن عمود «قصص»، ثم اتبع قمته نحو الأعداد.',steps:['تدريج المحور يزيد اثنين عند كل خط.','تصل قمة عمود القصص إلى ' + n(vals[0]) + '، إذن هذا عدد الكتب.']};
      if(mode===1) return {prompt:'بكم يزيد عدد كتب التاريخ المستعارة على كتب العلوم؟', visual, answer:vals[2]-vals[1],hint:'اقرأ عمود التاريخ وعمود العلوم. كلمة «بكم يزيد» تطلب الفرق.',steps:['التاريخ ' + n(vals[2]) + '، والعلوم ' + n(vals[1]) + '.','نطرح العدد الأصغر من الأكبر: ' + m(vals[2]+' − '+vals[1]+' = '+(vals[2]-vals[1])) + '.']};
      return {prompt:'كم كتابًا استعار الطلاب من القصص والعلوم معًا؟', visual,answer:vals[0]+vals[1],hint:'اختر العمودين المذكورين. كلمة «معًا» تطلب الجمع.',steps:['نقرأ ' + n(vals[0]) + ' للقصص و' + n(vals[1]) + ' للعلوم.','نجمع: ' + m(vals[0]+' + '+vals[1]+' = '+(vals[0]+vals[1])) + '.']};
    });

  lesson(3,'3-4','التمثيل بالخطوط',87,
    'يبين الرسم الخطي كيف تتغير كمية مع الوقت. ابدأ عند اليوم المطلوب، واتجه إلى النقطة فوقه. اقرأ قيمتها، ثم قارنها بنقطة أخرى.',
    ['عند السبت كانت نقطة طول النبتة عند ٨ سم. عند الأحد أصبحت عند ١٠ سم.' + graph('طول النبتة','line',['السبت','الأحد','الاثنين'],[8,10,12],'الطول بالسنتيمتر','اليوم',2),'الخط بين النقطتين يصعد لأن الطول زاد.','مقدار الزيادة ' + m('10 − 8 = 2') + ' سم.'],
    v => {
      const labs=['السبت','الأحد','الاثنين','الثلاثاء'], k=v%4;
      const vals=[4+2*k,8+2*k,6+2*k,12+2*k], mode=v%3;
      const visual=graph('صفحات قرأها عمر','line',labs,vals,'عدد الصفحات','اليوم',2);
      if(mode===0) return {prompt:'كم صفحة قرأ عمر يوم الاثنين؟', visual, answer:vals[2],hint:'تتبّع يوم الاثنين صعودًا حتى النقطة، ثم تحرّك إلى تدريج الأعداد.',steps:['الاثنين هو اليوم الثالث في الرسم.','تقابل نقطته العدد ' + n(vals[2]) + '، وهذا عدد صفحات الاثنين وحده.']};
      if(mode===1) return {prompt:'بين أي يومين متتاليين قلّ عدد الصفحات؟',visual,answer:'الأحد والاثنين',choices:['السبت والأحد','الأحد والاثنين','الاثنين والثلاثاء'],hint:'تتبّع النقاط بدءًا بالسبت. ابحث عن الجزء الذي ينزل إلى قيمة أصغر.',steps:['الأحد ' + n(vals[1]) + ' صفحات والاثنين ' + n(vals[2]) + '.','انتقل الخط إلى قيمة أقل بين هذين اليومين، بينما صعد بين بقية الأيام.']};
      return {prompt:'بكم صفحة زادت قراءة الثلاثاء على قراءة الاثنين؟',visual,answer:vals[3]-vals[2],hint:'اقرأ النقطتين الأخيرتين ثم أوجد الفرق بينهما.',steps:['الثلاثاء ' + n(vals[3]) + ' والاثنين ' + n(vals[2]) + '.','مقدار الزيادة ' + m(vals[3]+' − '+vals[2]+' = '+(vals[3]-vals[2])) + ' صفحات.']};
    });

  lesson(3,'3-5','التمثيل بالقطاعات الدائرية',90,
    'تُمثّل الدائرة كل المجموعة. القطاع الذي يشغل نصف الدائرة يمثل نصف الأشخاص. قطاعان متساويان في المساحة يمثلان العدد نفسه.',
    ['اختار طلاب فصل عددهم ٢٠ نشاطًا. شغل نادي الرسم نصف الدائرة، ونادي القراءة ربعها.' + sectorGraph(['رسم','قراءة','رياضة'],[2,1,1]),'عدد من اختاروا الرسم هو نصف ٢٠، أي ١٠.','لإيجاد الربع أنصّف العدد مرة ثانية: نصف ١٠ هو ٥.'],
    v => {
      const labels=['رسم','مسرح','علوم'], largest=(v+Math.floor(v/3))%3, weights=labels.map((_,i)=>i===largest?2:1);
      const total=16+4*(v%6), other=(largest+1)%3, visual=sectorGraph(labels,weights);
      if(v%3===0) return {prompt:'أيّ نادٍ اختاره نصف الطلاب؟',visual,answer:labels[largest],choices:labels,hint:'ابحث عن القطاع الذي يغطي نصف الدائرة بمفرده.',steps:['تقسم الحدود الدائرة إلى نصف وربعين.','الاسم المكتوب داخل قطاع النصف هو «' + labels[largest] + '».']};
      const target=v%3===1?largest:other, share=weights[target]===2?'نصف':'ربع', divisor=weights[target]===2?2:4;
      return {prompt:'اختار ' + n(total) + ' طالبًا أنديتهم. كم طالبًا اختار نادي «' + labels[target] + '»؟',visual,answer:total/divisor,hint:'لاحظ حجم قطاع النادي مقارنة بالدائرة كلها. كم قطاعًا مثله يملأ الدائرة؟',steps:['قطاع «' + labels[target] + '» يشغل ' + share + ' الدائرة.','نقسم عدد الطلاب على ' + n(divisor) + ': ' + m(total+' ÷ '+divisor+' = '+total/divisor) + '.']};
    });

  lesson(3,'3-6','الاحتمال',93,
    'تخيّل سحب بطاقة عشوائيًّا. إذا تحقّق ما تبحث عنه في كل البطاقات فهو مؤكد، وإذا غاب عنها كلها فهو مستحيل. وإلا فقارن عدد البطاقات المطلوبة بعدد البطاقات الأخرى.',
    ['في صندوق ٣ بطاقات عليها قمر وبطاقة عليها شمس. للبطاقات الحجم نفسه.','القمر يظهر أكثر من الشمس، لذلك سحب القمر أكثر احتمالًا.','لو وضعنا قمرين وشمسين لتساوت فرصة سحب القمر مع فرصة سحب الشمس.'],
    v => {
      const cases=[[3,0],[0,4],[2,2],[4,2],[1,3],[3,3]], [moon,sun]=cases[v%cases.length];
      const options=['مؤكد','أكثر احتمالًا من سحب شمس','متساوي الإمكانية مع سحب شمس','أقل احتمالًا من سحب شمس','مستحيل'];
      const index=moon===0?4:sun===0?0:moon===sun?2:moon>sun?1:3;
      return {prompt:'ستسحب بطاقة واحدة دون أن تنظر. البطاقات متساوية الحجم. كيف تصف احتمال سحب بطاقة عليها قمر؟',visual:rowTable(['الرسم','عدد البطاقات'],[['قمر',moon],['شمس',sun]]),answer:options[index],choices:options,hint:'قارن بطاقات القمر ببطاقات الشمس. تحقّق أولًا هل يوجد نوع واحد فقط.',
        steps:['عدد بطاقات القمر ' + n(moon) + ' وعدد بطاقات الشمس ' + n(sun) + '.',
          ['كل بطاقة عليها قمر، لذلك سحبه مؤكد.','عدد بطاقات القمر أكبر، فتكون فرصة سحب القمر أكبر.','النوعان متساويان في العدد، وفرصتا سحبهما متساويتان.','للقمر بطاقات أقل من الشمس، ففرصة سحبه أصغر.','لا توجد بطاقة عليها قمر، لذلك يستحيل سحبه.'][index]]};
    });

  lesson(4,'4-e1','استكشاف تمثيل العبارات العددية',105,
    'تخيّل أن كل دائرة قطعة عدّ. يمكنك ضم مجموعتين لتمثيل الجمع، أو شطب بعض القطع لتمثيل الطرح. اكتب ما فعلته بالأعداد.',
    ['ارسم ٥ دوائر ثم أضف دائرتين. العبارة التي تصف الرسم هي ' + m('5 + 2') + '.','جرّب رسم ٥ دوائر مرة أخرى واشطب دائرتين. تصفها الآن العبارة ' + m('5 − 2') + '.'],
    v => {
      const subtract=v%2===1, a=5+v%5, b=2+v%3, symbol=subtract?'−':'+';
      const choice=(op,k)=>arMath(a+' '+op+' '+k);
      return {prompt:subtract?'رسم خالد الدوائر ثم شطب بعضها. أيّ عبارة تُمثّل ما فعل؟':'ضمّت مها الدوائر البنفسجية إلى الخضراء. أيّ عبارة تُمثّل ما فعلت؟',visual:counters(a,b,subtract),
        answer:choice(symbol,b),choices:[choice('+',b),choice('−',b),choice(symbol,b+1)],hint:subtract?'عُدّ جميع الدوائر أولًا، ثم عُدّ المشطوب منها.':'عُدّ كل لون وحده ثم اختر إشارة ضم المجموعتين.',
        steps:subtract?['بدأ خالد بعدد ' + n(a) + ' من الدوائر، ومنها ' + n(b) + ' مشطوبة.','الشطب يدل على الطرح. نكتب ' + m(a+' − '+b) + ' وتتبقى ' + n(a-b) + ' من الدوائر.']:['في الرسم ' + n(a) + ' دوائر خضراء و' + n(b) + ' بنفسجية.','نضم المجموعتين بالجمع: ' + m(a+' + '+b+' = '+(a+b)) + '.']};
    });

  lesson(4,'4-1','العبارات والجمل العددية',107,
    'العبارة العددية تصف كمية، مثل خمسة زائد اثنين. نصنع جملة عددية عندما نربط طرفين بعلامة مساواة أو مقارنة. يمكن أن نتحقق هل الجملة صحيحة.',
    ['هذه عبارة: ' + m('9 − 3') + '. يمكننا إيجاد قيمتها وهي ٦.','هذه جملة: ' + m('9 − 3 = 6') + '. وهي صحيحة لأن الطرفين قيمتهما ٦.','يمكن المقارنة أيضًا: ' + m('9 − 3 > 4') + ' جملة صحيحة لأن ٦ أكبر من ٤.'],
    v => {
      const a=7+v%5,b=2+v%3,t=a+b, mode=v%3;
      const expr=arMath(a+' + '+b), eq=arMath(a+' + '+b+' = '+t), falseEq=arMath(a+' + '+b+' = '+(t+1));
      if(mode===0) return {prompt:'اختر العبارة العددية التي تصف كمية دون أن تقارن بين طرفين.',answer:expr,choices:[falseEq,expr,arMath(t+' > '+b)],hint:'ابحث عن الأعداد والعملية فقط. وجود علامة مقارنة أو مساواة يكوّن جملة.',steps:['في ' + expr + ' عددان وعملية جمع.','لا يوجد فيها طرف ثانٍ نُقارن به الناتج، لذلك هي عبارة عددية.']};
      if(mode===1) return {prompt:'أيّ جملة جمع صحيحة؟',answer:eq,choices:[falseEq,eq,arMath(a+' + '+b+' = '+(t-1))],hint:'احسب قيمة الطرف الذي فيه عملية الجمع ثم ابحث عن الناتج نفسه في الطرف الآخر.',steps:['ابدأ من ' + n(a) + ' وأضف ' + n(b) + '، فتصل إلى ' + n(t) + '.','الجملة التي يتساوى طرفاها هي ' + eq + '.']};
      const left=a-b, right=left + (v%2===0?2:-2), rel=left<right?'أصغر من':'أكبر من';
      return {prompt:'قارن قيمة ' + m(a+' − '+b) + ' بالعدد ' + n(right) + '. أيّ وصف صحيح؟',answer:rel,choices:['أصغر من','يساوي','أكبر من'],hint:'أوجد ناتج الطرح قبل أن تقارن.',steps:['قيمة العبارة هي ' + m(a+' − '+b+' = '+left) + '.','العدد ' + n(left) + ' ' + rel + ' ' + n(right) + '.']};
    });

  lesson(4,'4-2','تمثيل الجمل العددية وكتابتها',110,
    'حوّل القصة إلى عملية. إذا اجتمعت مجموعتان فاكتب جمعًا، وإذا خرج جزء من مجموعة فاكتب طرحًا. تُبيّن علامة المساواة أن طرفي الجملة لهما القيمة نفسها.',
    ['في علبة ١٤ قلمًا، أخذت ريم ٥ منها.','أبدأ بـ١٤ وأشطب ٥. يبقى ٩.','أكتب جملة تصف الأقلام المتبقية: ' + m('14 − 5 = 9') + '.'],
    v => {
      const a=12+v%6,b=3+v%4, total=a+b, diff=a-b, mode=v%3;
      if(mode===2) return {prompt:'في العلبة ' + n(a) + ' خرزة. أخذت هدى بعضها فبقي ' + n(diff) + '. ما العدد الذي تضعه في المربع؟ ' + m(a+' − □ = '+diff),answer:b,
        hint:'ما العدد الذي تضيفه إلى الباقي لتحصل على عدد الخرز في البداية؟',steps:['كان العدد في البداية ' + n(a) + '، وبقي ' + n(diff) + '.','نطرح الباقي من عدد البداية: ' + m(a+' − '+diff+' = '+b) + '.','نتحقق: ' + m(a+' − '+b+' = '+diff) + '.']};
      const addSentence=arMath(a+' + '+b+' = '+total), subSentence=arMath(a+' − '+b+' = '+diff), add=mode===0;
      return {prompt:add?'لدى هدى ' + n(a) + ' خرزة، وأعطتها أختها ' + n(b) + ' خرزات إضافية. أيّ جملة تصف عدد خرزاتها الآن؟':'لدى هدى ' + n(a) + ' خرزة. أهدت أختها ' + n(b) + ' خرزات. أيّ جملة تصف ما تبقّى؟',
        answer:add?addSentence:subSentence,choices:[addSentence,subSentence,arMath(a+' + '+b+' = '+(total-1))],
        hint:add?'الأخت أضافت خرزات إلى المجموعة. هل يكبر العدد أم يصغر؟':'خرجت خرزات من المجموعة. ما العملية التي تُمثّل ذلك؟',
        steps:[add?'مجموعة هدى زادت، فنضم العددين بالجمع.':'مجموعة هدى نقصت، فنطرح الخرز المُهدى من العدد الأول.', 'الجملة الموافقة للقصة هي ' + (add?addSentence:subSentence) + '.']};
    });

  lesson(4,'4-3','حل المسألة بالاستدلال المنطقي',114,
    'استعمل كل معلومة لتستبعد احتمالًا. إذا كان لكل شخص شيء مختلف، فبعد تخصيصه لشخص اشطبه من خيارات الآخرين.',
    ['مع دانة وسارة وهند أقلام بألوان مختلفة: أحمر وأزرق وأخضر. مع دانة الأحمر، وليس مع سارة الأزرق.','أشطب الأحمر من خيارات سارة لأن دانة أخذته، ثم أشطب الأزرق حسب المعلومة الثانية.','إذن مع سارة الأخضر، ويتبقى الأزرق لهند.'],
    v => {
      const names=['ريم','نورة','رُبى'], activities=['السباحة','الجري','الرسم'];
      const known=v%3, second=(known+1)%3, last=(known+2)%3;
      const ac=(v+Math.floor(v/3))%3, forbidden=(ac+1)%3, remaining=(ac+2)%3, target=v%2?last:second;
      return {prompt:'اختارت كل طالبة نشاطًا مختلفًا: السباحة أو الجري أو الرسم. اختارت ' + names[known] + ' ' + activities[ac] + '، واستبعدت ' + names[second] + ' ' + activities[forbidden] + '. ما نشاط ' + names[target] + '؟',
        answer:target===last?activities[forbidden]:activities[remaining],choices:activities,visual:rowTable(['الطالبة','ما نعرفه'],[[names[known],'اختارت ' + activities[ac]],[names[second],'استبعدت ' + activities[forbidden]],[names[last],'؟']]),
        hint:'اشطب النشاط المعروف من خيارات زميلتيها، ثم استعمل ما استبعدته ' + names[second] + '.',
        steps:['نعطي ' + activities[ac] + ' لـ' + names[known] + '، فلا يتكرر مع زميلتيها.','استبعدت ' + names[second] + ' ' + activities[forbidden] + '، فلم يبق لها إلا ' + activities[remaining] + '.','النشاط الأخير هو ' + activities[forbidden] + ' وتختاره ' + names[last] + '.']};
    });

  lesson(4,'4-4','اكتشاف قاعدة من جدول',116,
    'قارن المدخل بمخرجه في الصف نفسه. جرّب عملية تنقلك من الأول إلى الثاني، ثم اختبرها على الصفوف الباقية. القاعدة الواحدة تعمل في كل صف.',
    ['إذا تحوّلت ٣ إلى ٦، فربما أضفنا ٣ أو ضربنا في ٢.','في الصف الثاني تحوّلت ٤ إلى ٨. إضافة ٣ تعطينا ٧، والضرب في ٢ يعطينا ٨.','نختبر في صف ثالث: ' + m('5 × 2 = 10') + '. إذن القاعدة هي الضرب في ٢.'],
    v => {
      const k=2+v%3, mode=v%4, ops=['+','−','×','÷'], words=['أضف ','اطرح ','اضرب في ','اقسم على '];
      const ins=mode===3?[k*3,k*4,k*5]:[5+v%3,8+v%3,12+v%3];
      const out=(x)=>[x+k,x-k,x*k,x/k][mode], choices=words.map(s=>s+n(k));
      return {prompt:'أيّ قاعدة تحوّل كل مدخل إلى مخرجه في هذا الجدول؟',visual:rowTable(['المدخل','المخرج'],ins.map(x=>[x,out(x)])),answer:choices[mode],choices,
        hint:'جرّب الخيارات بدءًا بالصف الأول. اختبر الخيار المناسب في صف آخر.',
        steps:[m(ins[0]+' '+ops[mode]+' '+k+' = '+out(ins[0])) + ' في الصف الأول.', 'نجرب العملية نفسها: ' + m(ins[1]+' '+ops[mode]+' '+k+' = '+out(ins[1])) + '، ثم ' + m(ins[2]+' '+ops[mode]+' '+k+' = '+out(ins[2])) + '.','إذن القاعدة التي تصلح للصفوف الثلاثة هي «' + choices[mode] + '».']};
    });

  lesson(4,'4-5','جداول الدوال للجمع والطرح',120,
    'تخيّل آلة تُجري العملية نفسها كل مرة. العدد الذي يدخل إليها هو المدخل، والذي يخرج هو المخرج. إذا عرفت المخرج وحده، يمكنك الرجوع بالعملية العكسية.',
    ['القاعدة «أضف ٧». يدخل ٥ فيخرج ١٢.','عندما يدخل ٩ يخرج ' + m('9 + 7 = 16') + '.','إذا كان المخرج ١٨، أرجع بالطرح ' + m('18 − 7 = 11') + '، فيكون المدخل ١١.'],
    v => {
      const add=v%2===0, k=3+v%5, input=12+v%7, result=add?input+k:input-k, unknownInput=v%3===2, op=add?'+':'−';
      return {prompt:'قاعدة الجدول «' + (add?'أضف ':'اطرح ') + n(k) + '». ما ' + (unknownInput?'المدخل':'المخرج') + ' المفقود؟',visual:rowTable(['المدخل','المخرج'],[[input-2,result-2],[input-1,result-1],[unknownInput?'؟':input,unknownInput?result:'؟']]),answer:unknownInput?input:result,
        hint:unknownInput?'ارجع من المخرج إلى المدخل. اعكس العملية المكتوبة في القاعدة.':'ابدأ من المدخل في الصف الناقص واستعمل القاعدة مرة واحدة.',
        steps:[unknownInput?'نبدأ من المخرج ' + n(result) + ' ونعكس القاعدة: ' + m(result+' '+(add?'−':'+')+' '+k+' = '+input) + '.':'نبدأ من المدخل ' + n(input) + ' ونطبّق القاعدة.', 'الصف المكتمل يحقق ' + m(input+' '+op+' '+k+' = '+result) + '.']};
    });

  lesson(4,'4-6','اختيار خطة مناسبة لحل المسألة',125,
    'اقرأ المطلوب قبل أن تختار خطتك. جرّب رسم ترتيب، أو إنشاء جدول للتغيّر المنتظم، أو استبعاد الاحتمالات باستعمال المعلومات. تحقّق من أن الناتج يوافق القصة.',
    ['سجّلت هيا في أربع جولات ٣ ثم ٦ ثم ٩ ثم ١٢ نقطة. كم تسجّل في الجولة التالية إذا استمر النمط؟','أنظّم الجولات في جدول، فألاحظ أن الزيادة ٣ نقاط كل مرة.','أضيف ٣ إلى ١٢ لأجد ١٥، وأتحقق أن الفرق بين كل عددين متتاليين هو ٣.'],
    v => {
      const mode=v%3, k=2+v%4;
      if(mode===0) {
        const first=3+k, answer=first+4*k;
        return {prompt:'في معرض الصف خمس طاولات متتابعة. على الأولى ' + n(first) + ' بطاقات، وعلى كل طاولة تالية ' + n(k) + ' بطاقات أكثر من السابقة. كم بطاقة على الطاولة الخامسة؟',answer,hint:'ارسم خمس خانات مرقمة. اكتب عدد البطاقات فوق كل طاولة بالترتيب.',
          steps:['نختار جدولًا لأن العدد يتغيّر بمقدار ثابت.','أعداد البطاقات من الطاولة الأولى إلى الخامسة هي ' + Array.from({length:5},(_,i)=>n(first+i*k)).join('، ') + '.','تزيد الخامسة على الرابعة بمقدار ' + n(k) + '، وعدد بطاقاتها ' + n(answer) + '.']};
      }
      if(mode===1) {
        const after=v%2?'سامر':'فهد', before=after==='سامر'?'فهد':'سامر';
        return {prompt:'يقف ثلاثة أصدقاء في صف. يقف ' + before + ' أولًا، ويقف ' + after + ' بعد وليد مباشرة. من يقف في الوسط؟',answer:'وليد',choices:['سامر','وليد','فهد'],
          hint:'ارسم ثلاث خانات، وضع الاسم المعروف في الخانة الأولى. ابحث عن مكان تتبعه خانة فارغة.',
          steps:['الرسم يناسب هذه المسألة لأننا نرتب أشخاصًا. نكتب ' + before + ' في الخانة الأولى.','يبقى مكانان متجاوران. نضع وليد ثم ' + after + ' بالترتيب المذكور.','الترتيب هو ' + before + '، وليد، ' + after + '، لذلك وليد هو الأوسط.']};
      }
      const start=10+v%6, rise=k+1, target=start+3*rise;
      return {prompt:'لدى منى ' + n(start) + ' نقطة اليوم، وتكسب كل يوم بعدها ' + n(rise) + ' نقاط. بعد كم يوم يصبح رصيدها ' + n(target) + ' نقطة؟',answer:3,
        hint:'اكتب رصيد اليوم ثم زد مكافأة يوم واحد كل مرة. عُدّ الزيادات حتى تصل إلى المطلوب.',
        steps:['نختار جدولًا ونكتب الرصيد عند البداية ' + n(start) + '.','الأرصدة بعد اليوم الأول والثاني والثالث هي ' + [1,2,3].map(i=>n(start+i*rise)).join('، ') + '.','وصل الرصيد إلى ' + n(target) + ' بعد ثلاث زيادات، أي بعد ٣ أيام.']};
    });

  lesson(4,'4-7','جداول الدوال للضرب والقسمة',127,
    'اقرأ قاعدة الجدول أولًا. إذا كان المخرج هو ضعف المدخل نضرب في اثنين. إذا كان المخرج هو نصفه نقسم على اثنين. نستخدم القاعدة نفسها في الصفوف كلها.',
    ['القاعدة «اضرب في ٣». للمدخل ٤ نحصل على ' + m('4 × 3 = 12') + '.','في جدول آخر قاعدته «اقسم على ٣»، للمدخل ١٢ نحصل على ' + m('12 ÷ 3 = 4') + '.','الضرب والقسمة عمليتان متعاكستان، لذلك تعيدنا إحداهما إلى العدد الأول.'],
    v => {
      const k=2+v%5, small=5+v%4, multiply=v%2===0, missingInput=v%3===1, input=multiply?small:small*k, result=multiply?small*k:small;
      function pair(x) {return multiply?[x,x*k]:[x*k,x]}
      const op=multiply?'×':'÷', back=multiply?'÷':'×';
      return {prompt:'قاعدة الجدول «' + (multiply?'اضرب في ':'اقسم على ') + n(k) + '». ما العدد الذي يحلّ مكان علامة الاستفهام؟',visual:rowTable(['المدخل','المخرج'],[pair(small-2),pair(small-1),[missingInput?'؟':input,missingInput?result:'؟']]),answer:missingInput?input:result,
        hint:missingInput?'العدد المجهول في عمود المدخل. ابدأ من المخرج واستعمل العملية العكسية.':'المجهول هو المخرج. طبّق القاعدة على المدخل الموجود في الصف نفسه.',
        steps:[missingInput?'نرجع من المخرج إلى المدخل: ' + m(result+' '+back+' '+k+' = '+input) + '.':'نقرأ المدخل ' + n(input) + '، وقاعدة الجدول «' + (multiply?'اضرب في ':'اقسم على ') + n(k) + '».','الصف المكتمل يحقق ' + m(input+' '+op+' '+k+' = '+result) + '.']};
    });
})();

/* Lingora BH 0.15: authored four-skill studio with explainable scoring.
   Word agreement is NOT a phonetic, stress, or prosody measurement. */
'use strict';
const SK15_LEVELS=['Pre-A1','A1','A2','B1','B2','C1','C2'];
const SK15_SKILLS=[{id:'reading',ar:'القراءة',icon:'📖'},{id:'listening',ar:'الاستماع',icon:'🎧'},{id:'writing',ar:'الكتابة',icon:'✍️'},{id:'speaking',ar:'التحدث',icon:'🎙️'}];
const SK15_UNITS={
'Pre-A1':[
[['My name is Ali.','اسمي علي.','Introduce yourself.'],['I can see a bird.','أستطيع رؤية طائر.','Describe an animal.']],
[['The ball is blue.','الكرة زرقاء.','Name the colour.'],['There are two cats.','هناك قطتان.','Count the animals.']],
[['I like my school.','أحب مدرستي.','Write about your school.'],['I have a red bag.','لدي حقيبة حمراء.','Describe an object.']],
[['Good morning, teacher.','صباح الخير يا معلمي.','Greet someone.'],['Please help me.','ساعدني من فضلك.','Ask politely.']]],
'A1':[
[['The bus arrives at nine.','تصل الحافلة الساعة التاسعة.','Find the time.'],['The girl lives near the park.','تعيش الفتاة قرب الحديقة.','Find the location.']],
[['We visit the market on Friday.','نزور السوق يوم الجمعة.','Identify the day.'],['My brother is reading a book.','أخي يقرأ كتابًا.','Describe an action.']],
[['I study English every evening.','أدرس الإنجليزية كل مساء.','Describe your routine.'],['I would like a cup of tea.','أود كوبًا من الشاي.','Make a request.']],
[['Can you show me the way?','هل ترشدني إلى الطريق؟','Ask for directions.'],['I enjoy learning new words.','أستمتع بتعلم كلمات جديدة.','Express a preference.']]],
'A2':[
[['The museum was closed because of the weather.','أغلق المتحف بسبب الطقس.','Find the reason.'],['She has worked here since January.','تعمل هنا منذ يناير.','Identify the duration.']],
[['If it rains, we will stay indoors.','إذا أمطرت سنبقى داخل البيت.','Recognise the condition.'],['I used to cycle to school.','كنت أذهب للمدرسة بالدراجة.','Identify an old habit.']],
[['We should recycle more to protect our environment.','ينبغي أن نعيد التدوير أكثر لحماية البيئة.','Make a suggestion.'],['I have already finished my homework.','أنهيت واجبي بالفعل.','Describe completion.']],
[['Could you explain that again, please?','هل يمكنك شرح ذلك مرة أخرى؟','Ask for clarification.'],['I have never travelled alone before.','لم أسافر وحدي من قبل.','Describe an experience.']]],
'B1':[
[['The committee postponed the event although it was popular.','أجلت اللجنة الفعالية رغم شعبيتها.','Explain a contrast.'],['The report outlines several potential solutions.','يلخص التقرير حلولًا محتملة عدة.','Identify the purpose.']],
[['If I were in your position, I would seek advice.','لو كنت مكانك لطلبت المشورة.','Interpret a hypothetical.'],['The flight had departed before we arrived.','كانت الطائرة قد غادرت قبل وصولنا.','Explain order of events.']],
[['I believe public transport should be more accessible.','أعتقد أن النقل العام ينبغي أن يكون أيسر وصولًا.','Give a reasoned opinion.'],['Despite the delay, our team completed the project.','رغم التأخير، أكمل فريقنا المشروع.','Link contrasting ideas.']],
[['Would you mind describing your experience in detail?','هل تمانع وصف خبرتك بالتفصيل؟','Request an account.'],['I would have preferred a different approach.','كنت أفضل نهجًا مختلفًا.','Express a preference politely.']]],
'B2':[
[['The article questions whether convenience outweighs environmental costs.','تتساءل المقالة إن كانت الراحة تفوق الكلفة البيئية.','Identify the argument.'],['The scheme was abandoned despite its initial popularity.','أُلغي المخطط رغم شعبيته الأولية.','Identify the concession.']],
[['Had they checked the figures, they might have noticed the error.','لو راجعوا الأرقام لربما لاحظوا الخطأ.','Recognise regret.'],['The proposal appears feasible provided sufficient funding is secured.','يبدو الاقتراح قابلًا للتنفيذ إذا توفر التمويل.','Identify a condition.']],
[['While I acknowledge the concern, the evidence remains limited.','رغم تفهمي القلق تبقى الأدلة محدودة.','Qualify a position.'],['The decision should take account of long-term consequences.','ينبغي مراعاة العواقب طويلة المدى.','State a balanced recommendation.']],
[['I appreciate your point; nevertheless, I remain unconvinced.','أقدّر وجهة نظرك، ومع ذلك لم أقتنع.','Disagree tactfully.'],['Could you elaborate on the underlying assumptions?','هل يمكنك توضيح الافتراضات الأساسية؟','Request clarification formally.']]],
'C1':[
[['The author subtly distinguishes innovation from mere novelty.','يميز الكاتب بمهارة الابتكار عن مجرد الجدة.','Analyse nuance.'],['The conclusions are plausible yet open to alternative interpretations.','النتائج معقولة لكنها تحتمل تفسيرات أخرى.','Evaluate evidence.']],
[['Seldom have such modest proposals generated so much controversy.','نادرًا ما أثارت مقترحات متواضعة مثل هذا الجدل.','Recognise inversion.'],['The evidence lends weight to a more nuanced explanation.','تعزز الأدلة تفسيرًا أكثر دقة.','Identify measured confidence.']],
[['A considered response should distinguish principles from practical constraints.','ينبغي للرد المدروس أن يميز المبادئ عن القيود العملية.','Formulate a nuanced response.'],['The data warrant scrutiny before any policy is adopted.','تستدعي البيانات التدقيق قبل إقرار سياسة.','Recommend scrutiny.']],
[['I would be reluctant to draw such a sweeping conclusion.','سأتردد في استخلاص نتيجة شاملة كهذه.','Hedge a criticism.'],['Might we explore the implications in greater depth?','هل يمكن أن نتعمق في دراسة الآثار؟','Invite discussion diplomatically.']]],
'C2':[
[['The purported consensus masks profound conceptual disagreement.','يخفي الإجماع المزعوم خلافًا مفاهيميًا عميقًا.','Interrogate assumptions.'],['The argument is compelling but by no means unassailable.','الحجة مقنعة لكنها ليست بمنأى عن النقد.','Assess limitations.']],
[['Under no circumstances should expediency eclipse accountability.','لا ينبغي بأي حال أن تطغى الملاءمة على المساءلة.','Interpret emphatic inversion.'],['The apparent simplicity belies an intricate set of trade-offs.','تخفي البساطة الظاهرية مفاضلات معقدة.','Recognise nuance.']],
[['To conflate correlation with causation is to court serious error.','خلط الارتباط بالسببية قد يؤدي إلى خطأ جسيم.','Make a conceptual distinction.'],['Even the most persuasive thesis must withstand rigorous scrutiny.','حتى الأطروحة الأكثر إقناعًا يجب أن تصمد أمام التدقيق.','Present rigorous analysis.']],
[['Far be it from me to dismiss an argument without due consideration.','لا أود رفض حجة دون دراسة كافية.','Express tactful reservation.'],['What appears self-evident may be contingent on hidden assumptions.','ما يبدو بديهيًا قد يعتمد على افتراضات خفية.','Qualify an assertion.']]]
};
function sk15Data(){if(!state.skillStudio15||typeof state.skillStudio15!=='object')state.skillStudio15={skill:0,index:0,records:{},feedback:null,transcripts:[]};let o=state.skillStudio15;o.records=o.records||{};o.transcripts=o.transcripts||[];return o}
function sk15Level(){let lvl=bankTier();return SK15_UNITS[lvl]?lvl:'A1'}
function sk15Item(){let o=sk15Data();return SK15_UNITS[sk15Level()][o.skill][o.index]}
function sk15Id(){let o=sk15Data();return sk15Level()+':'+o.skill+':'+o.index}
function sk15Pick(skill){let o=sk15Data();o.skill=Math.max(0,Math.min(3,Number(skill)||0));o.index=0;o.feedback=null;save();render()}
function sk15Next(){let o=sk15Data();o.index=(o.index+1)%2;o.feedback=null;save();render()}
function sk15Words(text){return String(text||'').toLowerCase().replace(/[^a-z'\s]/g,' ').split(/\s+/).filter(Boolean)}
function sk15Compare(expected,heard){
 let a=sk15Words(expected),b=sk15Words(heard),n=a.length,m=b.length;
 let dp=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
 let present=[],missing=[],i=n,j=m;
 while(i&&j){if(a[i-1]===b[j-1]){present.unshift(a[i-1]);i--;j--}else if(dp[i-1][j]>=dp[i][j-1])i--;else j--}
 let tally={};for(let x of present)tally[x]=(tally[x]||0)+1;
 for(let x of a){if(tally[x])tally[x]--;else missing.push(x)}
 let score=n?Math.round(100*present.length/n):0;
 return {score,matched:present,missing,extra:Math.max(0,m-present.length)};
}
function sk15Answer(text,source){
 let o=sk15Data(),expected=sk15Item()[0],value=String(text||'').trim().slice(0,250);
 if(!value){toast('أدخل جوابًا أو تحدث أولًا');return}
 let evaluation=sk15Compare(expected,value);
 let past=o.records[sk15Id()],best=Math.max(past&&past.score||0,evaluation.score);
 o.records[sk15Id()]={score:best,last:evaluation.score,attempts:(past&&past.attempts||0)+1,date:new Date().toISOString()};
 o.feedback={...evaluation,heard:value,source:source||'writing'};
 if(source==='speech')o.transcripts=o.transcripts.concat([{level:sk15Level(),target:expected,heard:value,score:evaluation.score,date:new Date().toISOString()}]).slice(-30);
 if(evaluation.score>=85&&!past?.passed){o.records[sk15Id()].passed=true;state.xp=(Number(state.xp)||0)+10}
 else if(past?.passed)o.records[sk15Id()].passed=true;
 save();render();
}
function sk15Recognized(text){if(state.screen!=='studio15'||sk15Data().skill!==3)return false;sk15Answer(text,'speech');return true}
function sk15Listen(){
 if(window.LingoraSpeech&&typeof window.LingoraSpeech.listen==='function'){window.LingoraSpeech.listen();return}
 let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('التعرف الصوتي غير متاح؛ يمكنك كتابة الجواب');return}
 try{let r=new SR();r.lang='en-US';r.onresult=e=>sk15Recognized(e.results[0][0].transcript);r.onerror=()=>toast('لم ينجح التعرف الصوتي');r.start()}catch(e){toast('تعذر بدء التعرف الصوتي')}
}
function sk15Submit(){let el=document.getElementById('sk15-answer');sk15Answer(el&&el.value,'writing')}
function sk15Stats(){
 let o=sk15Data(),p=Object.entries(o.records).filter(([k])=>k.startsWith(sk15Level()+':'));
 return {passed:p.filter(([,v])=>v.passed).length,attempts:p.reduce((s,[,v])=>s+v.attempts,0),total:8}
}
function sk15Recommend(){let o=sk15Data(),l=sk15Level(),picks=[];for(let skill=0;skill<4;skill++)for(let index=0;index<2;index++){let v=o.records[l+':'+skill+':'+index];picks.push({skill,index,priority:!v?2:v.passed?0:3-(v.score||0)/100})}picks.sort((a,b)=>b.priority-a.priority||a.skill-b.skill||a.index-b.index);let p=picks[0];o.skill=p.skill;o.index=p.index;o.feedback=null;save();render()}
function studio15(){
 const o=sk15Data(),item=sk15Item(),stats=sk15Stats(),skill=SK15_SKILLS[o.skill],isSpeaking=o.skill===3;
 const tabs=SK15_SKILLS.map((s,i)=>'<button class="st15-tab '+(o.skill===i?'selected':'')+'" onclick="sk15Pick('+i+')" aria-pressed="'+(o.skill===i)+'">'+s.icon+' '+s.ar+'</button>').join('');
 const txt=o.skill===1?'استمع إلى الجملة ثم اكتب ما سمعته.':'اكتب الجملة الإنجليزية التالية كما هي للممارسة. يمكنك التعلم من أي أخطاء.';
 const cue=o.skill===0||o.skill===2?'<p class="st15-phrase" lang="en" dir="ltr">'+esc(item[0])+'</p>':(o.skill===3?'<p class="st15-phrase" lang="en" dir="ltr">'+esc(item[0])+'</p>':'<p class="st15-hidden">استمع أولًا قبل كشف النص.</p>');
 const results=o.feedback?'<div class="notice '+(o.feedback.score>=85?'success':'warning')+'" role="status"><b>تطابق الكلمات: '+o.feedback.score+'%</b><p dir="ltr" lang="en">Your words: '+esc(o.feedback.heard)+'</p><p>الكلمات التي لم يتعرف عليها النظام: '+(o.feedback.missing.length?o.feedback.missing.map(esc).join(' · '):'لا توجد')+'</p><p class="muted">هذه مقارنة نصية للكلمات ولا تختبر المخارج الصوتية أو التنغيم أو الطلاقة.</p></div>':'';
 return '<section class="panel st15-shell"><h2>🧠 استوديو المهارات الأربع</h2><p class="muted">تدريبات إضافية مؤلفة لكل مستوى من Pre-A1 إلى C2، مع قياس تحسن الإجابة وتوجيهك نحو نقاط الضعف.</p><div class="st15-tabs">'+tabs+'</div><p>المستوى: '+esc(sk15Level())+' · الإتقان: '+stats.passed+' / '+stats.total+' · محاولات: '+stats.attempts+'</p><button class="btn teal" onclick="sk15Recommend()">✨ اختر تمريني التالي بذكاء</button><h3>'+skill.icon+' '+skill.ar+' — التدريب '+(o.index+1)+'</h3><p class="muted">'+esc(item[2])+' · '+esc(item[1])+'</p>'+cue+'<p class="muted">'+txt+'</p><button class="btn alt" onclick="say(sk15Item()[0])">🔊 تشغيل الجملة</button><label class="label" for="sk15-answer">اكتب العبارة الإنجليزية</label><textarea id="sk15-answer" lang="en" dir="ltr" maxlength="250" rows="2" placeholder="Type your English answer..."></textarea><div class="st15-actions"><button class="btn teal" onclick="sk15Submit()">تحقق من النص</button>'+(isSpeaking?'<button class="btn teal" onclick="sk15Listen()">🎙️ تحدث الآن</button>':'')+'</div>'+results+'<button class="btn alt" onclick="sk15Next()">التالي ←</button><p class="muted">هذه تمارين إضافية محدودة، وليست شهادة أو اختبار كفاءة CEFR معتمدًا. التدريب الصوتي يستخدم النص الناتج عن التعرف ولا يستطيع قياس الأصوات الفردية بدقة.</p></section>';
}

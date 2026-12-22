/* 0.15 offline contextual roleplay: rule-based branching only, not generative AI. */
'use strict';
const TALK15_ACTORS=[
 {name:'مرشد المرفأ',en:'Harbour guide',hello:'Welcome to the harbour! What do you need?',models:['Could you tell me where the ferry leaves?','What time is the next boat?','Thank you for your help.'],responses:['The ferry leaves from the pier beside the blue building.','The next departure depends on the timetable. Please check it at the ticket desk.','You are welcome. Have a safe journey!'],keywords:[['where','ferry','pier','boat'],['time','when','departure','leave'],['thank','thanks','appreciate']]},
 {name:'بائعة السوق',en:'Market seller',hello:'Hello! Welcome to the market. How can I help you?',models:['How much does this cost?','Could you show me another size, please?','Thank you. Have a good day.'],responses:['The price is shown on the label. Would you like help comparing options?','Certainly! Let us look for a size that suits you.','You are welcome. Enjoy your day!'],keywords:[['price','cost','much','buy'],['size','another','small','large'],['thank','thanks','goodbye']]},
 {name:'أمينة المكتبة',en:'Librarian',hello:'Welcome to the library. What would you like to read?',models:['I would like a book about history.','Could you recommend something interesting?','How long may I borrow this book?'],responses:['The history section is on the left.','I recommend asking about our featured reading list.','Please check the borrowing period at the service desk.'],keywords:[['book','history','read','looking'],['recommend','suggest','interesting'],['borrow','long','return','due']]},
 {name:'المعلمة',en:'English teacher',hello:'Welcome to English class! Tell me what you would like to practise.',models:['I want to improve my pronunciation.','Can you help me write better sentences?','I would like to practise speaking confidently.'],responses:['Great choice! Listen carefully, then repeat a sentence.','We can work on complete sentences with clear subjects and verbs.','We will practise short conversations and build confidence step by step.'],keywords:[['pronunciation','sound','repeat','listen'],['write','writing','sentence','grammar'],['speak','speaking','conversation','confident']]}
];
function talk15State(){if(!state.talk15||typeof state.talk15!=='object')state.talk15={place:0,turn:0,history:[],last:null};let o=state.talk15;o.history=o.history||[];return o}
function talk15Start(place){let x=talk15State();x.place=Math.max(0,Math.min(3,Number(place)||0));x.turn=0;x.history=[];x.last=null;save();navigate('talk15')}
function talk15Hints(){return TALK15_ACTORS[talk15State().place]}
function talk15Intent(text){
 let actor=talk15Hints(),words=sk15Words(text);
 let scores=actor.keywords.map(arr=>arr.reduce((n,w)=>n+words.filter(t=>t===w).length,0));
 let max=Math.max(...scores);
 return max>0?scores.indexOf(max):-1;
}
function talk15Evaluate(text,method){
 const t=talk15State(),actor=talk15Hints(),answer=String(text||'').trim().slice(0,220);
 if(!answer){toast('اكتب أو تحدث بجملة أولًا');return}
 const words=sk15Words(answer),intent=talk15Intent(answer),sample=actor.models[Math.max(0,intent)];
 const score=sk15Compare(sample,answer),grammarTip=!/[.!?]$/.test(answer)?'تدرب على إنهاء الجملة بعلامة ترقيم.':(words.length<4?'حاول صياغة جملة أطول وأكثر وضوحًا.':'جيد، حاول استخدام كلمات أدق في المرة التالية.');
 const reply=intent>=0?actor.responses[intent]:'I can help with directions, requests and everyday English. Could you ask in another way?';
 t.last={answer,method,intent,score:score.score,tip:grammarTip,reply,sample,at:new Date().toISOString()};
 t.history.push(t.last);
 if(t.history.length>16)t.history=t.history.slice(-16);
 t.turn++;
 save();render();say(reply);
}
function talk15Typed(){const i=document.getElementById('talk15-input');talk15Evaluate(i&&i.value,'typing')}
function talk15Heard(transcript){if(state.screen!=='talk15')return false;talk15Evaluate(transcript,'speech');return true}
function talk15Listen(){
 if(window.LingoraSpeech&&typeof window.LingoraSpeech.listen==='function'){window.LingoraSpeech.listen();return}
 let SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('التعرف الصوتي غير متاح؛ يمكنك كتابة إجابتك');return}
 try{let r=new SR();r.lang='en-US';r.onresult=e=>talk15Heard(e.results[0][0].transcript);r.onerror=()=>toast('تعذر التعرف على الصوت');r.start()}catch(e){toast('الميكروفون غير متاح')}
}
function talk15Page(){
 let t=talk15State(),actor=talk15Hints(),last=t.last;
 const transcript=t.history.slice(-5).map(x=>'<div class="t15-turn"><p class="t15-user" dir="ltr" lang="en">'+esc(x.answer)+'</p><p class="t15-agent" dir="ltr" lang="en">'+esc(x.reply)+'</p></div>').join('');
 return '<section class="panel"><h2>🎭 تحدث مع '+esc(actor.name)+'</h2><p class="muted">حوار متفرع داخل '+esc(actor.en)+'؛ يتغير جواب الشخصية وفق الكلمات المقصودة في كلامك. هذا نظام محلي محدود بالقواعد، <strong>وليس ذكاءً اصطناعيًا توليديًا أو فهمًا مفتوحًا للغة</strong>.</p><div class="t15-avatar">🧑‍🏫 <span>'+esc(actor.en)+'</span></div><p class="t15-agent" dir="ltr" lang="en">'+esc(actor.hello)+'</p><button class="btn alt" onclick="say(talk15Hints().hello)">🔊 استمع إلى المرشد</button><div class="t15-history">'+transcript+'</div><div class="t15-suggestions"><p>أمثلة يمكنك تجربتها:</p>'+actor.models.map(s=>'<button class="btn alt t15-example" onclick="talk15Sample(this)" data-example="'+esc(s)+'" lang="en" dir="ltr">'+esc(s)+'</button>').join('')+'</div><label for="talk15-input" class="label">ردّك بالإنجليزية</label><textarea id="talk15-input" dir="ltr" lang="en" maxlength="220" placeholder="Ask anything about this scene..."></textarea><div class="t15-actions"><button class="btn teal" onclick="talk15Typed()">✍️ أرسل الرد</button><button class="btn teal" onclick="talk15Listen()">🎙️ تحدث</button></div>'+(last?'<div class="notice" role="status"><p>فهم سياق الرد: '+(last.intent>=0?'تم التعرف على موضوع السؤال':'خارج المواضيع المدعومة')+'</p><p>'+esc(last.tip)+'</p><p class="muted">تقارب العبارة النموذجية: '+last.score+'% (مؤشر نصي تقريبي، وليس تقييمًا صوتيًا)</p><button class="btn alt" onclick="say(talk15State().last.reply)">🔊 اسمع جواب الشخصية</button></div>':'')+'<button class="btn alt" onclick="navigate(\'walk3d\')">🚶 العودة للتجول في المدينة</button></section>';
}
function talk15Sample(b){const e=document.getElementById('talk15-input');if(e)e.value=b.getAttribute('data-example')||''}

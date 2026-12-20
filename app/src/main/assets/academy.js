/* Lingora Academy 0.13: offline staged practice; authored tasks, no external services. */
'use strict';
const ACADEMY_SCENES=[
{key:'harbor',title:'ميناء البحرين',en:'At the harbour',icon:'⛵',subtitle:'المحادثة والاتجاهات',color:'#bfe8fa'},
{key:'market',title:'السوق',en:'At the market',icon:'🏪',subtitle:'المفردات والشراء',color:'#fbe3a8'},
{key:'library',title:'المكتبة',en:'At the library',icon:'📚',subtitle:'القراءة والكتابة',color:'#d4c9fd'},
{key:'school',title:'المدرسة',en:'At school',icon:'🏫',subtitle:'القواعد والمواقف',color:'#c2edce'}];
function academyStore(){if(!state.academy||typeof state.academy!=='object'||Array.isArray(state.academy))state.academy={scene:'harbor',step:0,done:{},mistakes:[],answers:[],mode:'choice'};if(!state.academy.done||typeof state.academy.done!=='object')state.academy.done={};return state.academy;}
function academyTasks(scene=academyStore().scene){
 const bank=levelBank[bankTier()]||[];
 const offsets={harbor:0,market:1,library:2,school:3};
 const shift=offsets[scene]||0;
 return Array.from({length:4},(_,j)=>({source:bank[(shift+j)%bank.length],index:(shift+j)%bank.length}));
}
function academyChooseScene(key){if(!ACADEMY_SCENES.some(s=>s.key===key))return;let a=academyStore();a.scene=key;a.step=0;a.feedback=null;save();sfx('open');render();}
function academySelect(answer){let a=academyStore(),tasks=academyTasks();if(a.feedback||!Number.isInteger(answer)||answer<0||answer>=tasks[0].source.opts.length)return;let t=tasks[Math.min(a.step,3)],ok=answer===t.source.a;
 const id=bankTier()+':'+a.scene+':'+a.step;a.done[id]={ok,date:new Date().toISOString(),answer};a.feedback={ok,chosen:answer,correct:t.source.a};a.answers=(a.answers||[]).concat([{id,ok,skill:t.source.skill,date:new Date().toISOString()}]).slice(-300);
 if(!ok)a.mistakes=(a.mistakes||[]).concat([{id,scene:a.scene,level:bankTier(),prompt:t.source.en,correct:t.source.opts[t.source.a],skill:t.source.skill}]).slice(-50);
 else{state.xp=(Number(state.xp)||0)+15;}
 updateMastery(bankTier(),t.index,ok);scheduleCard(bankTier(),t.index,ok);save();sfx(ok?'success':'wrong');render();
}
function academyNext(){let a=academyStore();if(!a.feedback)return;a.feedback=null;a.step=Math.min(4,a.step+1);save();render();}
function academyRestart(){let a=academyStore();a.step=0;a.feedback=null;save();render();}
function academyProgress(){let done=Object.values(academyStore().done).filter(v=>v&&v.ok).length;return {done,total:Object.keys(academyStore().done).length};}
function academy(){
 const a=academyStore(),scene=ACADEMY_SCENES.find(s=>s.key===a.scene)||ACADEMY_SCENES[0],items=academyTasks(),stats=academyProgress();
 let sceneHtml='<div class="academy-horizon" role="img" aria-label="رسم تفاعلي مبسط لمنطقة '+esc(scene.title)+'"><div class="academy-sun"></div><div class="academy-place" aria-hidden="true">'+scene.icon+'</div><div class="academy-road" aria-hidden="true"></div><div class="academy-avatar" aria-hidden="true">🧑‍🎓</div><div class="academy-scene-name">'+esc(scene.en)+'</div></div>';
 let pick='<div class="academy-places" role="group" aria-label="اختر المنطقة">'+ACADEMY_SCENES.map(s=>'<button class="academy-placebtn '+(s.key===a.scene?'selected':'')+'" onclick="academyChooseScene(\''+s.key+'\')" aria-pressed="'+(s.key===a.scene)+'"><span class="academy-emoji">'+s.icon+'</span><b>'+esc(s.title)+'</b><small>'+esc(s.subtitle)+'</small></button>').join('')+'</div>';
 let body='';
 if(a.step>=4){body='<div class="notice success"><h2>🎉 انتهت مهمات '+esc(scene.title)+'</h2><p>احتُفظ بإجاباتك على هذا الجهاز، ويمكنك العودة للمراجعة أو اختيار منطقة جديدة.</p><button class="btn big" onclick="academyRestart()">↻ كرر التدريب</button></div>';}
 else {let t=items[a.step].source;let feedback=a.feedback;
 body='<div class="academy-task"><div class="row"><b>المهمة '+(a.step+1)+' / 4</b><span>'+esc(bankTier())+' · '+esc(t.skill)+'</span></div><div class="progress"><div style="width:'+(a.step*25)+'%"></div></div><p class="academy-sentence" dir="ltr" lang="en">'+esc(t.en)+'</p><button class="btn alt" onclick="say('+JSON.stringify(t.en).replace(/"/g,'&quot;')+')">🔊 استمع للجملة</button><p>'+esc(t.ar)+'</p><p dir="ltr" lang="en"><strong>'+esc(t.q)+'</strong></p><div class="choices">'+t.opts.map((opt,i)=>'<button class="choice '+(feedback?(i===feedback.correct?'good':i===feedback.chosen?'bad':''):'')+'" '+(feedback?'disabled':'')+' onclick="academySelect('+i+')" lang="en" dir="ltr">'+esc(opt)+'</button>').join('')+'</div>'+(feedback?'<div class="notice '+(feedback.ok?'success':'warning')+'" role="status"><b>'+(feedback.ok?'إجابة صحيحة!':'مراجعة الإجابة')+'</b><p lang="en" dir="ltr">'+esc(t.why)+'</p></div><button class="btn big teal" onclick="academyNext()">التالي ←</button>':'')+'</div>';}
 return '<section class="panel academy-panel"><h2>🏙️ أكاديمية المدينة التفاعلية</h2><p class="muted">أربع مناطق، ومهمات قصيرة لمستواك، وحفظ منفصل لكل متعلم دون إنترنت. المشهد مرسوم بتحريك ثنائي الأبعاد ومنظور بصري؛ وليس عالمًا ثلاثي الأبعاد حقيقيًا.</p>'+sceneHtml+pick+'<div class="notice">✅ مهمات متقنة: <b>'+stats.done+'</b> · محاولات محفوظة: <b>'+stats.total+'</b></div>'+body+'</section><section class="panel"><h2>📊 راجع التعلم</h2><p class="muted">الأخطاء المسجلة في الأكاديمية: '+(a.mistakes||[]).length+'. تعود المهام نفسها إلى نظام المراجعة المتباعدة.</p><div class="grid"><button class="btn alt" onclick="navigate(\'detective\')">🔎 محقق الأخطاء</button><button class="btn alt" onclick="navigate(\'coach\')">🧠 المدرب الذكي</button><button class="btn alt" onclick="navigate(\'voice\')">🎙️ التدريب الصوتي</button><button class="btn alt" onclick="navigate(\'profiles\')">👨‍👩‍👧 تقرير الأسرة</button></div></section>';
}

render();

function openHomeworkPhoto(){if(window.LingoraFiles&&typeof window.LingoraFiles.importHomeworkPhoto==='function'){window.LingoraFiles.importHomeworkPhoto();return}toast('اختر صورة واجب من تطبيق أندرويد؛ التعرف المحلي على الصور لا يعمل في معاينة المتصفح');}
function homeworkTextRecognized(text){const clean=String(text||'').replace(/\\s+/g,' ').trim().slice(0,220);if(!/[a-z]{3,}/i.test(clean)){toast('لم أجد كلمات إنجليزية واضحة؛ جرّب صورة أقرب');return}state.homeworkPhotoText=clean;state.screen='homework';state.homeworkDraft=null;save();render();const e=$('#hwtext');if(e)e.value=clean;toast('تم استخراج نص الواجب محليًا، راجعه قبل إنشاء التدريب');}

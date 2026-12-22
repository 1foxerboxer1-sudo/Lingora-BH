/* Lingora v0.15 - walkable offline WebGL teaching district. Not photorealistic. */
'use strict';
const W15_BUILDINGS=[{name:'المرفأ',x:-6,z:11,level:0,color:[.35,.66,.85],h:3.8},{name:'السوق',x:6,z:11,level:1,color:[.9,.60,.36],h:4},{name:'المكتبة',x:-6,z:24,level:2,color:[.64,.53,.82],h:4.8},{name:'الأكاديمية',x:6,z:24,level:3,color:[.43,.73,.55],h:5.7}];
let w15Run=null;
function w15State(){if(!state.walk3d||typeof state.walk3d!=='object')state.walk3d={x:0,z:0,yaw:0,visits:{}};return state.walk3d}
function w15Near(){let s=w15State();return W15_BUILDINGS.map(b=>({b,d:Math.hypot(s.x-b.x,s.z-b.z)})).sort((a,b)=>a.d-b.d)[0]}
function w15Enter(){let n=w15Near();if(n.d>6.4){toast('تقدم نحو المبنى للدخول');return}let s=w15State();s.visits[n.b.level]=(s.visits[n.b.level]||0)+1;let e=expData();e.place=n.b.level;e.task=0;e.mode='lesson';e.feedback=null;save();navigate('expedition')}
function w15Move(which,on){if(w15Run)w15Run.keys[which]=!!on}
function w15Key(event,on){if(state.screen!=='walk3d')return;const k={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'turnleft',ArrowRight:'turnright',w:'forward',s:'back',a:'left',d:'right',q:'turnleft',e:'turnright'}[event.key];if(!k)return;event.preventDefault();w15Move(k,on)}
function w15Page(){
 setTimeout(w15Start,0);
 const b=(key,label)=>'<button class="w15-button" type="button" onpointerdown="w15Move(\''+key+'\',true)" onpointerup="w15Move(\''+key+'\',false)" onpointercancel="w15Move(\''+key+'\',false)" onpointerleave="w15Move(\''+key+'\',false)" aria-label="'+label+'">'+label+'</button>';
 return '<section class="panel"><h2>🚶 مدينة لينغورا: التجول بين المباني</h2><p class="muted">محرك رسومي ثلاثي الأبعاد WebGL يعمل دون إنترنت. هذه مبانٍ ثلاثية الأبعاد هندسية، وليست رسومًا واقعية بجودة ألعاب الأجهزة الحديثة.</p><div class="w15-stage"><canvas id="w15Canvas" width="640" height="400" aria-label="مدينة ثلاثية الأبعاد يمكن التجول فيها باستخدام أزرار الاتجاه"></canvas><div id="w15Status" class="w15-status">اختر مبنى للتعلم</div><span class="w15-cross">+</span></div><div class="w15-pad">'+b('turnleft','↶')+b('forward','↑')+b('turnright','↷')+b('left','←')+b('back','↓')+b('right','→')+'</div><button class="btn big teal" onclick="w15Enter()">🚪 ادخل المبنى وابدأ الدروس</button><p class="muted">يمكنك أيضًا استخدام W/A/S/D على الكمبيوتر والسهمين للاستدارة. تحفَظ زياراتك وموقعك على هذا الجهاز.</p><button class="btn alt" onclick="talk15Start(w15Near().b.level)">🎭 تحدث مع شخصية المبنى القريب</button><button class="btn alt" onclick="navigate(\'studio15\')">🎧 استوديو المهارات الأربع</button><button class="btn alt" onclick="navigate(\'expedition\')">الانتقال إلى الدروس مباشرة</button></section>'
}
function w15Start(){
 const canvas=document.getElementById('w15Canvas');if(!canvas||state.screen!=='walk3d')return;
 if(w15Run)w15Run.active=false;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true});if(!gl){const status=document.getElementById('w15Status');if(status)status.textContent='WebGL غير متاح على هذا الهاتف؛ استخدم زر الدروس مباشرة';return}
 const vsrc='attribute vec3 pos;attribute vec3 rgb;attribute vec3 norm;uniform vec3 camera;uniform float angle;uniform float aspect;varying vec3 col;varying float dist;void main(){vec3 d=pos-camera;float c=cos(angle),s=sin(angle);float x=c*d.x-s*d.z;float z=s*d.x+c*d.z;float y=d.y+z*.11;float depth=max(z,.09);gl_Position=vec4(x*1.4/aspect,y*1.4,depth*1.01-.2,depth);col=rgb*(.66+.34*max(dot(norm,normalize(vec3(-.4,.9,-.6))),0.));dist=z;}';
 const fsrc='precision mediump float;varying vec3 col;varying float dist;void main(){float f=clamp((dist-25.)/32.,0.,.6);gl_FragColor=vec4(mix(col,vec3(.70,.85,.95),f),1.);}';
 function shader(type,source){let z=gl.createShader(type);gl.shaderSource(z,source);gl.compileShader(z);if(!gl.getShaderParameter(z,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(z));return z}
 let program=gl.createProgram();
 try{gl.attachShader(program,shader(gl.VERTEX_SHADER,vsrc));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fsrc));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))}catch(e){document.getElementById('w15Status').textContent='تعذر تشغيل الرسوم الثلاثية الأبعاد';return}
 let data=[];function tri(a,b,c,color,n){for(const p of [a,b,c])data.push(...p,...color,...n)}
 function quad(a,b,c,d,color,n){tri(a,b,c,color,n);tri(a,c,d,color,n)}
 function cube(x,y,z,w,h,d,color){
 let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
 quad([l,t,n],[r,t,n],[r,t,f],[l,t,f],color.map(v=>Math.min(1,v*1.15)),[0,1,0]);
 quad([l,b,n],[l,t,n],[r,t,n],[r,b,n],color,[0,0,-1]);
 quad([r,b,f],[r,t,f],[l,t,f],[l,b,f],color.map(v=>v*.8),[0,0,1]);
 quad([l,b,f],[l,t,f],[l,t,n],[l,b,n],color.map(v=>v*.75),[-1,0,0]);
 quad([r,b,n],[r,t,n],[r,t,f],[r,b,f],color,[1,0,0]);
 }
 cube(0,-.22,16,30,.4,50,[.39,.67,.46]);
 cube(0,-.05,17,3.6,.1,42,[.61,.63,.64]);
 W15_BUILDINGS.forEach(p=>{cube(p.x,p.h/2,p.z,5,p.h,5.5,p.color);cube(p.x,p.h+.23,p.z,5.6,.46,6,[.9,.89,.77]);cube(p.x,p.h*.25,p.z-2.8,1.3,p.h*.5,.12,[.13,.30,.47]);for(let i=0;i<3;i++)cube(p.x-1.5+i*1.5,p.h*.75,p.z-2.8,.9,.8,.1,[.65,.90,.96]);});
 for(let j=0;j<10;j++){let x=j%2===0?-10:10,z=3+j*2.85;cube(x,.55,z,.35,1.1,.35,[.37,.25,.14]);cube(x,1.5,z,1.5,1.35,1.5,[.26,.57,.31]);}
 cube(-14,-.15,13,5,.2,25,[.27,.57,.76]);cube(-11,.17,10,2,.3,5,[.57,.41,.25]);
 gl.useProgram(program);const buff=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buff);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(const [n,offset] of [['pos',0],['rgb',3],['norm',6]]){const loc=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,offset*4)}
 let cam=gl.getUniformLocation(program,'camera'),yaw=gl.getUniformLocation(program,'angle'),aspect=gl.getUniformLocation(program,'aspect');
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);let run={active:true,keys:{},last:0},s=w15State();w15Run=run;
 function frame(time){if(!run.active||state.screen!=='walk3d'||!document.getElementById('w15Canvas')){run.active=false;return}
 let dt=Math.min(.05,(time-(run.last||time))/1000);run.last=time;
 let k=run.keys,turn=Number(!!k.turnright)-Number(!!k.turnleft),fb=Number(!!k.forward)-Number(!!k.back),lr=Number(!!k.right)-Number(!!k.left);
 s.yaw+=turn*dt*1.75;
 let dx=(Math.sin(s.yaw)*fb+Math.cos(s.yaw)*lr)*3.4*dt,dz=(Math.cos(s.yaw)*fb-Math.sin(s.yaw)*lr)*3.4*dt;
 if(dx||dz){let x=Math.max(-11,Math.min(11,s.x+dx)),z=Math.max(-1,Math.min(33,s.z+dz));if(!W15_BUILDINGS.some(v=>Math.abs(x-v.x)<2.7&&Math.abs(z-v.z)<3.1)){s.x=x;s.z=z}}
 gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.65,.83,.96,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(cam,s.x,1.65,s.z);gl.uniform1f(yaw,s.yaw);gl.uniform1f(aspect,canvas.width/canvas.height);gl.drawArrays(gl.TRIANGLES,0,data.length/9);
 const p=w15Near(),stat=document.getElementById('w15Status');if(stat&&p)stat.textContent=(p.d<=6.4?'🚪 يمكن دخول ':'📍 أقرب مبنى: ')+p.b.name+' · '+p.d.toFixed(1)+'م';
 if(turn||dx||dz){if(!run.lastSaved||time-run.lastSaved>1500){save();run.lastSaved=time}}
 requestAnimationFrame(frame)
 }requestAnimationFrame(frame)
}

document.addEventListener("keydown",function(e){if(!e.repeat)w15Key(e,true)});
document.addEventListener("keyup",function(e){w15Key(e,false)});
window.addEventListener("blur",function(){if(w15Run)w15Run.keys={}});

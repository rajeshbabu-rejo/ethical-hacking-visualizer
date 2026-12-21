'use strict';
(async()=>{
 const compressed=Uint8Array.from(atob(document.getElementById('scenes').textContent),c=>c.charCodeAt(0));
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
 const {catalog,units,roman,cases,glyphs}=await new Response(stream).json();
 document.getElementById('scenes').remove();
 document.getElementById('status').hidden=true;
 document.querySelector('.workspace').hidden=false;
 const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=t=>String(t).padStart(2,'0');
 const icon=(name,x,y,z,color)=>'<g transform="translate('+(x-z/2)+' '+(y-z/2)+') scale('+(z/24)+')"><path fill="none" stroke="'+color+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" d="'+glyphs[name]+'"/></g>';
 const lessons=catalog.map((entry,j)=>({...entry,
  frame:(mode,step,input)=>cases[j][input??'default'][mode].seq[step],
  quiz:(mode,input)=>cases[j][input??'default'][mode].question
 }));

// Independent local verification of the illustrated test inputs. All data are fictional.
async function cryptoCheck(id,m){
 const api=globalThis.crypto?.subtle;
 if(!api)return 'Web Crypto is unavailable here. The diagram is a recorded example. Open in a current browser with Web Crypto to verify it locally.';
 const encode=s=>new TextEncoder().encode(s),bytes=str=>Uint8Array.from(str.match(/../g),v=>parseInt(v,16));
 const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
 const a='Room 308',b='Room 309';
 if(id==='digest'){
  const x=await api.digest('SHA-256',encode(a)),y=await api.digest('SHA-256',encode(m?a+'\n':b));
  const changed=Array.from(new Uint8Array(x)).reduce((total,q,j)=>total+(q^new Uint8Array(y)[j]).toString(2).split('1').length-1,0);
  return 'Browser SHA-256\nOriginal\n'+hex(x)+'\nReceived\n'+hex(y)+'\n'+changed+' of 256 bits differ.';
 }
 if(id==='sealed'){
   const key=await api.importKey('raw',bytes('000102030405060708090A0B0C0D0E0F'),'AES-GCM',false,['decrypt']);
   const record=bytes('96416CC22F7C86D7237C759600861520E57E35B007C2846B');
   if(m===2)record[record.length-1]^=1;
   const label=m===1?'v3':'v2',prefix='Browser AES-128-GCM\nReceived version '+label+'\nReceived tag '+hex(record.slice(-16))+'\n';
   try{let result=await api.decrypt({name:'AES-GCM',iv:bytes('101112131415161718191A1B'),additionalData:encode(label),tagLength:128},key,record);return prefix+'Authenticated. Released “'+new TextDecoder().decode(result)+'”.'}
   catch(e){if(e.name==='OperationError')return prefix+'Authentication failed. No plaintext released.';throw e}
 }
 if(id==='signed'){
   const pair=await api.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
   const config={name:'ECDSA',hash:'SHA-256'},orig=encode('v2|'+a),rx=encode('v2|'+(m===1?b:a));
   const sig=await api.sign(config,pair.privateKey,orig);
   const original=await api.verify(config,pair.publicKey,sig,orig),ok=await api.verify(config,pair.publicKey,sig,rx);
   return 'Browser ECDSA P-256 / SHA-256\nTemporary key generated locally\nOriginal verifies · '+original+'\nReceived verifies · '+ok+'\n'+(m===2?'No Office binding is supplied in this case.':'Office identity is an assumption in the diagram.')+' The temporary browser key has no real Office identity.';
 }
}

;
(()=>{
const $=id=>document.getElementById(id),all=(s,e=document)=>[...e.querySelectorAll(s)],body=document.body;
const smallIcon=(n,z=18)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${icon(n,12,12,24,'currentColor')}</svg>`;
const buttonText=(id,ic,text='')=>$(id).innerHTML=smallIcon(ic)+esc(text);
all('[data-icon]').forEach(b=>{if(b.textContent)b.setAttribute('aria-label',b.textContent);b.insertAdjacentHTML('afterbegin',smallIcon(b.dataset.icon))});
const mobile=matchMedia('(max-width:1000px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let i=0,m=0,s=0,n,lab,f,playing=false,timer,motion=[],paused=false,version=0,expanded=1;
const speed=()=>Number($('speed').value),liveTopics=['digest','sealed','signed'];
const asSVG='<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 1000 350"></svg>';
$('board').innerHTML=asSVG;const svg=$('board').firstElementChild;
function nav(){
 $('nav').innerHTML=units.map(([title,,ic],k)=>`<div class="group"><button class="courseunit ${lab.unit===k+1?'sel':''}" data-unit="${k+1}" aria-expanded="${expanded===k+1}" aria-controls="unit${k}"><span class="unitIcon">${smallIcon(ic,20)}</span><span><small>Unit ${roman[k]} · 15 hours</small>${esc(title)}</span>${smallIcon('chev',16)}</button><div id="unit${k}" class="topics" ${expanded===k+1?'':'hidden'}>${lessons.map((t,j)=>t.unit===k+1?`<a href="#${t.id}" ${j===i?'class="active" aria-current="page"':''}><span>${num(j+1)}</span>${esc(t.nav)}</a>`:'').join('')}</div></div>`).join('');
}
function menu(open=false){body.classList.toggle('drawer',open&&mobile.matches);$('veil').hidden=!body.classList.contains('drawer');$('menu').setAttribute('aria-expanded',mobile.matches?open:!body.classList.contains('noRail'))}
$('nav').onclick=e=>{let b=e.target.closest('[data-unit]'),a=e.target.closest('a');if(b){expanded=+b.dataset.unit===expanded?0:+b.dataset.unit;nav();$('nav').querySelector('[data-unit="'+b.dataset.unit+'"]').focus({preventScroll:true})}if(a){menu();if(a.hash===location.hash)openLesson();}};
$('menu').onclick=()=>{if(!mobile.matches)body.classList.toggle('noRail');menu(!body.classList.contains('drawer'))};
$('veil').onclick=()=>menu();mobile.onchange=()=>menu();
function sync(){
 const replay=s===4&&!playing&&!paused;
 buttonText('play',playing?'pause':replay?'refresh':'play',playing?'Pause':replay?'Replay':paused?'Resume':'Play');
 $('step').innerHTML=(s===4?(i===lessons.length-1?'Start over':'Next'):'Step')+smallIcon('next');
 $('step').setAttribute('aria-label',s===4?(i===lessons.length-1?'Start over':'Continue to next lesson'):'Step');
 $('back').disabled=!s;$('reset').disabled=!s&&!playing;
}
function stop(freeze=false){
 clearTimeout(timer);playing=false;
 if(freeze){motion=motion.filter(a=>a.playState==='running'||a.playState==='paused');motion.forEach(a=>a.pause());paused=motion.length>0}
 else{motion.forEach(a=>a.cancel());motion=[];paused=false}sync()
}
function animate(el,frames,duration=545,delay=0){if(reduce.matches||!el.animate)return;motion.push(el.animate(frames,{duration:duration/speed(),delay:delay/speed(),easing:'cubic-bezier(.22,.7,.26,1)',fill:'backwards'}))}
function draw(transition=false){
 f=lab.frame(m,s,n);
 const old=new Map(all('[data-object]',svg).map(el=>[el.dataset.object,el]));
 const seen=new Set(all('[data-show]',svg).map(el=>el.dataset.show));
 const temp=document.createElementNS('http://www.w3.org/2000/svg','svg');temp.innerHTML=f.svg;
 const changes=[];
 for(const el of all('[data-object]',temp)){
   const prev=old.get(el.dataset.object);if(!prev||!transition)continue;
   const start=prev.getAttribute('transform'),end=el.getAttribute('transform');
   if(prev.innerHTML!==el.innerHTML)prev.innerHTML=el.innerHTML;
   prev.setAttribute('transform',end);el.replaceWith(prev);
   if(start!==end)changes.push([prev,start,end]);
 }
 svg.replaceChildren(...temp.childNodes);svg.setAttribute('aria-label',f.evidence+' '+f.say);
 const cssTr=tr=>tr.replace(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/,'translate($1px, $2px)');
 if(transition){
   for(const [el,from,to] of changes){
     const transfer=lab.id==='permission'&&el.dataset.object==='request'&&[from,to].some(v=>v.includes('718 '));
     const keys=[{transform:cssTr(from)}];
     if(transfer)keys.push({opacity:0,transform:cssTr(from),offset:0.36},{opacity:0,transform:cssTr(to),offset:0.38});
     keys.push({transform:cssTr(to),opacity:1});animate(el,keys,590);
   }
   for(const el of all('[data-show]',svg))if(!seen.has(el.dataset.show)){
      animate(el,[{opacity:0},{opacity:1}],365,changes.length?220:25);
      for(const p of all('path[fill="none"]:not([stroke-dasharray])',el)){let len=p.getTotalLength();if(len>55)animate(p,[{strokeDasharray:len+' '+len,strokeDashoffset:len},{strokeDasharray:len+' '+len,strokeDashoffset:0}],470)}
   }
 }
 $('stepName').textContent=s===1?'Pause & predict':lab.steps[s];$('say').textContent=f.say;$('ticker').classList.toggle('ask',s===1);
 all('button',$('track')).forEach((el,k)=>{el.className=k<s?'done':'';if(k===s)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');el.querySelector('b').innerHTML=k<s?smallIcon('check',14):k+1});
 all('button',$('modes')).forEach((el,k)=>el.setAttribute('aria-pressed',k===m));
 if(lab.param){$('value').textContent=n;$('range').value=n}
 $('caseKind').textContent=s===4?lab.bridge:liveTopics.includes(lab.id)?'Browser verification available in Evidence':'Fictional case · '+lab.modes.length+' scenarios';
 if(s===4||s===1){playing=false;clearTimeout(timer)}
 sync();
}
function setStep(j,animate=true){stop();const old=s;s=Math.min(4,Math.max(0,j));draw(animate&&Math.abs(old-s)===1)}
function schedule(delay=3000){clearTimeout(timer);timer=setTimeout(()=>{if(!playing)return;if(s===4){stop();return}stop();playing=true;s++;draw(true);if(playing)schedule()},delay/speed())}
function play(){if(playing){stop(true);return}
 if(paused){motion.forEach(a=>a.play());paused=false;if(s===1||s===4){sync();return}}
 else if(s===4)setStep(0,false);
 playing=true;sync();schedule(s===0?1220:2400)
}
function scenario(j,preserve=false){stop();m=j;if(!preserve)s=0;draw(preserve);if(!preserve)$('stageWrap').scrollLeft=0}
function openLesson(){
 if($('popup').open)$('popup').close();if($('large').open)$('large').close();
 i=Math.max(0,lessons.findIndex(t=>t.id===location.hash.slice(1)));lab=lessons[i];expanded=lab.unit;
 n=lab.param?.[4];s=m=0;$('compare').checked=false;stop();nav();menu();$('crumb').innerHTML=`Unit ${roman[lab.unit-1]} &nbsp;·&nbsp; ${esc(units[lab.unit-1][0])} &nbsp; <span>/ &nbsp; Lesson ${num(i+1)} of ${lessons.length}</span>`;
 $('title').textContent=lab.title;document.title=lab.nav+' · Security Evidence Lab';
 $('next').disabled=i===lessons.length-1;$('prev').disabled=!i;
 $('modes').innerHTML=lab.modes.map((t,k)=>`<button data-mode="${k}">${esc(t)}</button>`).join('');
 $('track').innerHTML=lab.steps.map((t,k)=>`<button data-step="${k}" aria-label="Step ${k+1}, ${esc(t)}"><b>${k+1}</b>${esc(t)}</button>`).join('<i></i>');
 $('param').hidden=!lab.param;
 if(lab.param){let [label,min,max,step,val]=lab.param;$('paramTitle').textContent=label;Object.assign($('range'),{min,max,step,value:val});$('range').setAttribute('aria-label',label)}

 $('continue').innerHTML=esc(i===lessons.length-1?'Return to permission & scope':'Next · '+lessons[i+1].nav)+smallIcon('next',16);
 draw();$('stageWrap').scrollLeft=0;window.scrollTo(0,0);
 const active=$('nav').querySelector('.active');let r=active.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)active.scrollIntoView({block:'nearest'});
}
function go(j){if(j>=0&&j<lessons.length)location.hash=lessons[j].id}
$('prev').onclick=()=>go(i-1);$('next').onclick=()=>go(i+1);$('continue').onclick=()=>go((i+1)%lessons.length);
$('step').onclick=()=>s===4?go((i+1)%lessons.length):setStep(s+1);
$('back').onclick=()=>setStep(s-1);$('reset').onclick=()=>{setStep(0,false);$('stageWrap').scrollLeft=0};
$('reset').title='Rewind this scenario (R)';$('play').onclick=play;
$('speed').onchange=()=>{if(playing)schedule(2400)};
$('track').onclick=e=>{const b=e.target.closest('button');if(b)setStep(+b.dataset.step)};
$('modes').onclick=e=>{const b=e.target.closest('button');if(b)scenario(+b.dataset.mode,$('compare').checked)};
$('fit').onclick=()=>{const on=$('stageWrap').classList.toggle('fit');$('fit').textContent=on?'Enlarge':'Fit diagram';document.querySelector('.phonebar span').textContent=on?'Showing the entire diagram':'Swipe to inspect the diagram';$('stageWrap').scrollLeft=0};
$('range').oninput=e=>{n=+e.target.value;setStep(s,false)};
$('present').onclick=()=>{stop();const on=body.classList.toggle('present');menu();$('present').setAttribute('aria-pressed',on);$('present').setAttribute('aria-label',on?'Exit presentation':'Present');buttonText('present',on?'x':'expand',on?'Exit presentation':'Present');window.scrollTo(0,0)};
$('zoom').onclick=()=>{stop();$('zoomTitle').textContent=lab.title;$('zoomSpace').append($('studio'));$('zoom').hidden=true;$('large').showModal()};
$('unzoom').onclick=()=>$('large').close();$('large').onclose=()=>{document.querySelector('.topic').after($('studio'));$('zoom').hidden=false;$('zoom').focus({preventScroll:true})};
function pop(title,html){stop();version++;$('popupTitle').textContent=title;$('content').innerHTML=html;$('popup').setAttribute('aria-labelledby','popupTitle');$('popup').showModal();$('popup').scrollTop=0}
$('close').onclick=()=>$('popup').close();$('popup').onclose=()=>{version++};
const para=(a,b)=>'<h3>'+esc(a)+'</h3><p>'+esc(b)+'</p>';
$('inspect').onclick=()=>{
 pop('Evidence · '+lab.modes[m],para('Step '+(s+1)+' of 5 · '+lab.steps[s],f.evidence)+para('What remains uncertain',f.limit)+para('Key terms',lab.terms)+(liveTopics.includes(lab.id)?s>=2?'<button id="verify" class="primary">Verify in this browser</button><div class="callout" role="status" id="live"></div>':'<p><small>Step through the prediction to enable browser verification.</small></p>':'')+'<button id="revise">'+(s?'Replay this step':'Go to prediction')+'</button>');
 $('revise').onclick=()=>{const to=s||1;$('popup').close();setStep(to-1,false);requestAnimationFrame(()=>requestAnimationFrame(()=>setStep(to)))};
 if($('verify'))$('verify').onclick=async()=>{const id=version;$('verify').disabled=true;$('live').textContent='Verifying locally…';let msg;
 try{msg=await cryptoCheck(lab.id,m)}catch(e){msg='Live check unavailable in this browser. The illustrated example remains available.'}
 if(id===version&&$('popup').open){$('live').textContent=msg;$('verify').disabled=false}}
};
$('guide').onclick=()=>pop('Student guide and slides',para('Follow the placement notice','Start with permission and scope, then follow the network, assessment evidence, the signed notice and the portal incident. Each unit contains six lessons.')+
 para('Try a comparison','Select Play. At the prediction, say what you think will happen. Choose Step or press → to continue. Select Keep step and change the scenario to compare the same event in both cases.')+
 para('Inspect your evidence','Open Evidence to see the observation, what remains uncertain and key terms. Quick check lets you practise. Choosing an option sends the case number and your choice for feedback. No name or sign-in is required.')+
 para('Keyboard controls','Use ← and → to step, K to play or pause, R to rewind and P for presentation view.')+
 '<h3>Unit I slides</h3><p><a target="_blank" rel="noopener" href="./slides/Unit-I-Journey-of-a-Message.pdf">The journey of a message · 19 slides</a></p><p><a target="_blank" rel="noopener" href="./slides/Unit-I-Networking-Foundations.pdf">Networking foundations · 86 slides</a></p>');
$('check').onclick=()=>{
 const q=lab.quiz(m,n);
 pop('Quick check · '+lab.modes[m],'<h2>'+esc(q.q)+'</h2><div class="options">'+q.options.map((o,k)=>'<button data-answer="'+k+'">'+'ABC'[k]+' &nbsp; '+esc(o)+'</button>').join('')+'</div><div class="callout" id="feedback" role="status"></div><button id="review">Review the evidence</button>');
 const review=()=>{$('popup').close();setStep(1,false)};
 $('review').onclick=review;
 let attempt=0;
 document.querySelector('.options').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const seq=++attempt,run=version;
  all('.options button').forEach(x=>x.className='');
  $('feedback').textContent='Checking…';$('review').onclick=review;$('review').textContent='Review the evidence';
  const params=new URLSearchParams({case:q.ref,choice:b.dataset.answer});
  try{
   const result=await fetch('https://ehpt-evidence-checks.hrbchand.workers.dev/check?'+params,{signal:AbortSignal.timeout(12000),credentials:'omit',referrerPolicy:'no-referrer'});
   if(!result.ok)throw Error('Feedback unavailable');
   const {ok,reason}=await result.json();
   if(seq!==attempt||version!==run||!$('popup').open)return;
   b.className=ok?'good':'bad';
   $('feedback').textContent=(ok?'Correct. ':'Reconsider that choice. ')+reason;
   if(ok){
    $('review').textContent=i===lessons.length-1?'Return to lesson 1':'Continue to the next lesson';
    $('review').onclick=()=>{$('popup').close();go((i+1)%lessons.length)};
   }
  }catch(err){
   if(seq===attempt&&version===run&&$('popup').open)$('feedback').textContent='Feedback needs an internet connection. Choose an answer again or review the evidence.';
  }
 };
};

$('about').onclick=()=>pop('Security Evidence Lab',para('23SU06MJF1 · Ethical Hacking & Penetration Testing','Dr. C Rajesh Babu · Associate Professor · Woxsen University')+para('One thread across four units','Use the placement notice to connect permission, network delivery, evidence quality, cryptographic verification and incident response. Each unit has six teaching demonstrations for the 15-hour syllabus.')+para('What runs here','All cases use fictional records. The tool views explain prepared evidence. They do not contact systems or execute security tools. Three cryptography lessons can independently verify their examples in your browser. Quick check sends only a case identifier and the selected option for practice feedback. The lab has no submission history.')+para('Using the lab','Pick a scenario and press Play. After the prediction, step through the evidence or press Play again. Select any numbered step to revisit it. Keep step holds the stage when you switch scenarios. Check your reasoning with Quick check.'));
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||$('popup').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();if(k==='escape'&&!$('large').open){if(body.classList.contains('drawer'))menu();else if(body.classList.contains('present'))$('present').click();return}
 if(k==='arrowright'||k==='arrowleft'){e.preventDefault();if(k==='arrowright'&&s===4)go((i+1)%lessons.length);else setStep(s+(k==='arrowright'?1:-1))}else if(k==='k')play();else if(k==='r')$('reset').click();else if(k==='p'&&!$('large').open)$('present').click();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop(true)});
window.addEventListener('hashchange',openLesson);openLesson()
})();

;
})().catch(()=>{document.getElementById("status").hidden=false;document.getElementById("status").textContent="Open this lab in a current Chrome, Safari, Firefox or Edge browser and reload.";});

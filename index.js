/* To add a topic: make topics/<id>.html, then add one line here. Remove soon:1 when it's ready. */
const TOPICS=[
{id:'genre',t:'Le genre des noms',d:'Masculine or feminine? Endings, exceptions and gender practice'},
{id:'expressions',t:'Le français du quotidien',d:'Everyday words and phrases, sports, memories and a school email'},
{id:'helpers',t:'Avoir et être',d:'I have, I am and helping verbs'},
{id:'possessifs',t:'Les possessifs',d:'My, your, his, her, our and their'},
{id:'salutations',t:'Les salutations',d:'Greetings, wishes and goodbyes',i:'fa-hand'},
{id:'alphabets',t:'L’alphabet',d:'Letters and how they sound',i:'fa-font'},
{id:'accents',t:'Les accents',d:'The five French accents',i:'fa-circle-exclamation'},
{id:'nombres',t:'Les nombres',d:'Counting, dates and amounts',i:'fa-hashtag'},
{id:'calendrier',t:'Jours, mois, saisons',d:'Days, months, seasons and weather',i:'fa-calendar-days'},
{id:'heure',t:"L'heure",d:'Telling the time',i:'fa-clock'},
{id:'noms',t:'Les noms',d:'Nouns, gender, family and jobs',i:'fa-people-roof'},
{id:'articles',t:'Les articles',d:'le, la, un, une, du, des',i:'fa-signature'},
{id:'prepositions',t:'Les prépositions',d:'Going to and coming from • à, de, au, du',i:'fa-location-dot'},
{id:'pronoms',t:'Les pronoms sujets',d:'Who does the action? Je, tu, il, elle…',i:'fa-user-group'},
{id:'pronoms-objets',t:'Les pronoms objets',d:'le, la, lui and leur',i:'fa-arrows-left-right'},
{id:'y-en',t:'Y et en',d:'Replacing places, things and amounts',i:'fa-location-arrow'},
{id:'pronoms-doubles',t:'Deux pronoms ensemble',d:'Me le, la lui, leur en',i:'fa-layer-group'},
{id:'pronoms-disjoints',t:'Les pronoms toniques',d:'moi, toi, lui and c\'est moi',i:'fa-user'},
{id:'verbes',t:'Le verbe en français',d:'What is a verb? Why do we say je mange?',i:'fa-clock-rotate-left'},
{id:'verbes-groupes',t:'Les trois groupes de verbes',d:'-er, -ir and -re verbs',i:'fa-layer-group'},
{id:'conjugaison',t:'Jouer • to play',d:'I play, I used to play, I will play',i:'fa-person-running'},
{"id": "passe", "t": "Le passé composé", "d": "I ate • avoir and past participles"},
{"id": "mouvement", "t": "Les verbes avec être", "d": "I went out • choosing être and matching endings"},
{"id": "reflexifs", "t": "Les verbes pronominaux", "d": "I woke up • me, te and se in the past"},
{"id": "anterieur", "t": "Le plus-que-parfait", "d": "I had eaten • putting past events in order"},
{id:'quotidien',t:'Ma maison et ma journée',d:'Housing, daily routine, your week',i:'fa-house'},
{id:'presentation',t:'Se présenter',d:'Introducing yourself',i:'fa-id-card'},
{id:'tcf',t:'Le TCF',d:'TCF Canada • listening, reading, speaking and writing',i:'fa-graduation-cap'},
{id:'exercices',t:'Exercices',d:'Grammar, listening, dictation and reading',i:'fa-pen-to-square'}
];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');

const groups=[
['Everyday French','salutations alphabets accents nombres calendrier heure'],
['Nouns, articles and prepositions','noms articles prepositions'],
['Pronouns','pronoms pronoms-objets pronoms-disjoints y-en pronoms-doubles'],
['Possession and verbs','possessifs verbes verbes-groupes helpers conjugaison'],
['Introducing yourself','presentation'],
['Talking about the past','passe mouvement reflexifs anterieur quotidien'],
['Exam & practice','tcf exercices'],['Extra practice','genre expressions']];
const ordered=groups.flatMap(g=>g[1].split(' ')).map(id=>TOPICS.find(t=>t.id===id));
TOPICS.splice(0,TOPICS.length,...ordered);

if($('#topics')){
  $('#topics').innerHTML=TOPICS.map((p,n)=>{
    const best=p.id?load('best-'+p.id):null;
    const tag=p.soon?'Coming soon':(best?`Best score: ${best}%`:'Not tried yet');
    return `<div class="col-12 col-sm-6 col-lg-4"><a class="topic-card${p.soon?' soon':''}" style="--n:${n}" href="${p.soon?'#':'topics/'+p.id+'.html'}"><div class="ico"><i class="fa-solid ${p.i}"></i></div><h3>${p.t}</h3><p>${p.d}</p><span class="tag">${tag}</span></a></div>`;
  }).join('');
}

/* speak French out loud */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-say]');
  if(!b)return;if(!window.speechSynthesis){alert('Your browser cannot play speech. Try a browser with French text-to-speech.');return;}
  const u=new SpeechSynthesisUtterance(b.dataset.say.split('/')[0].replace(/\(.*?\)/g,''));
  u.lang='fr-FR';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);
});
const say=t=>`<button class="speak" data-say="${esc(t)}" aria-label="Hear it">&#9654;</button>`;

/* lesson pages */
if(typeof LESSON!=='undefined'){
  const L=LESSON;
  if($('#vocab')){
    const H=L.id==='alphabets'?['Letter','Approximate sound','']:L.cols||['French','English','Sounds like'];
    $('#vocab').innerHTML=`<table class="vocab"><tr><th>${H[0]}</th><th>${H[1]}</th><th>${H[2]}</th><th></th></tr>`+
      L.vocab.map(v=>`<tr><td class="fr">${v[0]}</td><td>${v[1]}</td><td class="pr">${v[2]||''}</td><td>${say(v[0])}</td></tr>`).join('')+`</table>`;
  }
  runQuiz(L);
  const built=TOPICS.filter(p=>!p.soon),k=built.findIndex(p=>p.id===L.id),pv=built[k-1],nx=built[k+1];
  $('main').insertAdjacentHTML('beforeend',`<div class="lesson-nav">${pv?`<a class="btn-ghost" href="${pv.id}.html"><i class="fa-solid fa-arrow-left me-2"></i>${pv.t}</a>`:'<span></span>'}${nx?`<a class="btn-main" href="${nx.id}.html">Next: ${nx.t}<i class="fa-solid fa-arrow-right ms-2"></i></a>`:`<a class="btn-main" href="../index.html">Back to all topics</a>`}</div>`);
}

function opts(c,pool){return shuffle([c,...shuffle([...new Set(pool)].filter(x=>x!==c)).slice(0,2)])}
function build(L){
 const checks=shuffle(L.steps.map(([title,story,fr,en,explain,q,a,b,why])=>({s:0,q,a,o:shuffle([a,b]),why,h:title+' • '+fr+' ('+en+')'})));
 const examples=shuffle([...new Map(L.steps.map(r=>[r[2],r])).values()]).map(r=>({s:1,q:'What does “'+r[2]+'” mean?',say:r[2],o:opts(r[3],L.steps.map(t=>t[3])),a:r[3],why:r[2]+' • '+r[3],h:r[0]}));
 const words=[...new Map(L.vocab.map(v=>[v[0],v])).values()],letters=L.id==='alphabets';
 const forward=shuffle(words.map(([fr,en])=>({s:1,q:letters?'Which sound is closest to the name of '+fr+'?':'Choose the meaning of “'+fr+'”.',say:fr,a:en,o:opts(en,words.map(v=>v[1])),why:fr+' • '+en,h:'Tap ▶ to listen.'})));
 const reverse=shuffle(words.filter(([fr,en])=>words.filter(w=>w[1]===en).length===1).map(([fr,en])=>({s:2,q:letters?'Which letter sounds like “'+en+'”?':'Choose the French for “'+en+'”.',o:opts(fr,words.filter(v=>v[1]!==en).map(v=>v[0])),a:fr,why:fr+' • '+en,h:'Look for '+fr[0]+' at the beginning.'})));
 let drills=[];
 if(L.gender)drills=shuffle(L.gender.map(([sex,end,fr,en])=>{
 const noun=fr.replace(/^(un |une |le |la |l’)/,'');
 const a=sex==='M'?'Masculine':'Feminine';
 return {q:'Is “'+noun+'” ('+en+') masculine or feminine?',s:0,a,o:shuffle(['Masculine','Feminine']),h:'Think of the article you learned with this noun.',why:fr+' • '+en+'. '+a+'. '+(end?'Remember the pair even when the ending -'+end+' fits more than one group.':'Learn this noun with its article.')}
 }));
 if(L.id==='conjugaison')drills=shuffle([...document.querySelectorAll('.forms button')].map((b,k)=>{
 const [p,a]=b.dataset.say.split(' '),t=Math.floor(k/9);
 return {q:['Au présent','À l’imparfait','Au futur simple'][t]+' • '+p+' ___ (jouer)',s:0,a,o:shuffle([0,1,2].map(i=>document.querySelectorAll('.forms button')[9*i+k%9].dataset.say.split(' ')[1])),h:t===2?'Keep jouer.':'Use jou and add the ending.',why:b.closest('tr').cells[0].textContent+' gives '+b.dataset.say+'. '+b.nextElementSibling.textContent}
 }));
 const all=[],seen=new Set();
 function put(q){if(q&&!seen.has(q.q)){seen.add(q.q);all.push(q)}}
 checks.forEach(put);
 const lists=drills.length?[drills,examples,drills,forward,drills,reverse]:[forward,examples,reverse];
 while(lists.some(x=>x.length))lists.forEach(x=>put(x.shift()));
 return all
}
function runQuiz(L,B){
  const box=$('#quiz');if(!box)return;
  const names=L.names||['Grammar and usage','Find the meaning','Find the French','Retry'];
  let Q,i,ok,miss,first=true,total;
  const generate=B||(()=>build(L));
  let bank=generate();
  const tables=L.id==='conjugaison'?Array.from(document.querySelectorAll('#more details')).filter(d=>d.querySelectorAll('table.reference').length===3):[];
  function picker(){
    const select=document.createElement('select');
    select.setAttribute('aria-label','Choose a verb');
    select.innerHTML='<option value="">Choose a verb</option>'+tables.map((d,i)=>'<option value="'+i+'">'+d.querySelector('summary').textContent+'</option>').join('');
    return select
  }
  if(tables.length){
    const pick=picker();document.querySelector('#more h2').after(pick);
    pick.onchange=()=>tables.forEach((d,i)=>{d.hidden=pick.value!==''&&pick.value!=i;d.open=pick.value==i&&pick.value!==''});
  }
  const menu=()=>{const sizes=[10,20,30].filter(n=>n<bank.length);
   box.innerHTML='<h2>How many questions?</h2><p>'+bank.length+' available in this '+(B?'set':'lesson')+'. '+(B?'':'Review Words as well as Learn before a long round.')+'</p><div class="sizes">'+sizes.map(n=>'<button class="btn-ghost" data-count="'+n+'">'+n+'</button>').join('')+'<button class="btn-main" data-count="'+bank.length+'">All '+bank.length+'</button></div>';
   if(tables.length){
     box.insertAdjacentHTML('beforeend','<h3>Practise one verb</h3><p>Try all nine people in each of the three tenses. Choose the sentence that matches the English.</p>');
     const pick=picker();box.appendChild(pick);
     const go=document.createElement('button');go.className='btn-main';go.textContent='Start 27 questions';go.hidden=true;box.appendChild(go);
     pick.onchange=()=>go.hidden=pick.value==='';
     go.onclick=()=>{
       const d=tables[pick.value],ts=Array.from(d.querySelectorAll('table.reference')),items=[];
       ts.forEach((t,j)=>Array.from(t.rows).forEach((r,k)=>{
         const a=r.querySelector('button').textContent,who=['Je','Tu','Il','Elle','On','Nous','Vous','Ils','Elles'][k];
         items.push({s:0,q:who+' • '+r.cells[1].textContent.split(' / ')[0],a,o:shuffle(ts.map(u=>u.rows[k].querySelector('button').textContent)),h:['Now or usually','Back then','Later'][j],why:t.previousElementSibling.previousElementSibling.textContent+'. '+(r.querySelector('small')?r.querySelector('small').textContent+' → '+a:d.querySelector('p').textContent)})
       }));
       first=true;total=0;start(shuffle(items));box.scrollIntoView({block:'start'})
     }
   }
   box.querySelectorAll('[data-count]').forEach(b=>b.onclick=()=>{first=true;total=0;start(bank.slice(0,+b.dataset.count));box.scrollIntoView({block:'start'})})
  };
  const start=q=>{Q=q;i=0;ok=0;miss=[];total=total||Q.length;show()};
  function show(){
    if(i>=Q.length)return done();
    const q=Q[i];
    if(i>0)box.scrollIntoView({block:'start'});
    box.innerHTML=`<div class="bar mb-3"><span style="width:${i/Q.length*100}%"></span></div>
    <div class="d-flex justify-content-between"><span class="stage">${first?names[q.s]:names[3]}</span><span class="small">${i+1} / ${Q.length}</span></div>
    <div class="qtext">${esc(q.q)} ${q.say?say(q.say):''}</div>
    ${q.type?`<input class="typebox" id="ans" autocomplete="off" autocapitalize="off" aria-label="Your answer" placeholder="Type here • accents optional"><div class="mt-3"><button class="btn-main" id="chk">Check</button></div>`
      :q.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}
    <details class="mt-2"><summary class="small">Need a hint?</summary><p class="small mb-0">${esc(q.h)}</p></details><div id="fb"></div><button class="resetRound">Choose a different length</button>`;
    box.querySelector('.resetRound').onclick=()=>{bank=generate();menu()};
    requestAnimationFrame(()=>{const el=box.querySelector('.bar span');if(el)el.style.width=(i/Q.length*100)+'%'});
    if(q.type){const a=$('#ans');if(i>0)a.focus();const go=()=>judge(norm(a.value)&&accept(q.a).includes(norm(a.value)),q.a);$('#chk').onclick=go;a.addEventListener('keydown',e=>{if(e.key==='Enter')go()})}
    else box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      box.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(q.o[x.dataset.k]===q.a)x.classList.add('good')});
      const right=q.o[b.dataset.k]===q.a;if(!right)b.classList.add('bad');judge(right,q.a)});
  }
  const accept=a=>[norm(a),norm(a.replace(/\(.*?\)/g,'')),...a.split('/').map(norm)];
  function judge(right,a){
    const q=Q[i];if(right)ok++;else miss.push(q);
    if(q.type){$('#ans').disabled=true;$('#chk').remove()}
    $('#fb').innerHTML=`<div class="fb ${right?'good':'bad'}">${right?'Correct!':'Not quite. The answer is <b>'+esc(a)+'</b>'}${q.type&&right?' • '+esc(a):''}${q.why?'<br>'+esc(q.why):''}</div><div class="mt-3"><button class="btn-main" id="nx">${i+1<Q.length?'Next':'See my score'}</button></div>`;
    $('#nx').focus();$('#nx').onclick=()=>{i++;show()};
  }
  function done(){
    if(first){const p=Math.round(ok/Q.length*100);const b=+load('best-'+L.id)||0;if(p>b||load('best-'+L.id)===null)save('best-'+L.id,p);
      var msg=p>=80?'Très bien! You know this one.':p>=50?'Good start. Review the lesson, then retry.':'No stress. Review the lesson and try again.';
      box.innerHTML=`<div class="text-center"><div class="score">${p}%</div><p>${ok} out of ${Q.length}. ${msg}</p>`}
    else box.innerHTML=`<div class="text-center"><div class="score">${ok}/${Q.length}</div><p>${ok===Q.length?'All the missed ones are sorted now.':'Some are still tricky. Try the rest again.'}</p>`;
    box.innerHTML+=`${miss.length?'<button class="btn-main me-2" id="rt">Retry the ones I missed</button>':''}<button class="btn-ghost" id="rs">Choose another round</button></div>`;
    if(miss.length)$('#rt').onclick=()=>{first=false;start(shuffle(miss))};
    $('#rs').onclick=()=>{first=true;total=0;bank=generate();menu()};
  }
  menu();
}

/* practice page: sets of fill-in sentences, 5 questions per level picked at random each time */
if(typeof PRACTICE!=='undefined'){
  const tabs=$('#sets');
  tabs.innerHTML=PRACTICE.map((p,i)=>`<button class="btn-ghost me-2 mb-2" data-i="${i}">${p.t}</button>`).join('');
  function feedback(p,x){
 const [q,a,level,detail,choices,audio]=x;
 if(audio)return audio+' • '+a;
 const rule={au:'À + le becomes au.',aux:'À + les becomes aux.',du:'De + le becomes du.',des:'De + les becomes des.',"à la":'La stays separate after à.',"de la":'La stays separate after de.',"à l’":'Before a vowel sound use à l’.',"de l’":'Before a vowel sound use de l’.',le:'One masculine noun takes le.',la:'One feminine noun takes la.',les:'Plural nouns take les.',"l’":'Use l’ before a vowel or silent h in the singular.',y:'Y can stand for a place or à plus a thing.',en:'En can replace a quantity or a phrase beginning with de.',lui:'Here lui replaces one person after à.',leur:'Here leur replaces several people after à.'};
 const result=q.includes('___')?q.split('→').pop().replace('___',a).replace(/['’] /g,'’').trim()+' • ':'';
 const why=['definis','contra','contrade','mixte','yen'].includes(p.id)?rule[a.toLowerCase().replace(/'/g,'’')]:null;
 return result+(why||(['conj','poss','groupes','avecsans'].includes(p.id)?p.hint:''))+' '+(detail||'')
 }
 const pickSet=p=>[0,1,2].flatMap(s=>shuffle(p.items.filter(x=>x[2]===s)).map(x=>({s,q:x[0],a:x[1],say:x[5],type:p.type?1:0,o:p.type?null:shuffle(x[4]||(p.auto?[x[1],...shuffle([...new Set(p.items.map(i=>i[1]).filter(a=>a!==x[1]))]).slice(0,2)]:p.opts)),why:feedback(p,x),h:p.hint+(x[3]?' '+(p.pre===undefined?'Meaning: ':p.pre)+x[3]:'')})));
  const go=i=>{const p=PRACTICE[i];$('#pintro').innerHTML=p.intro+'<p><a href="'+p.lesson+'.html">Review this lesson</a></p>';
    tabs.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('btn-main',k===i);b.classList.toggle('btn-ghost',k!==i)});
    runQuiz({id:'prac-'+p.id,names:['Warm up','Getting harder','Challenge','Retry']},()=>pickSet(p))};
  tabs.onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
  tabs.hidden=true;
  $('#pick').innerHTML=PRACTICE.map((p,i)=>'<option value="'+i+'">'+p.t+'</option>').join('');
  $('#pick').onchange=e=>go(+e.target.value);
  go(0);
}
if($('#topics')){
 const home=$('#topics'),cards=[...home.children];
 home.innerHTML='<div class="actions"><a class="btn-main" href="topics/salutations.html">Start here</a><a class="btn-ghost" href="topics/exercices.html">Practise</a></div><input class="typebox" id="search" type="search" placeholder="Find a topic in English or French" aria-label="Find a topic"><p hidden id="empty">No matches. Try “verbs” or “past”.</p>';
 home.insertAdjacentHTML('afterbegin','<div class="shortcuts"><a href="topics/genre.html">Noun gender</a><a href="topics/expressions.html">Everyday French</a></div>');
 const last=TOPICS.find(p=>p.id===load('lastLesson'));
 if(last)home.insertAdjacentHTML('afterbegin','<a class="resume" href="topics/'+last.id+'.html">Continue • '+last.t+' ›</a>');
 groups.forEach(([title,ids])=>{
 const section=document.createElement('section');section.innerHTML='<h2>'+title+'</h2>';
 ids.split(' ').forEach(id=>{
 const i=TOPICS.findIndex(p=>p.id===id),card=cards[i];
 card.querySelector('.ico').textContent=String(i+1).padStart(2,'0');
 if(id==='exercices')card.querySelector('.tag').remove();
 card.dataset.find=norm(title+card.textContent+id);
 section.append(card);
 });home.append(section)});
 $('#search').oninput=e=>{
 cards.forEach(c=>c.hidden=!c.dataset.find.includes(norm(e.target.value)));
 home.querySelectorAll('section').forEach(g=>g.hidden=!g.querySelector('[data-find]:not([hidden])'));
 $('#empty').hidden=cards.some(c=>!c.hidden)
 };
}
if($('#learn')){
 save('lastLesson',LESSON.id);
 const panels=['learn','more','vocab','quiz'];
 const bar=$('#switch');
 bar.innerHTML=['Learn','Details','Words','Quiz'].map((x,i)=>'<button aria-controls="'+panels[i]+'">'+x+'</button>').join('');
 function showPanel(id){
 panels.forEach((p,i)=>{document.getElementById(p).hidden=p!==id;bar.children[i].setAttribute('aria-pressed',p===id)});
 }
 panels.forEach((p,i)=>bar.children[i].onclick=()=>{showPanel(p);bar.scrollIntoView({block:'start'})});
 showPanel('learn');
 const stage=$('#steps'),parts=LESSON.steps,key='step3-'+LESSON.id;
 const play=(f,e)=>`<button class="listen" data-say="${esc(f)}"><b lang="fr">${esc(f)}</b><span>${esc(e)}</span></button>`;
 const content=([title,story,fr,en,explain])=>`<p>${story}</p>${play(fr,en)}<div>${explain}</div>`;
 $('#review').innerHTML=parts.map((r,i)=>`<details class="acc"><summary>${i+1}. ${r[0]}</summary><div class="ex">${content(r)}</div></details>`).join('');
 function render(i){
  const row=parts[i], [title,story,fr,en,explain,q,a,b,why]=row;
  save(key,i);
  stage.innerHTML=`<article class="guide"><select aria-label="Choose a step" id="stepPick">${parts.map((r,k)=>`<option value="${k}" ${k===i?'selected':''}>Step ${k+1} of ${parts.length}</option>`).join('')}</select>
  <div class="bar"><span style="width:${(i+1)/parts.length*100}%"></span></div>
  <h2>${title}</h2>${content(row)}</article>
  <section class="check"><strong>Try it</strong><h3>${esc(q)}</h3>${shuffle([a,b]).map(x=>'<button class="opt">'+esc(x)+'</button>').join('')}<div aria-live="polite" id="explain"></div></section>
  <div class="actions">${i?'<button class="btn-ghost" id="prev">Back</button>':''}<button class="btn-main" id="forward">${i===parts.length-1?'Take the quiz':'Next step ›'}</button></div>`;
  const move=k=>{render(k);bar.scrollIntoView()};
  $('#stepPick').onchange=e=>move(Number(e.target.value));
  if(i)$('#prev').onclick=()=>move(i-1);
  stage.querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{
   stage.querySelectorAll('.opt').forEach(x=>{x.classList.toggle('good',x.textContent===a);x.disabled=true});
   const right=btn.textContent===a;
   if(!right)btn.classList.add('bad');
   const message=$('#explain');message.textContent=(right?'Correct! ':'Answer: '+a+' • ')+why;
   message.scrollIntoView({block:'nearest'});
  });
  $('#forward').onclick=()=>i===parts.length-1?bar.children[3].click():move(i+1)
 }
 if($('#tenseTabs')){
 const tabs=[...document.querySelectorAll('#tenseTabs button')];
 tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach((x,k)=>{x.setAttribute('aria-pressed',i===k);$('#tense'+k).hidden=k!==i})});
 $('#toSteps').onclick=()=>stage.scrollIntoView();
}
 const initial=Number(load(key));render(parts[initial]?initial:0);
 const words=$('#vocab');
 words.insertAdjacentHTML('afterbegin','<input type="search" id="findWord" class="typebox" placeholder="Find a word or meaning" aria-label="Find a word"><p class="small">'+(LESSON.id==='alphabets'?'The second column gives approximate letter names.':'Tap &#9654; to hear the French. Any spelling guides are approximate.')+'</p><p hidden id="none">No matching words in this lesson.</p>');
 $('#findWord').oninput=e=>{const rows=[...words.querySelectorAll('tr')].slice(1);rows.forEach(r=>r.hidden=!norm(r.textContent).includes(norm(e.target.value)));$('#none').hidden=rows.some(r=>!r.hidden)};
}

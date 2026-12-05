/* To add a topic: make topics/<id>.html, then add one line here. Remove soon:1 when it's ready. */
const TOPICS=[
{id:'salutations',t:'Les salutations',d:'Greetings, wishes and goodbyes',i:'fa-hand'},
{id:'alphabets',t:'Les alphabets',d:'Letters and how they sound',i:'fa-font'},
{id:'accents',t:'Les accents',d:'The five French accents',i:'fa-circle-exclamation'},
{id:'nombres',t:'Les nombres',d:'Numbers from 0 to 100',i:'fa-hashtag'},
{id:'calendrier',t:'Jours, mois, saisons',d:'Days, months, seasons and weather',i:'fa-calendar-days'},
{id:'heure',t:"L'heure",d:'Telling the time',i:'fa-clock'},
{id:'noms',t:'Les noms',d:'Nouns, gender, family and jobs',i:'fa-people-roof'},
{id:'articles',t:'Les articles',d:'le, la, un, une, du, des',i:'fa-signature'},
{id:'prepositions',t:'Les prépositions',d:'à, de, au, du and countries',i:'fa-location-dot'},
{id:'pronoms',t:'Les pronoms',d:'je, tu, il, elle and common verbs',i:'fa-user-group'},
{id:'pronoms-objets',t:'Les pronoms objets',d:'le, la, lui and leur',i:'fa-arrows-left-right'},
{id:'y-en',t:'Y et en',d:'Replacing places, things and amounts',i:'fa-location-arrow'},
{id:'pronoms-doubles',t:'Deux pronoms ensemble',d:'Me le, la lui, leur en',i:'fa-layer-group'},
{id:'pronoms-disjoints',t:'Les pronoms toniques',d:'moi, toi, lui and c\'est moi',i:'fa-user'},
{id:'verbes',t:'Le verbe en français',d:'Moods, tenses and verb groups',i:'fa-clock-rotate-left'},
{id:'verbes-groupes',t:'Les trois groupes de verbes',d:'-er, -ir and -re verbs',i:'fa-layer-group'},
{id:'conjugaison',t:'Conjuguer : jouer',d:'Present, imperfect and future',i:'fa-person-running'},
{id:'quotidien',t:'Ma maison et ma journée',d:'Housing, daily routine, your week',i:'fa-house'},
{id:'presentation',t:'Se présenter',d:'Introducing yourself',i:'fa-id-card'},
{id:'tcf',t:'Le TCF',d:'How the exam works',i:'fa-graduation-cap'},
{id:'exercices',t:'Exercices',d:'Fill-in practice, like your homework',i:'fa-pen-to-square'}
];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');

/* home page cards */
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
  if(!b||!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(b.dataset.say.split('/')[0].replace(/\(.*?\)/g,''));
  u.lang='fr-FR';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);
});
const say=t=>`<button class="speak" data-say="${esc(t)}" aria-label="Hear it"><i class="fa-solid fa-volume-high"></i></button>`;

/* lesson pages */
if(typeof LESSON!=='undefined'){
  const L=LESSON;
  if($('#vocab')){
    const H=L.cols||['French','English','Sounds like'];
    $('#vocab').innerHTML=`<table class="vocab"><tr><th>${H[0]}</th><th>${H[1]}</th><th>${H[2]}</th><th></th></tr>`+
      L.vocab.map(v=>`<tr><td class="fr">${v[0]}</td><td>${v[1]}</td><td class="pr">${v[2]||''}</td><td>${say(v[0])}</td></tr>`).join('')+`</table>`;
  }
  runQuiz(L);
  const built=TOPICS.filter(p=>!p.soon),k=built.findIndex(p=>p.id===L.id),pv=built[k-1],nx=built[k+1];
  $('main').insertAdjacentHTML('beforeend',`<div class="lesson-nav">${pv?`<a class="btn-ghost" href="${pv.id}.html"><i class="fa-solid fa-arrow-left me-2"></i>${pv.t}</a>`:'<span></span>'}${nx?`<a class="btn-main" href="${nx.id}.html">Next: ${nx.t}<i class="fa-solid fa-arrow-right ms-2"></i></a>`:`<a class="btn-main" href="../index.html">Back to all topics</a>`}</div>`);
}

function opts(c,pool){return shuffle([c,...shuffle([...new Set(pool)].filter(x=>x!==c)).slice(0,2)])}
function build(L){
  const V=L.vocab,n=Math.min(10,V.length),pick=()=>shuffle(V).slice(0,n);
  const fr=V.map(v=>v[0]),en=V.map(v=>v[1]);
  const s1=pick().map(v=>({s:0,q:L.q1?L.q1(v):`What does "${v[0]}" mean?`,say:v[0],o:opts(v[1],en),a:v[1],h:v[2]?'It sounds like: '+v[2]:'Say it out loud first.'}));
  const s2=shuffle([...pick().map(v=>({s:1,q:L.q2?L.q2(v):`How do you say "${v[1]}" in French?`,o:opts(v[0],fr),a:v[0],h:`It starts with "${v[0][0]}".`})),
    ...(L.extra||[]).map(e=>({s:1,q:e[0],o:shuffle(e[1]),a:e[1][e[2]],h:e[3]||'Think about the rule in the notes.'}))]);
  const s3=pick().map(v=>({s:2,q:L.q3?L.q3(v):`Type "${v[1]}" in French`,type:1,a:v[0],h:`${v[0].length>1?v[0].length+' characters, s':'S'}tarts with "${v[0][0]}". Accents are optional here.`}));
  return [...s1,...s2,...s3];
}
function runQuiz(L,B){
  const box=$('#quiz');if(!box)return;
  const names=L.names||['Warm up','Getting harder','Type it','Retry'];
  let Q,i,ok,miss,first=true,total;
  const start=q=>{Q=q;i=0;ok=0;miss=[];total=total||Q.length;show()};
  function show(){
    if(i>=Q.length)return done();
    const q=Q[i];
    box.innerHTML=`<div class="bar mb-3"><span style="width:${i/Q.length*100}%"></span></div>
    <div class="d-flex justify-content-between"><span class="stage">${first?names[q.s]:names[3]}</span><span class="small">${i+1} / ${Q.length}</span></div>
    <div class="qtext">${esc(q.q)} ${q.say?say(q.say):''}</div>
    ${q.type?`<input class="typebox" id="ans" autocomplete="off" autocapitalize="off" placeholder="Your answer"><div class="mt-3"><button class="btn-main" id="chk">Check</button></div>`
      :q.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}
    <details class="mt-2"><summary class="small">Need a hint?</summary><p class="small mb-0">${esc(q.h)}</p></details><div id="fb"></div>`;
    requestAnimationFrame(()=>box.querySelector('.bar span').style.width=((i+.001)/Q.length*100)+'%');
    if(q.type){const a=$('#ans');a.focus();const go=()=>judge(norm(a.value)&&accept(q.a).includes(norm(a.value)),q.a);$('#chk').onclick=go;a.addEventListener('keydown',e=>{if(e.key==='Enter')go()})}
    else box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      box.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(q.o[x.dataset.k]===q.a)x.classList.add('good')});
      const right=q.o[b.dataset.k]===q.a;if(!right)b.classList.add('bad');judge(right,q.a)});
  }
  const accept=a=>[norm(a),norm(a.replace(/\(.*?\)/g,'')),...a.split('/').map(norm)];
  function judge(right,a){
    const q=Q[i];if(right)ok++;else miss.push(q);
    if(q.type){$('#ans').disabled=true;$('#chk').remove()}
    $('#fb').innerHTML=`<div class="fb ${right?'good':'bad'}">${right?'Correct!':'Not quite. The answer is: <b>'+esc(a)+'</b>'}</div><div class="mt-3"><button class="btn-main" id="nx">${i+1<Q.length?'Next':'See my score'}</button></div>`;
    $('#nx').focus();$('#nx').onclick=()=>{i++;show()};
  }
  function done(){
    if(first){const p=Math.round(ok/Q.length*100);const b=+load('best-'+L.id)||0;if(p>b)save('best-'+L.id,p);
      var msg=p>=80?'Très bien! You know this one.':p>=50?'Good start. Read the notes again, then retry.':'No stress. Go through the notes once more and try again.';
      box.innerHTML=`<div class="text-center"><div class="score">${p}%</div><p>${ok} out of ${Q.length}. ${msg}</p>`}
    else box.innerHTML=`<div class="text-center"><div class="score">${ok}/${Q.length}</div><p>${ok===Q.length?'All the missed ones are sorted now.':'Some are still tricky. Try the rest again.'}</p>`;
    box.innerHTML+=`${miss.length?'<button class="btn-main me-2" id="rt">Retry the ones I missed</button>':''}<button class="btn-ghost" id="rs">Start over</button></div>`;
    if(miss.length)$('#rt').onclick=()=>{first=false;start(shuffle(miss))};
    $('#rs').onclick=()=>{first=true;total=0;start((B||(()=>build(L)))())};
  }
  start((B||(()=>build(L)))());
}

/* practice page: sets of fill-in sentences, 5 questions per level picked at random each time */
if(typeof PRACTICE!=='undefined'){
  const tabs=$('#sets');
  tabs.innerHTML=PRACTICE.map((p,i)=>`<button class="btn-ghost me-2 mb-2" data-i="${i}">${p.t}</button>`).join('');
  const pickSet=p=>[0,1,2].flatMap(s=>shuffle(p.items.filter(x=>x[2]===s)).slice(0,5).map(x=>({s,q:x[0],a:x[1],say:x[5],type:p.type?1:0,o:p.type?null:shuffle(x[4]||(p.auto?[x[1],...shuffle(p.items.map(i=>i[1]).filter(a=>a!==x[1])).slice(0,2)]:p.opts)),h:p.hint+(x[3]?' '+(p.pre===undefined?'Meaning: ':p.pre)+x[3]:'')})));
  const go=i=>{const p=PRACTICE[i];$('#pintro').innerHTML=p.intro;
    tabs.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('btn-main',k===i);b.classList.toggle('btn-ghost',k!==i)});
    runQuiz({id:'prac-'+p.id,names:['Warm up','Getting harder','Challenge','Retry']},()=>pickSet(p))};
  tabs.onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
  go(0);
}

{
const $=s=>document.querySelector(s),KEY='kidsworld-app',esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const day=(d=new Date)=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const kid=(id,name,age,av,limit,used,week,cats,fav,stars,quiz)=>({id,name,age,av,limit,used,week,cats,fav,stars,quiz,bonus:0,bed:'',off:[],block:[],seen:[]});
const fresh=()=>({v:1,day:day(),cur:'',pin:'',sound:true,kids:[]});
let S;try{S=JSON.parse(localStorage[KEY])}catch{}if(!S?.kids?.length)S=fresh();
let view='start',cat='',q='',open=false,sel=S.cur,draft={},msg='',P=null,pinCb=null;
const save=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch{}};
const roll=()=>{const t=day();if(S.day===t)return;const n=Math.max(1,Math.round((new Date(t+'T12:00')-new Date(S.day+'T12:00'))/864e5));for(const k of S.kids){k.week=[...k.week,Math.round(k.used/60),...Array(Math.min(n-1,6)).fill(0)].slice(-6);k.used=k.bonus=0}S.day=t;save()};
const me=()=>S.kids.find(k=>k.id===S.cur)||S.kids[0],child=()=>S.kids.find(k=>k.id===sel)||me(),V=id=>VIDEOS.find(v=>v.id===id);
const rest=k=>Math.max(0,k.limit*60+k.bonus-k.used);
const lock=k=>{if(k.bed&&!(Date.now()<k.late)){const n=new Date,h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');if(h>=k.bed||h<'06:00')return'bed'}return rest(k)<=0?'time':''};
const fits=(k,v)=>k.age>=v.a[0]&&k.age<=v.a[1],may=(k,v)=>fits(k,v)&&!k.off.includes(v.c)&&!k.block.includes(v.id),list=k=>VIDEOS.filter(v=>may(k,v));
// Empfehlung: Lieblingskategorien zuerst, bereits Gesehenes nach hinten
const score=(k,v)=>(k.cats[v.c]||0)+k.fav.filter(f=>V(f)?.c===v.c).length*12-(k.seen.includes(v.id)?60:0)-(k.fav.includes(v.id)?25:0);
const recs=k=>list(k).sort((a,b)=>score(k,b)-score(k,a));
const mins=k=>Math.ceil(rest(k)/60);
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 14.500 2.500 11 2.500 8a5 5 0 0 1 9.500-2a5 5 0 0 1 9.500 2c0 3-1.500 6.500-9.500 12.500z"/></svg>';
const tile=v=>`<article class="v"><button class="open" data-a="play" data-v="${v.id}"><span class="art">${pic(v.id)}</span><b>${v.t}</b><small>${CATS[v.c][0]}: ${v.d}</small></button><button class="fav" id="f-${v.id}" data-a="fav" data-v="${v.id}" aria-pressed="${me().fav.includes(v.id)}" aria-label="${v.t} als Favorit">${heart}</button></article>`;
const grid=l=>`<div class="grid">${l.map(tile).join('')}</div>`;
const empty=(s,h,p,b='')=>`<div class="empty"><div class="art">${pic(s)}</div><div><h1>${h}</h1><p>${p}</p>${b}</div></div>`;
const locked=k=>empty('nacht',lock(k)==='bed'?'Schlafenszeit!':'Für heute ist Schluss',lock(k)==='bed'?'Morgen früh geht es weiter. Gute Nacht!':'Du hast deine Zeit gut genutzt. Magst du jetzt malen, bauen oder rausgehen?',`<button class="go" data-a="more">Eltern: 15 Minuten mehr</button>`);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const hint=()=>installed()?'':'<p><b>Auf den Home-Bildschirm:</b> Am iPhone oder iPad in Safari auf Teilen tippen, dann „Zum Home-Bildschirm“. Auf Android im Browser-Menü „App installieren“ oder „Zum Startbildschirm“ wählen. Am besten zuerst installieren und danach einrichten, denn die installierte App speichert am iPhone getrennt von Safari.</p>';
const setup=()=>`<div class="wrap">${empty('frosch','Willkommen bei KIDSWORLD',`Diesen Schritt machen die Eltern. Danach kann es losgehen.</p>${hint()}<form id="setup" class="setup"><label>Name oder Spitzname des Kindes<input id="nname" required maxlength="16" autocomplete="off" value="${esc(draft.nname||'')}"></label><label>Alter<select id="nage">${ages(+draft.nage||5)}</select></label><label>Eigene Eltern-PIN (4 Ziffern)<input id="npin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label><button class="go">Los geht’s</button></form><p class="note">Alles bleibt auf diesem Gerät. <a href="datenschutz.html">Datenschutz und Impressum</a>`)}</div>`;
const views={
start(){const k=me(),l=recs(k),top=l[0],w=cat?l.filter(v=>v.c===cat):l.slice(1);if(lock(k))return `<div class="wrap">${locked(k)}</div>`;
 if(!top)return `<div class="wrap">${empty('boot','Noch keine Videos','Für dieses Profil sind gerade alle Videos ausgeschaltet. Eltern können das ändern.','<a class="go" href="#eltern">Zum Elternbereich</a>')}</div>`;
 const best=Object.entries(k.cats).sort((a,b)=>b[1]-a[1])[0];
 return `<section class="hero"><div><h1>${top.t}</h1><p>${top.d}</p><button class="go" data-a="play" data-v="${top.id}">Anschauen</button></div><div class="art">${pic(top.id)}</div></section><div class="wrap ${k.age<6?'little':''}"><div class="cats">${Object.entries(CATS).filter(([c])=>l.some(v=>v.c===c)).map(([c,[n,s,b]])=>`<button id="c-${c}" data-a="cat" data-c="${c}" aria-pressed="${cat===c}"><i>${pic(s,b)}</i>${n}</button>`).join('')}</div><h2>${cat?CATS[cat][0]:`Für dich, ${esc(k.name)}`}</h2>${!cat&&best?.[1]?`<p>Du schaust gern ${CATS[best[0]][0]}. Das steht deshalb weiter vorn.</p>`:''}${grid(w)}</div>`},
favoriten(){const k=me(),l=k.fav.map(V).filter(v=>v&&may(k,v));return `<div class="wrap">${l.length?`<h1>Deine Favoriten</h1>${grid(l)}`:empty('frosch','Noch keine Favoriten','Tippe bei einem Video auf das Herz. Dann findest du es hier wieder.','<a class="go" href="#start">Videos ansehen</a>')}</div>`},
suche(){return `<div class="wrap"><h1>Was möchtest du sehen?</h1><input id="q" type="search" aria-label="Videos suchen" placeholder="Zum Beispiel Drache oder Mond" value="${esc(q)}"><div id="hits">${hits()}</div></div>`},
profile(){return `<div class="wrap"><h1>Wer schaut zu?</h1><p>Zum Wechseln braucht ihr die Eltern-PIN. So landet niemand bei Videos für Ältere.</p><div class="who">${S.kids.map(k=>`<button data-a="switch" data-k="${k.id}" ${k.id===S.cur?'aria-current="true"':''}><i>${face(k.av)}</i>${esc(k.name)}<small>${k.age} Jahre, ${k.stars} Sterne</small></button>`).join('')}</div></div>`},
eltern(){if(!open)return `<div class="wrap">${empty('turm','Nur für Eltern','Hier steuert ihr Bildschirmzeit, Inhalte und Profile.','<button class="go" data-a="unlock">PIN eingeben</button>')}</div>`;
 const k=child(),t=Math.round(k.used/60),wk=[...k.week,t],mx=Math.max(k.limit,...wk,1),sum=wk.reduce((a,b)=>a+b,0),cm=Math.max(1,...Object.values(k.cats)),now=new Date;
 return `<div class="par"><div class="wrap"><h1>Elternbereich</h1><div class="tabs">${S.kids.map(c=>`<button id="t-${c.id}" data-a="sel" data-k="${c.id}" aria-pressed="${c.id===k.id}"><i>${face(c.av)}</i>${esc(c.name)}</button>`).join('')}<button class="soft" style="padding:5px 18px" data-a="shut">Sperren</button></div>${msg?`<p role="status"><b>${esc(msg)}</b></p>`:''}
 <div class="two"><section><h2>Letzte 7 Tage</h2><div class="week">${wk.map((m,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i);return `<div class="${i===6?'now':''}">${m}<i style="height:${m/mx*76}%"></i>${i===6?'Heute':d.toLocaleDateString('de-DE',{weekday:'short'})}</div>`}).join('')}</div><p class="note">Minuten pro Tag, zusammen ${sum}.</p></section>
 <section><h2>Bildschirmzeit</h2><label for="limit"><span class="big" id="lo">${k.limit} Min.</span>pro Tag</label><input id="limit" type="range" min="10" max="120" step="5" value="${k.limit}"><p>Heute übrig: <b id="lr">${mins(k)} Min.</b></p><button class="soft" data-a="plus" id="plus">Heute 15 Min. mehr</button><div class="sw" style="margin-top:14px"><input type="checkbox" id="bedon" ${k.bed?'checked':''}><label for="bedon">Abends sperren</label>${k.bed?`<small><input type="time" id="bed" aria-label="Sperren ab" min="12:00" value="${k.bed}"> bis 6 Uhr</small>`:''}</div></section>
 <section><h2>Womit die Zeit vergeht</h2>${Object.entries(CATS).map(([c,[n]])=>`<div class="bar"><span>${n}</span><span><i style="width:${(k.cats[c]||0)/cm*100}%"></i></span><span>${Math.round(k.cats[c]||0)} Min.</span></div>`).join('')}</section>
 <section><h2>Quizfragen</h2><span class="big">${k.quiz[0]} von ${k.quiz[1]}</span><p>beim ersten Versuch richtig</p><span class="big">${k.stars}</span><p>Sterne gesammelt</p><h3>Zuletzt gesehen</h3><p>${k.seen.slice(-4).reverse().map(i=>V(i)?.t).filter(Boolean).join(', ')||'Noch nichts.'}</p></section>
 <section><h2>Erlaubte Kategorien</h2>${Object.entries(CATS).map(([c,[n]])=>`<div class="sw"><input type="checkbox" id="k-${c}" data-cat="${c}" ${k.off.includes(c)?'':'checked'}><label for="k-${c}">${n}</label><small>${VIDEOS.filter(v=>v.c===c&&fits(k,v)).length} passend</small></div>`).join('')}</section>
 <section><h2>Einzelne Videos</h2>${VIDEOS.filter(v=>fits(k,v)).map(v=>`<div class="sw"><input type="checkbox" id="b-${v.id}" data-vid="${v.id}" ${k.block.includes(v.id)?'':'checked'} ${k.off.includes(v.c)?'disabled':''}><label for="b-${v.id}">${v.t}</label><small>${v.a[0]} bis ${v.a[1]} J.</small></div>`).join('')}</section></div>
 <div class="two"><section><h2>Profil von ${esc(k.name)}</h2><div class="fields"><label>Name<input id="ename" maxlength="16" value="${esc(k.name)}"></label><label>Alter<select id="eage">${ages(k.age)}</select></label></div><p class="note" style="margin-top:12px">Das Alter bestimmt, welche Videos erscheinen.</p>${S.kids.length>1?`<button class="soft" data-a="del">${msg.startsWith('Profil wirklich')?'Ja, Profil löschen':'Profil löschen'}</button>`:''}</section>
 <section><h2>Neues Kind</h2><form id="add" class="fields"><label>Name<input id="nname" required maxlength="16" autocomplete="off" value="${esc(draft.nname||'')}"></label><label>Alter<select id="nage">${ages(+draft.nage||5)}</select></label><button class="go">Anlegen</button></form></section>
 <section><h2>PIN ändern</h2><form id="newpin" class="fields"><label>Neue PIN (4 Ziffern)<input id="npin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label><button class="soft">Speichern</button></form></section>
 <section><h2>App und Daten</h2>${hint()}<p class="note">Alle Angaben liegen nur auf diesem Gerät. Die PIN ist eine einfache Kindersicherung, kein Schutz gegen technisch Versierte. <a href="datenschutz.html">Datenschutz und Impressum</a></p><button class="soft" data-a="reset">${msg.startsWith('Wirklich alles')?'Ja, alles löschen':'Alle Daten löschen'}</button></section></div></div></div>`}
};
const ages=a=>Array.from({length:11},(_,i)=>`<option ${i+2===a?'selected':''}>${i+2}</option>`).join('');
function hits(){const s=q.trim().toLowerCase(),l=list(me()).filter(v=>!s||[v.t,v.d,CATS[v.c][0],...v.l].join(' ').toLowerCase().includes(s));return l.length?grid(l):'<p>Dazu gibt es für dich noch kein Video. Probier ein anderes Wort.</p>'}
function head(){const k=me();if(!k)return;$('#left').textContent=lock(k)?'Pause':`Noch ${mins(k)} Min.`;$('#me').innerHTML=face(k.av);$('#me').setAttribute('aria-label',`Profil ${k.name}, wechseln`);document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
function draw(){roll();const f=document.activeElement?.id;document.body.classList.toggle('new',!S.kids.length);$('#app').innerHTML=S.kids.length?views[view]():setup();head();if(f&&$('#app').contains(document.getElementById(f)))document.getElementById(f).focus({preventScroll:true})}
function route(){const h=location.hash.slice(1),n=views[h]?h:'start';if(n!=='eltern'){open=false;msg=''}if(n!==view)scrollTo(0,0);view=n;draw()}
function ask(why,cb){pinCb=cb;$('#pinw').textContent=why;$('#pini').value='';$('#pine').textContent='';$('#pin').showModal();$('#pini').focus()}

// Player
let ac,raf=0;
const tone=(m,d)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d*.95);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const hush=()=>{try{speechSynthesis.cancel()}catch{}};
// Nur Stimmen auf dem Gerät: funktioniert offline und schickt keinen Text ins Netz
const say=t=>{if(!S.sound)return;try{hush();const vo=speechSynthesis.getVoices().find(v=>v.localService&&/^de/i.test(v.lang));if(!vo)return;const u=new SpeechSynthesisUtterance(t);u.voice=vo;u.lang=vo.lang;u.rate=.95;speechSynthesis.speak(u)}catch{}};
function play(id){roll();const v=V(id),k=me();if(!v||!may(k,v))return;if(lock(k)){location.hash='start';draw();return}
 try{ac??=new AudioContext;ac.resume()}catch{}
 P={v,k,t:0,on:true,step:-1,note:-1,len:v.l.length*(v.step||6),last:performance.now(),qi:0,miss:0,won:0};
 if(v.n){let b=0;P.at=v.n.map(([,d])=>{const s=b;b+=d*v.beat;return s})}
 $('#player').innerHTML=`<div class="top"><h2>${v.t}</h2><button class="soft" id="snd" data-a="snd">${S.sound?'Ton aus':'Ton an'}</button><button class="soft" data-a="close">Schließen</button></div><div class="stage"><div class="film run">${pic(v.id,undefined,v.t)}</div></div><div class="ctl"><p id="cap" aria-live="polite"></p><div class="row"><button class="go" id="pp" data-a="pp">Pause</button><input type="range" id="seek" aria-label="Stelle im Video" min="0" max="${P.len}" step=".1" value="0"></div></div>`;
 if(!$('#player').open)$('#player').showModal();$('#pp').focus();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function show(quiet){const n=Math.min(P.v.l.length-1,Math.floor(P.t/(P.v.step||6)));if(n===P.step)return;P.step=n;$('#cap').textContent=P.v.l[n];if(!P.v.n&&!quiet)say(P.v.l[n]);
 for(const e of document.querySelectorAll('.film [data-k]'))e.style.opacity=n>=+e.dataset.k?1:0;for(const e of document.querySelectorAll('.film [data-on]'))e.style.opacity=e.dataset.on.split(' ').includes(String(n))?1:0}
function setOn(on){P.on=on;P.last=performance.now();$('#pp').textContent=on?'Pause':'Weiter';$('.film').classList.toggle('run',on);if(on){if(!P.v.n)say(P.v.l[P.step])}else{hush();save()}}
function tick(now){if(!P||P.done)return;const dt=Math.min(1,(now-P.last)/1000);P.last=now;
 if(P.on){P.t+=dt;P.k.used+=dt;P.k.cats[P.v.c]=(P.k.cats[P.v.c]||0)+dt/60;show();$('#seek').value=P.t;
  if(P.at){let i=P.at.findLastIndex(a=>a<=P.t);if(i!==P.note){P.note=i;if(S.sound&&i>=0)tone(P.v.n[i][0],P.v.n[i][1]*P.v.beat)}}
  if(lock(P.k)){P.done=true;hush();save();$('#player').innerHTML=`<div class="top"><h2>KIDSWORLD</h2><button class="soft" data-a="close">Schließen</button></div><div class="stage"><div class="quiz"><h2>Für heute ist Schluss</h2><p>Das Video wartet morgen auf dich.</p><button class="go" data-a="close">Tschüss!</button></div></div>`;return}
  if(P.t>=P.len){P.done=true;hush();P.k.seen=[...P.k.seen.filter(i=>i!==P.v.id),P.v.id];save();quiz();return}}
 raf=requestAnimationFrame(tick)}
function quiz(){const q=P.v.q[P.qi];const bar=`<div class="top"><h2>${P.v.t}</h2><button class="soft" data-a="close">Schließen</button></div>`;
 if(!q){$('#player').innerHTML=bar+`<div class="stage"><div class="quiz"><div class="stars">${P.v.q.map((_,i)=>`<svg viewBox="0 0 40 40" aria-hidden="true">${star(20,21,16,i<P.won?'#ffd338':'#5b4183')}</svg>`).join('')}</div><h2>Geschafft!</h2><p>${P.won?`${P.won} ${P.won>1?'Sterne':'Stern'} dazu. Du hast jetzt ${P.k.stars}.`:'Alle Fragen gelöst. Beim nächsten Mal holst du Sterne.'}</p><div class="row"><button class="go" data-a="close">Neues Video aussuchen</button><button class="soft" data-a="play" data-v="${P.v.id}">Noch einmal sehen</button></div></div></div>`;$('#player .go').focus();return}
 P.miss=0;P.wait=false;const o=q.slice(1);for(let i=o.length-1;i;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
 $('#player').innerHTML=bar+`<div class="stage"><div class="quiz"><h2>${q[0]}</h2><div class="opts">${o.map(x=>`<button data-a="ans" data-x="${esc(x)}">${x}</button>`).join('')}</div><p id="fb" role="status">Hast du gut aufgepasst?</p><div id="nx"></div></div></div>`;say(q[0]+' '+o.join('? ')+'?')}
function answer(b){if(P.wait)return;const q=P.v.q[P.qi];if(b.dataset.x!==q[1]){P.miss++;b.className='no';b.disabled=true;$('#fb').textContent='Fast! Versuch es noch einmal.';return}
 P.wait=true;b.className='ok';P.k.quiz[1]++;if(!P.miss){P.k.quiz[0]++;P.k.stars++;P.won++}save();$('#fb').textContent=P.miss?'Richtig! Gut drangeblieben.':'Richtig! Ein Stern für dich.';$('#nx').innerHTML='<button class="go" data-a="next">Weiter</button>';$('#nx button').focus()}

const acts={
play:d=>play(d.v),cat:d=>{cat=cat===d.c?'':d.c;draw()},
fav:d=>{const f=me().fav,i=f.indexOf(d.v);i<0?f.push(d.v):f.splice(i,1);save();draw()},
switch:d=>{if(d.k===S.cur){location.hash='start';return}ask('Profil wechseln',()=>{S.cur=sel=d.k;cat=q='';save();head();location.hash='start'})},
more:()=>ask('15 Minuten mehr für heute',()=>{give(me());draw()}),
unlock:()=>ask('Elternbereich öffnen',()=>{open=true;sel=S.cur;draw()}),shut:()=>{open=false;msg='';location.hash='start'},
sel:d=>{sel=d.k;msg='';draw()},plus:()=>{give(child());draw()},
del:()=>{const k=child();if(!msg.startsWith('Profil wirklich')){msg=`Profil wirklich löschen? Alles zu ${k.name} geht verloren.`;draw();scrollTo(0,document.body.scrollHeight);return}S.kids=S.kids.filter(x=>x!==k);if(S.cur===k.id)S.cur=S.kids[0].id;sel=S.cur;msg='Profil gelöscht.';save();draw();scrollTo(0,0)},
reset:()=>{if(!msg.startsWith('Wirklich alles')){msg='Wirklich alles löschen? Profile, Favoriten, Sterne und PIN gehen verloren.';draw();scrollTo(0,document.body.scrollHeight);return}S=fresh();sel='';msg='';open=false;try{localStorage.removeItem(KEY)}catch{}location.hash='';draw();scrollTo(0,0)},
pinx:()=>$('#pin').close(),close:()=>$('#player').close(),
pp:()=>setOn(!P.on),snd:()=>{S.sound=!S.sound;$('#snd').textContent=S.sound?'Ton aus':'Ton an';save();if(!S.sound)hush();else if(!P.v.n&&P.on)say(P.v.l[P.step])},
ans:(d,b)=>answer(b),next:()=>{P.qi++;quiz()}};
// Gilt nur jetzt: Tageszeit und Abendsperre werden einmalig um 15 Minuten verlängert
function give(k){k.bonus=Math.max(k.bonus,k.used-k.limit*60)+900;k.late=Date.now()+9e5;save()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]?.(b.dataset,b)});
$('#player').addEventListener('close',()=>{const id=P?.v.id;P=null;cancelAnimationFrame(raf);hush();save();draw();document.querySelector(`.open[data-v="${id}"]`)?.focus({preventScroll:true})});
$('#pinf').addEventListener('submit',e=>{e.preventDefault();if($('#pini').value===S.pin){$('#pin').close();pinCb()}else{$('#pine').textContent='Diese PIN stimmt nicht.';$('#pini').value=''}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){q=t.value;$('#hits').innerHTML=hits()}if(t.id==='limit'){child().limit=+t.value;$('#lo').textContent=t.value+' Min.';$('#lr').textContent=mins(child())+' Min.';head();save()}if(t.id==='seek'&&P){P.t=+t.value;P.last=performance.now();show()}if(t.id==='nname'||t.id==='nage')draft[t.id]=t.value});
document.addEventListener('change',e=>{const t=e.target,k=child(),tog=(a,x)=>t.checked?a.filter(y=>y!==x):[...a,x];if(t.dataset.cat)k.off=tog(k.off,t.dataset.cat);else if(t.dataset.vid)k.block=tog(k.block,t.dataset.vid);else if(t.id==='bedon')k.bed=t.checked?'19:00':'';else if(t.id==='bed'){if(!t.value)return;k.bed=t.value<'12:00'?'12:00':t.value}else if(t.id==='ename')k.name=t.value.trim()||k.name;else if(t.id==='eage')k.age=+t.value;else if(t.id!=='limit')return;save();draw()});
document.addEventListener('submit',e=>{if(e.target.id==='setup'){e.preventDefault();const n=$('#nname').value.trim(),a=+$('#nage').value;if(!n)return;S.pin=$('#npin').value;S.cur=sel='k'+Date.now();S.kids.push(kid(S.cur,n,a,'fuchs',a<6?30:45,0,[0,0,0,0,0,0],{},[],0,[0,0]));draft={};save();view='start';draw();scrollTo(0,0);return}if(e.target.id==='add'){e.preventDefault();const n=$('#nname').value.trim();if(!n)return;const id='k'+Date.now(),a=+$('#nage').value;S.kids.push(kid(id,n,a,Object.keys(FACE)[S.kids.length%6],a<6?30:45,0,[0,0,0,0,0,0],{},[],0,[0,0]));sel=id;draft={};msg=`${n} ist angelegt.`;save();draw();scrollTo(0,0)}if(e.target.id==='newpin'){e.preventDefault();S.pin=$('#npin').value;save();msg='Die neue PIN gilt ab sofort.';draw();scrollTo(0,0)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&P&&P.on&&!P.done)setOn(false)});
addEventListener('hashchange',route);setInterval(()=>{if(!P)head()},20000);
// Offline-Betrieb und möglichst dauerhafter Speicher
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
try{speechSynthesis.getVoices()}catch{}
route();
}

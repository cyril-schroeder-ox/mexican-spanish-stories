/* ---------- home, notebook, settings ---------- */
const epNow=(E=epsOf(G.story))=>{const i=E.findIndex(e=>!G.ep[e.id]?.done);return i<0?E.length-1:i};
/* Two games belong to each story, the others to all of them. */
const GAMES={gossip:['Gossip round','Retell what happened: pretérito or imperfecto',gossipMenu],whatif:['What if…?','Si hubiera sabido, no habría venido',whatIf],
 lies:['Contradictions','Four statements, one of them impossible',lies],said:['He said, she said','Dijo que tenía, que había ido, que vendría',heSaid],
 streets:['Ask the way','Follow the directions across town',streets],signs:['Read the signs','Tope, cuota, retorno, se renta',()=>deckMenu('signs')],
 spain:['Mexico against Spain','Vosotros, vale, coger: who says what',()=>deckMenu('spain')],glue:['Glue words','Aunque, sino, pues, o sea, por lo tanto',()=>deckMenu('glue')],pairs:['Easily confused','Ser or estar, por or para, saber or conocer',()=>deckMenu('pairs')],
 trato:['Tú or usted','Who gets which, and how to ask nicely',()=>deckMenu('trato')],albur:['Double meanings','Why is everybody laughing?',()=>deckMenu('albur')],
 domino:['Verb dominoes','Yo + caber, and which tile fits',domino],
 loteria:['Lotería','Riddles, pictures, and four in a line',loteria],market:['At the market','¿Me lo deja en…? Bargain, and count your change',market],
 refran:['Refranes','Finish the proverb, and know when to say it',()=>deckMenu('refran')],fix:['Fix the message','Find the wrong verb before you send it',fixit],
 tabu:['Tabú','Guess the word from what it does',tabu],cross:['Crossword','Clues in Spanish, irregular verbs among them',crossword],
 pinatas:['Subjunctive piñatas','Against the clock: ojalá, para que, creo que',pinatas],race:['Combi race','Against the clock: steer into the right form',race],
 lucha:['Lucha libre','Every correct verb is a hold. Mix the tenses for a combo',lucha],taqueria:['Taquería','Against the clock: con todo, sin cebolla, para llevar',taqueria],
 radio:['Radio novela','You write the next line. The tense decides the plot',radio],
 phrases:['What do you say?','Ni modo, me da pena, ¿a poco?',phrases],
 modales:['Manners and customs','Eight chapters, from the first kiss to the long goodbye',()=>deckMenu('modales')],
 mundo:['World tour','How they talk in Havana, Bogotá and Buenos Aires',world]};
const OWN={t:['gossip','whatif'],d:['lies','said'],r:['streets','signs'],f:['trato','albur'],l:['tabu','refran'],m:['loteria','market']},ALL=['lucha','radio','taqueria','mundo','modales','pinatas','race','fix','cross','spain','glue','pairs','domino','phrases'];
function home(){leaveScreen?.();leaveScreen=null;TURN=null;cover();if(!STORIES[G.story])G.story='t';const S=story(),E=epsOf(G.story),i=epNow(E),e=E[i],allDone=E.every(x=>G.ep[x.id]?.done),st=G.ep[e.id],n=dueN(),s=streak(),fresh=!G.checked&&!Object.keys(G.ep).length;
 document.documentElement.dataset.story=G.story;document.querySelector('meta[name=theme-color]')?.setAttribute('content',S.bar);
 const main=fresh?['Start with the level check','Five minutes: which tenses need work','check']:!dayDone()?[G.day?.d==today()&&G.day.i?'Continue today':'Today',(c=>[c?c.serial!=null?`Part ${c.serial+1} of ${TALE}`:own(c.ep.es):'A few reviews and a game',s>1?`${s} days in a row`:''].filter(Boolean).join(' · '))(chapter()),'day']:allDone?[n?`Revise ${n}`:'Daily revision',n?'':'A short round on what is shaky','rev']:[st&&!st.end&&st.i?`Continue episode ${i+1}`:`Play episode ${i+1}`,`${own(e.es)} · ${e.en}`,'ep'];
 const row=k=>`<button class="row" data-game="${k}"><span><b>${GAMES[k][0]}</b><small>${GAMES[k][1]}</small></span></button>`;
 screen(`<main class="home"><section class="poster">${S.art()}<button class="ic set" id="set" aria-label="Settings">${ico('gear')}</button><div class="cap"><h1>${S.es}</h1><p>${S.en}</p></div></section>
 <div class="pick" role="group" aria-label="Story">${Object.entries(STORIES).map(([k,x])=>`<button data-story="${k}" aria-pressed="${k==G.story}">${x.kind}</button>`).join('')}</div><button class="btn" id="main">${main[0]}${main[1]?`<small>${main[1]}</small>`:''}</button>
 ${(S.year?[E]:[E.slice(0,6),E.slice(6)]).map((L,n)=>L.length?`${n||E.length>6&&!S.year?`<h3>Season ${n+1}</h3>`:''}<div class="eps">${L.map(x=>{const k=E.indexOf(x),d=G.ep[x.id]?.done,ends=G.ends?.[x.id];return `<button class="ep ${d?'done':''} ${k==i&&!d?'now':''}" data-ep="${k}"><b>${k+1}. ${own(x.es)}</b><span>${d?ends&&x.next.length>1?`${ends.length} of ${x.next.length} endings`:'Played':x.en}</span></button>`}).join('')}</div>`:'').reduce((a,h,n)=>i>5&&n==1?h+a:a+h,'')}
 <div>${main[2]=='rev'?'':!fresh&&!dayDone()?'':`<button class="row" id="rev"><span><b>Revise</b><small>${s>1?`${s} days in a row`:n?'Verbs and words you missed':'A short round on what is shaky'}</small></span><em>${n||''}</em></button>`}${G.un?`<button class="row" id="cat"><span><b>${CAT}</b><small>Chapter ${Math.min(G.un,DATA.gato.length)} of ${DATA.gato.length}</small></span></button>`:''}
 <button class="row" id="book"><span><b>Notebook</b><small>Your tenses, verbs and words, with the grammar guide</small></span></button>
 <button class="row" id="two"><span><b>Notes for two</b><small>Send a line or a puzzle, open one you were sent</small></span><em>${(G.notes||[]).filter(x=>!x.ok).length||''}</em></button></div>
 <h3>Games</h3><div>${[...OWN[G.story],...ALL].map(row).join('')}${fresh?'':`<button class="row" data-game="check"><span><b>Level check</b><small>${G.checked?'Take it again':'Which tenses need work'}</small></span></button>`}</div></main>`);
 const go={day:dayGo,check:levelCheck,rev:()=>revise(),ep:()=>startEp(e)};$('main').onclick=go[main[2]];if($('rev'))$('rev').onclick=()=>revise();$('book').onclick=()=>notebook();$('two').onclick=notes;if($('cat'))$('cat').onclick=catBook;$('set').onclick=settings;
 app.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{G.story=b.dataset.story;save();home()});
 app.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>startEp(E[b.dataset.ep]));app.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>b.dataset.game=='check'?levelCheck():GAMES[b.dataset.game][2]());
 if(recapDue()&&$('veil').hidden)recap()}
function notebook(tab='tenses'){enter();const T={tenses:'Tenses',verbs:'Verbs',words:'Words'},when=x=>due(x)?'Due':`${Math.max(1,Math.ceil((x.d-Date.now())/DAY))} d`;
 const C=Object.keys(G.cells).sort((a,b)=>G.cells[a].d-G.cells[b].d),W=Object.keys(G.words).sort((a,b)=>a.localeCompare(b,'es'));
 const body={tenses:()=>SK.map(id=>{const s=skill(id);return `<button class="row" data-guide="${id}"><span><b>${skName[id]}</b><span class="meter ${s>.8?'good':''}" style="display:block"><i style="width:${s==null?0:Math.max(6,s*100)}%"></i></span></span><em>${s==null?'New':s>.8?'Solid':s>.5?'Shaky':'Weak'}</em></button>`}).join(''),
  verbs:()=>C.length?C.map(k=>{const [v,t]=k.split('|');return `<button class="row" data-cell="${k}|${G.cells[k].p}"><span><b>${v}</b><small>${TN[t][0]}: ${form(v,t,G.cells[k].p).split('|')[0]}</small></span><em>${when(G.cells[k])}</em></button>`}).join(''):'<p class="mute" style="padding:16px 0">Verbs you miss are collected here and come back in your revision.</p>',
  words:()=>W.length?W.map(k=>`<button class="row" data-word="${esc(k)}"><span><b>${esc(k)}</b><small>${esc(VOC.get(k)?.m||G.words[k].m)}</small></span><em>${when(G.words[k])}</em></button>`).join(''):'<p class="mute" style="padding:16px 0">Tap a word in a story to look it up and keep it here.</p>'};
 screen(`${head('Notebook')}<div class="seg" style="padding:4px 16px 8px">${Object.entries(T).map(([k,t])=>`<button data-tab="${k}" aria-pressed="${k==tab}">${t}</button>`).join('')}</div><main class="scroll">${body[tab]()}</main>`);
 app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>notebook(b.dataset.tab));
 app.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{const k=b.dataset.word,V=VOC.get(k),x=G.words[k];sheet(`<div><h2>${esc(k)}</h2><p class="mean">${esc(V?.m||x.m)}</p></div><div><p>${star(esc(V?.x||x.x))}</p>${V?`<p class="mute">${esc(V.xe)}</p>`:''}</div>${V?`<p>${esc(V.n)}</p>`:''}<button class="btn sec" id="drop">Remove from revision</button>${closeBtn}`);$('drop').onclick=()=>{delete G.words[k];save();closeSheet();notebook('words')}})}
const theme=()=>{let t='';try{t=localStorage.getItem('mss1theme')||''}catch{}return t};
const setTheme=t=>{try{localStorage.setItem('mss1theme',t)}catch{}if(t)document.documentElement.dataset.theme=t;else if(!window.claude)delete document.documentElement.dataset.theme};
function settings(){const seg=(id,L,v)=>`<div class="seg" id="${id}">${L.map(([k,t])=>`<button data-k="${k}" aria-pressed="${k==v}">${t}</button>`).join('')}</div>`;
 sheet(`<h2>Settings</h2><p>Your character</p>${seg('sg',[['o','He'],['a','She']],G.g||'o')}<p>Appearance</p>${seg('st',[['','System'],['light','Light'],['dark','Dark']],theme())}<p>Move your progress to another device</p><textarea id="bk" aria-label="Progress code" placeholder="Paste a progress code here"></textarea><div class="seg"><button id="cp">Copy my code</button><button id="ld">Load pasted code</button></div>${closeBtn}`);
 $('sg').onclick=e=>{const k=e.target.dataset.k;if(k){G.g=k;save();closeSheet();home();settings()}};$('st').onclick=e=>{const k=e.target.dataset.k;if(k!=null){setTheme(k);settings()}};
 $('cp').onclick=async()=>{const t=btoa(unescape(encodeURIComponent(JSON.stringify(G))));$('bk').value=t;try{await navigator.clipboard.writeText(t);toast('Copied')}catch{$('bk').select();toast('Select and copy the code')}};
 $('ld').onclick=()=>{try{const x=JSON.parse(decodeURIComponent(escape(atob($('bk').value.trim()))));if(x.v!=1)throw 0;G={...fresh(),...x};save();closeSheet();home();toast('Progress loaded')}catch{toast('That code is not complete')}}}
function welcome(){sheet(`<h2>Who are you in these stories?</h2><div class="opts"><button class="btn" data-g="o">He<small>llegué cansado</small></button><button class="btn" data-g="a">She<small>llegué cansada</small></button></div>`);
 $('sheet').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{G.g=b.dataset.g;save();closeSheet();if(!deep)home()})}

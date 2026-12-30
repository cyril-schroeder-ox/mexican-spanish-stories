/* ---------- rounds of cards: level check, what if, phrases, daily revision ----------
   An item is a sentence with gaps {es,en,g,top}, or a choice {q,o,right,note}. */
function drill(items,o){enter();const Q=[...items],all=Q.length;let n=0,ok=0;const missed=[];
 screen(`${head(o.title)}<div class="bar"><i></i></div><main class="card" id="card"></main><footer class="foot" id="foot"></footer>`);const card=$('card'),foot=$('foot');
 const next=()=>{app.querySelector('.bar i').style.width=(o.endless?n/(n+Q.length||1):n/all)*100+'%';if(!Q.length||o.stop?.())return o.end({ok,n,missed});const it=Q.shift();it.o?choice(it):typed(it)};
 const after=(it,good)=>{n++;if(good)ok++;else{missed.push(it);if(o.again){Q.splice(Math.min(3,Q.length),0,{...it,again:1})}}if(it.o&&!it.again)tally(good);o.each?.(it,good)};
 function typed(it){let i=0,bad=false;const fill=[];
  const top=()=>card.innerHTML=(o.top?.()||'')+(it.top?`${it.lead?`<p class="task">${esc(it.lead)}</p>`:''}<p class="big">${es(it.top)}</p>`:it.lead?`<p class="task">${esc(it.lead)}</p>`:'');
  const show=()=>{top();card.insertAdjacentHTML('beforeend',line(it,i,fill));foot.innerHTML=box(it,i,fill,{hint:!!o.hint,split:1});wire(foot,send,h=>{bad=true;h.outerHTML=`<span class="mute">${TN[it.g[i].t][0]}</span>`;$('ans').focus({preventScroll:true})})};
  const send=raw=>{const g=it.g[i],j=judge(raw,g),good=['ok','alt','tilde'].includes(j.r);if(!it.again&&!i)o.first?.(it);if(!it.again)grade(g,good&&!bad,bad?'hint':j.r);else if(good){worked();save()}fill[i]=good&&j.r!='tilde'?tidy(raw):best(g);if(!good)bad=true;const last=i==it.g.length-1;
   if(good&&!last){i++;return show()}
   const guide=g.sk=='vos'?'vos':j.r=='reg'?'usted':['tense','other'].includes(j.r)?choiceOf(g):formOf(g)||choiceOf(g);
   if(last)after(it,!bad);if(good&&last&&j.r=='ok'&&!it.why?.[i]){card.querySelector('.sent').innerHTML=es(it.es,k=>`<b style="color:var(--ok)">${cap(fill[k],starts(it.es,k))}</b>`);return flash(next)}
   top();
   card.insertAdjacentHTML('beforeend',`<p class="big">${es(it.es,k=>k<=i?`<b style="color:var(--${k<i||good?'ok':'bad'})">${cap(fill[k],starts(it.es,k))}</b>`:'…')}</p><p class="mute">${esc(it.en)}</p><div class="say ${good?'ok':'no'}">${good?j.r=='tilde'?`Right, with an accent: <b>${best(g)}</b>.`:j.r=='alt'?`Right. <b>${best(g)}</b> works too.`:'Right.':say(j,raw,g)}${it.why?.[i]?`<p>${esc(it.why[i])}</p>`:''}</div>${good?'':`<div class="tabs"><button data-cell="${cellOf(g)}|${g.p}">All forms of ${g.v}</button>${guide?`<button data-guide="${guide}">${skName[guide]}</button>`:''}</div>`}`);
   foot.innerHTML='<button class="btn" id="go">Continue</button>';$('go').focus({preventScroll:true});$('go').onclick=()=>{if(last)return next();i++;show()}};
  show()}
 function choice(it){const O=shuffle(it.o);card.innerHTML=(o.top?.()||'')+`${it.lead?`<p class="task">${esc(it.lead)}</p>`:''}${it.ox?it.html:`<p class="big">${it.html||esc(it.q)}</p>${it.tr?enT(it.tr):''}`}`;card.scrollTop=0;foot.innerHTML=`<div class="opts">${O.map((x,i)=>`<button class="opt" data-i="${i}">${esc(own(x))}${it.ox?`<small hidden>${esc(own(it.ox[x].en))}</small>`:''}</button>`).join('')}</div>${it.ox?EN:''}`;
  foot.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const good=O[b.dataset.i]==it.right;after(it,good);worked();save();foot.querySelectorAll('.opt').forEach((x,i)=>{x.disabled=true;if(O[i]==it.right)x.classList.add('r');else if(x==b)x.classList.add('f')});
   if(good&&it.bare)return flash(next,450);
   if(it.full)card.querySelector('.big').innerHTML=it.full;foot.querySelector('.en')?.remove();foot.querySelectorAll('small').forEach(x=>x.hidden=false);if(it.tr){const t=card.querySelector('.tr');t.hidden=false;t.previousElementSibling.remove()}card.insertAdjacentHTML('beforeend',`<div class="say ${good?'ok':'no'}">${it.ox?esc(own(it.ox[O[b.dataset.i]].n)):it.note||''}</div>`);if(it.ox){const [w,t,te]=it.ox[O[b.dataset.i]].re;card.lastElementChild.insertAdjacentHTML('beforebegin',said({w,es:t,en:te}))}card.scrollTop=card.scrollHeight;foot.insertAdjacentHTML('beforeend','<button class="btn" id="go" style="margin-top:8px">Continue</button>');
   foot.querySelectorAll('.opt').forEach(x=>{if(!x.classList.contains('r')&&!x.classList.contains('f'))x.hidden=true});$('go').onclick=next})}
 next()}
const result=(title,big,text,rows,btns)=>{if(TURN)btns=[["Continue",TURN]];screen(`${head(title)}<main class="card" style="justify-content:${rows?'flex-start':'center'}"><h2 style="font-size:38px">${big}</h2><p>${text}</p>${rows||''}</main><footer class="foot">${btns.map(([t],i)=>`<button class="btn ${i?'sec':''}" data-b="${i}" ${i?'style="margin-top:8px"':''}>${t}</button>`).join('')}</footer>`);app.querySelectorAll('[data-b]').forEach(b=>b.onclick=btns[b.dataset.b][1])};
const missRows=M=>{const s=new Set();return M.filter(x=>x.g).flatMap(x=>x.g.map(g=>[g,x])).filter(([g])=>G.cells[cellOf(g)]?.b===0&&!s.has(cellOf(g))&&s.add(cellOf(g))).map(([g,x])=>`<button class="row" data-cell="${cellOf(g)}|${g.p}"><span><b>${best(g)}</b><small>${esc(x.en)}</small></span><em>${g.v}</em></button>`).join('')};
/* ---- level check: the harder question first; the second one only after a miss ---- */
function levelCheck(){const first=[],second={};for(const c of DATA.check){if(first.some(f=>f.sk==c.sk))second[c.sk]=c;else first.push(c)}
 /* a skill starts afresh when its question is answered, so that leaving halfway loses nothing */
 const N=first.length,lost=new Set(),extra=[];
 drill(first,{title:'Level check',first:it=>delete G.sk[it.sk],each:(it,good)=>{if(!good){if(second[it.sk]){extra.push(second[it.sk]);delete second[it.sk]}lost.add(it.sk)}},end:()=>{if(extra.length){const x=extra.splice(0);return drill(x,{title:'Level check',end:done})}done()}});
 const done=()=>{G.checked=1;save();const W=SK.filter(s=>lost.has(s));
  result('Level check',W.length?`${N-W.length} of ${N} are solid`:'All solid',W.length?'These are worth your time. The games will ask for them more often.':'You passed every point. The story will still find something.',W.map(s=>`<button class="row" data-guide="${s}"><span><b>${skName[s]}</b><small>${esc(DATA.guide.find(g=>g.id==s).x[0][0])}</small></span><em>${skill(s)>0?'Shaky':'Missed'}</em></button>`).join(''),[[`Play episode ${epNow()+1}`,()=>startEp(epsOf(G.story)[epNow()])]])}}
/* ---- irregular forms in short sentences, the shaky ones more often: for lucha libre, the race and the revision ---- */
const DUEL='tener:suerte:luck;hacer:ruido:noise:to make;decir:la verdad:the truth:to tell;traer:el postre:the dessert;poner:la mesa:the table:to set;poder:entrar:to get in;querer:salir:to go out;saber:la respuesta:the answer;venir:a cenar:to dinner;andar:por el centro:around the centre;caber:en el coche:in the car;estar:en casa:at home;ir:al mercado:to the market;dar:las gracias:thanks;ver:el partido:the match;oír:la música:the music;traducir:la carta:the letter;pedir:la cuenta:the bill;dormir:en el sofá:on the sofa;sentir:frío:cold:to feel;seguir:el camino:the path;elegir:el vino:the wine;servir:la cena:dinner;mentir:otra vez:again;leer:el periódico:the paper;huir:de la fiesta:from the party;volver:temprano:early;encontrar:las llaves:the keys;cerrar:la puerta:the door;contar:el secreto:the secret;jugar:dominó:dominoes;empezar:de nuevo:again;pensar:en el viaje:about the trip;conocer:al vecino:the neighbour;proponer:un trato:a deal;mantener:la calma:calm;salir:a tiempo:on time;sonreír:para la foto:for the photo;escribir:la carta:the letter;abrir:el sobre:the envelope;resolver:el problema:the problem;romper:el plato:the plate;descubrir:el secreto:the secret;reconocer:la voz:the voice;proteger:la casa:the house;enviar:el paquete:the parcel;llegar:temprano:early;buscar:las llaves:the keys'.split(';').map(x=>x.split(':'));
for(const [v,m] of Object.entries({conocer:'to know, to meet',sentir:'to feel',traducir:'to translate',seguir:'to follow',huir:'to flee',empezar:'to start',proponer:'to propose',mantener:'to keep',sonreír:'to smile',resolver:'to solve',descubrir:'to discover',proteger:'to protect',enviar:'to send'}))DATA.verbs[v]??=m;
const WHOP=[['yo'],['tú'],['ella','él','usted'],['nosotros'],['ellos','ustedes']];
const FRAME={strong:['pret',(p,g,x)=>`Ayer ${p} ${g} ${x}.`,'Yesterday…'],stem:['pret',(p,g,x)=>`Anoche ${p} ${g} ${x}.`,'Last night…'],pres:['pres',(p,g,x)=>`Yo siempre ${g} ${x}.`,'I always…'],fut:['cond',(p,g,x)=>`En otra vida, ${p} ${g} ${x}.`,'In another life, … would'],fut2:['fut',(p,g,x)=>`Mañana ${p} ${g} ${x}.`,'Tomorrow, … will, in one word'],ps:['ps',(p,g,x)=>`Ojalá que ${p} ${g} ${x}.`,'I hope…'],is:['is',(p,g,x)=>`Si ${p} ${g} ${x}, todo sería distinto.`,'If…, everything would be different'],plup:['plup',(p,g,x)=>`Para entonces ${p} ya ${g} ${x}.`,'By then, … had already'],isp:['isp',(p,g,x)=>`Si ${p} ${g} ${x}, no estaríamos aquí.`,'If … had, we wouldn\'t be here'],cmd:['ps',(p,g,x)=>`¡No ${g} ${x}!`,'Don\'t…']};
function framed(sk,only){const key=sk=='fut'&&Math.random()<.5?'fut2':sk,[t,mk,en]=FRAME[key];
 const pool=DUEL.filter(([v])=>!only||v==only).flatMap(([v,x,xe,ve])=>(sk=='pres'?[0]:sk=='cmd'?[1]:sk=='stem'?[2,4]:[0,1,2,3,4]).map(p=>({v,x,xe,ve,p}))).filter(c=>{const g={v:c.v,t,p:c.p};return ['isp','cmd','plup'].includes(sk)?odd(c.v,sk=='cmd'?'ps':'part',c.p):sk=='ps'||sk=='is'?odd(c.v,t,c.p):formOf(g)==sk});
 if(!pool.length)return null;const c=pick(pool),g={v:c.v,t,p:c.p,...(sk=='cmd'?{sk:'cmd'}:{})};
 return {es:mk(pick(WHOP[c.p]),'{}',c.x).replace('{}','{x}'),en:`${en} (${c.ve||(DATA.verbs[c.v]||'').split(/[;,(]/)[0].trim()} ${c.xe})`.replace('to to ','to '),g:[g],...(key=='fut2'?{lead:TN.fut[0]}:{})}}
/* Skills by weight: unknown 1, weak up to 3, solid .4. */
const weigh=ids=>{const w=ids.map(i=>{const s=skill(i);return s==null?1:[1+.6*(1-s),.4+2.6*(1-s),.15+4*(1-s)][pace()+1]});let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<ids.length;i++)if((r-=w[i])<0)return ids[i];return ids[0]};
const DS=['strong','stem','pres','fut','ps','is','plup','isp','cmd'];
function duelItems(n){const O=[],s=new Set();for(let i=0;i<200&&O.length<n;i++){const x=framed(weigh(DS));if(x&&!s.has(x.g[0].v)){s.add(x.g[0].v);O.push(x)}}return O}
/* ---- a sentence on top, and what becomes of it: what if, reported speech ---- */
const turned=(title,data,n)=>function again(){drill(shuffle(data).slice(0,n).map(w=>({...w,top:w.fact})),{title,hint:1,end:({ok,n,missed})=>result(title,`${ok} of ${n}`,'sentences right the first time.',missRows(missed),[['Play again',again],['Done',goHome]])})};
const whatIf=turned('What if…?',DATA.whatif,6),heSaid=turned('He said, she said',DATA.said,8);
/* ---- phrases: the ones never got right come first ---- */
const phrItem=(p,i)=>({q:p.q,o:p.o,right:p.o[0],note:`<b>${esc(p.o[0])}</b><p>${esc(p.n)}</p>`,phr:i,lead:'What do you say?'});
function phrases(){const L=shuffle(DATA.phrases.map(phrItem)).sort((a,b)=>(G.phr[a.phr]||0)-(G.phr[b.phr]||0)).slice(0,8);drill(L,{title:'What do you say?',each:(it,g)=>{G.phr[it.phr]=g?(G.phr[it.phr]||0)+1:0},end:({ok,n})=>result('What do you say?',`${ok} of ${n}`,'right the first time.','',[['Play again',phrases],['Done',goHome]])})}
/* ---- decks: families of small things to tell apart, each with its note and its items ---- */
const DECKS={glue:['Glue words','The small words that tie a sentence together.'],spain:['Mexico against Spain','What changes when you cross the ocean, and what people hear.'],pairs:['Easily confused','Two or three Spanish words where English has one.'],signs:['Read the signs','What is written along the road and on every door.'],trato:['Tú or usted','Who gets which, and how to ask for things.'],refran:['Refranes','Proverbs, and the moments they are for.'],albur:['Double meanings','Words that make the whole table laugh.'],modales:['Manners and customs','What to say, what to do, and what they really mean.'],mundo:['World tour',''],groserias:['Crude words','What you hear among friends: what it means, how strong it is, and what to say instead.']};
const FAMS=Object.entries(DATA.decks).flatMap(([k,L])=>L.map(f=>Object.assign(f,{deck:k}))),GL=new Map(FAMS.flatMap(f=>f.x.map(x=>[x.es,{f,x}])));
const answerOf=x=>x.a||(x.g?best(x.g[0]):x.es.match(/\*(.+?)\*/)[1]);
function deckItem(k){const {f,x}=GL.get(k),o={glue:k,fam:f.id,en:x.en},a=answerOf(x),note=`<p>${esc(x.n)}</p>`;
 if(x.k=='>')return {...o,lead:f.deck=='trato'?'To a friend. Now say it to your mother-in-law.':'Heard in Spain. How do they say it in Mexico?',top:x.es,es:x.to,g:x.g,why:[...Array(x.g.length-1).fill(''),x.n]};
 if(x.k=='#')return {...o,lead:x.q,html:x.say?said({w:x.say[0],es:x.say[1],en:x.say[2]}):'',o:x.o.map(y=>y.es),right:a,ox:Object.fromEntries(x.o.map(y=>[y.es,y]))};
 if(x.g)return {...o,lead:x.q,es:x.es,g:x.g,why:[...Array(x.g.length-1).fill(''),x.n]};
 if(f.deck=='signs')return {...o,lead:x.en,html:`<span class="sign ${f.id=='signs-road'?'':'door'}">${es(x.es)}</span>`,o:[a,...x.o],right:a,note};
 if(x.k=='?'||x.k=='Q')return {...o,...(x.k=='?'?{html:es(x.es),tr:x.en}:{html:`${esc(x.es)}<br><span class="mute">${esc(x.en)}</span>`}),o:[a,...x.o],right:a,note};
 if(x.k)return {...o,lead:x.k=='LO'?`Heard in ${f.t}. In Mexico it is…`:x.k=='ES'?'Heard in Spain. In Mexico it is…':'Heard in Mexico. In Spain it is…',html:star(es(x.es)),tr:x.en,o:[a,...x.o],right:a,note};
 return {...o,tr:x.en,html:star(es(x.es),1),full:star(es(x.es)),o:[a,...x.o],right:a,note}}
const said=l=>`<div class="said">${bubble(l)}</div>`;
const famPart=f=>f.x.filter(x=>G.glue[x.es]?.b>0).length/f.x.length;
const deckEach=(it,good)=>{if(it.again)return;const s=G.glue[it.glue];if(!s){G.glue[it.glue]=good?{b:1,d:Date.now()+STEP[1]}:{b:0,d:Date.now()+STEP[0]}}else good?rise(s):lapse(s);if(good&&G.glue[it.glue].b==0)G.glue[it.glue]={b:1,d:Date.now()+STEP[1]}};
/* the crude words are asked only once their chapter has been opened */
const famOpen=f=>f.deck!='groserias'||!!G.rudef?.[f.id];
/* missed ones first, then new ones, then those seen longest ago */
const deckRound=(deck,f)=>{const [title]=DECKS[deck],K=(f?[f]:DATA.decks[deck].filter(famOpen)).flatMap(x=>x.x.map(y=>y.es)),r=k=>{const s=G.glue[k];return !s?1:s.b==0?0:due(s)?2:3+s.b};
 const L=shuffle(shuffle(K).sort((a,b)=>r(a)-r(b)).slice(0,10)).map(deckItem),n=L.length;
 drill(L,{title:f?f.t:title,again:1,endless:1,each:deckEach,
 end:({missed})=>{save();const bad=[...new Set(missed.map(x=>x.glue))];result(title,`${n-bad.length} of ${n}`,'right the first time.',bad.map(k=>{const {f,x}=GL.get(k);return `<button class="row" data-fam="${f.id}"><span><b>${esc(own(answerOf(x)))}</b><small>${esc(own(x.en))}</small></span></button>`}).join(''),[['Play again',()=>deckRound(deck,f)],['Done',()=>deckMenu(deck)]])}})};
function deckMenu(deck){if(deck=='mundo')return world();enter();const [t,p]=DECKS[deck];screen(`${head(t)}<main class="scroll"><p class="mute">${p}</p>${DATA.decks[deck].map(f=>`<button class="row" data-fam="${f.id}"><span><b>${f.t}</b><small>${esc(f.en)}</small><span class="meter ${famPart(f)==1?'good':''}" style="display:block"><i style="width:${famPart(f)*100}%"></i></span></span></button>`).join('')}</main>${DATA.decks[deck].some(famOpen)?'<footer class="foot"><button class="btn" id="go">Play a mixed round</button></footer>':''}`);if($('go'))$('go').onclick=()=>deckRound(deck)}
const STRONG=['Mild','Rude','Very rude','Fighting words'];
const wordList=W=>`<div>${W.map(w=>`<div class="ex"><b>${es(w.es)}</b> <span class="force" role="img" aria-label="${STRONG[w.s-1]}">${[1,2,3,4].map(i=>`<i class="${i<=w.s?'on':''}"></i>`).join('')}</span><small>${STRONG[w.s-1]}</small><p>${esc(w.m)}</p><p>${es(w.x)}</p><small>${esc(w.xe)}</small><small><b>With:</b> ${esc(w.who)}</small><small><b>Milder:</b> ${esc(w.mild)}</small></div>`).join('')}</div>`;
/* a family's note shows examples only where they give no answer away */
document.addEventListener('click',e=>{const b=e.target.closest('[data-fam]');if(!b)return;const f=FAMS.find(f=>f.id==b.dataset.fam),x=f.x.filter(x=>!x.k&&!x.g).slice(0,4).map(x=>[x.es.replace(/\*/g,''),x.en]);if(!famOpen(f)){(G.rudef=G.rudef||{})[f.id]=1;save()}
 sheet(`${guideHTML({t:f.t,p:f.p,x:f.w?[]:x})}${f.w?wordList(f.w):''}<div class="stick"><button class="btn" id="fam">Practise these</button></div>${closeBtn}`);$('fam').onclick=()=>{closeSheet();deckRound(f.deck,f)}});
/* ---- gossip: a story in the past, told to Doña Lucha ---- */
function gossipMenu(){enter();screen(`${head('Gossip round')}<main class="scroll"><p class="mute">Tell Doña Lucha what happened. She notices every tense.</p>${DATA.gossip.map((g,i)=>`<button class="row" data-g="${i}"><span><b>${g.es}</b><small>${esc(g.en)}</small></span><em>${G.gos?.[g.id]||'New'}</em></button>`).join('')}</main>`);
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>gossip(DATA.gossip[b.dataset.g]))}
const gossip=ep=>play(ep,{store:false,over:(S,ok,all)=>{(G.gos=G.gos||{})[ep.id]=`${ok}/${all}`;save();const e=ok==all?['¡No me digas! Mañana lo sabe toda la cuadra.','No way! By tomorrow the whole block will know.']:ok>=all*.6?['Mmm. Te creo casi todo.','Hmm. I believe almost all of it.']:['Ay, corazón. Me perdí en los tiempos.','Oh, dear. You lost me in the tenses.'];
 result('Gossip round',`${ok} of ${all}`,'verbs right the first time.',`<div class="msg" style="margin-top:10px">${face('LUCHA')}<div><p class="who">Doña Lucha</p><div class="bub">${es(e[0])}</div></div><p class="tr">${e[1]}</p></div>`,[['More gossip',gossipMenu],['Done',goHome]])}});
/* ---- daily revision: what is due, then what is shaky ---- */
const BANK={};
const bank=()=>{for(const k in BANK)delete BANK[k];const add=(es,en,gs,why,top)=>gs.forEach(g=>(BANK[cellOf(g)]??=[]).push({es,en,g:gs,why,top}));
 for(const e of [...[...DATA.eps,...DATA.hoy,...DATA.gato].filter(e=>G.ep[e.id]),...DATA.gossip])e.L.forEach((l,i)=>{if(l.g&&(G.ep[e.id]?.done||e.id[0]=='g'||G.ep[e.id].i>i))add(l.es,own(l.en),l.g,l.why)});
 for(const c of DATA.check)add(c.es,c.en,c.g);for(const w of [...DATA.whatif,...DATA.said])add(w.es,w.en,w.g,null,w.fact)};
const FRAMEOF={pret:v=>VX[v]?.strong||VX[VX[v]?.like]?.strong?'strong':'stem',pres:()=>'pres',cond:()=>'fut',fut:()=>'fut',ps:()=>'ps',is:()=>'is',plup:()=>'plup',isp:()=>'isp'};
function cellItem(k){const [v,t]=k.split('|'),L=BANK[k];if(L&&(Math.random()<.75||!FRAMEOF[t]))return {...pick(L),cell:k};const f=FRAMEOF[t]?.(v);return (f&&framed(f,v))||(L&&{...pick(L),cell:k})||{es:'{x}',en:`${DATA.verbs[v]||v}: ${TN[t][1]}`,g:[{v,t,p:forms(v,t,G.cells[k]?.p??0)[0]?G.cells[k].p??0:1}],lead:TN[t][0],cell:k}}
/* wrong options: words already met, in the revision or in an episode; others only while there are too few */
const others=(k,a,f)=>{const met=v=>G.words[v.k]||G.ep[v.ep]?1:0;return [...new Set([a,...shuffle(DATA.vocab.filter(v=>v.k!=k)).sort((x,y)=>met(y)-met(x)).slice(0,30).map(f)])].slice(0,4)};
function wordItem(k){const w=G.words[k],V=VOC.get(k),x=V?.x||w.x,m=V?.m||w.m,note=`<b>${esc(k)}</b>: ${esc(m)}${V?`<p>${esc(V.n)}</p>`:''}`;
 if(V&&w.b>1){const s=x.match(/\*(.+?)\*/)[1];return {word:k,html:star(esc(x),1),tr:V.xe,o:others(k,s,v=>v.x.match(/\*(.+?)\*/)[1]),right:s,note}}
 return {word:k,html:star(esc(x)),o:others(k,m,v=>v.m),right:m,note,bare:!V}}
const dueGlue=()=>Object.keys(G.glue).filter(k=>GL.has(k)&&(G.rude||GL.get(k).f.deck!='groserias')&&due(G.glue[k]));
const dueN=()=>dueCells().length+dueWords().length+dueGlue().length;
function revise(n=12){bank();const c=shuffle(dueCells()).map(cellItem),w=shuffle(dueWords()).map(wordItem),gl=shuffle(dueGlue()).map(deckItem);let L=shuffle([...c,...w,...gl]).slice(0,n);
 if(L.length<Math.min(8,n)){const more=duelItems(Math.min(8,n)-L.length);L=[...L,...more]}
 drill(L,{title:'Daily revision',hint:pace()<0,again:1,endless:1,each:(it,good)=>{if(it.glue)return deckEach(it,good);if(it.word&&!it.again){const x=G.words[it.word];good?rise(x):lapse(x);save()}},
  end:({missed})=>{G.rev=today();save();const left=dueN(),bad=missed.filter(x=>!x.again).length,s=streak();result('Daily revision',s>1?`${s} days in a row`:'Done for today',`${L.length-bad} of ${L.length} right the first time.`,missRows(missed),left>3?[[`${left} more are due`,()=>revise(n)],['Done',goHome]]:[['Done',goHome]])}})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-guide]');if(b)guideSheet(b.dataset.guide)});

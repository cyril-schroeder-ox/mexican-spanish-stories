/* ---------- playing an episode ----------
   Lines come in beats; a line with a gap waits for the answer. A wrong tense is said out loud and answered in the story, then you try again. */
/* The choices made so far in this story: in this episode, and in the ones before it. @a+!b asks for a without b. */
const epsAt=ep=>ep.st=='o'?G.fonda.ep:G.ep,flagsOf=(ep,S)=>{const old=new Set(epsOf(ep.st).filter(e=>e!=ep).flatMap(e=>epsAt(ep)[e.id]?.fl||[]));return c=>c.split('+').every(x=>x[0]=='!'?!(S.fl.includes(x.slice(1))||old.has(x.slice(1))):S.fl.includes(x)||old.has(x))};
const bubble=(l,o={})=>{if(l.k=='scene')return `<h3 class="scene">${es(l.es)}</h3>`;
 const t=enT(l.en),s=`data-s="${esc(plain(l.es).replace(/\{[^}]+\}/g,'…'))}"`;
 if(l.w=='NAR')return `<div class="nar in" ${s}>${es(l.es)}${t}</div>`;
 if(l.w=='YO')return `<div class="mine in ${o.wrong?'wrong':''}" ${s}><div class="bub">${es(l.es,i=>`<mark>${esc(cap((o.fill||[])[i]||'…',starts(l.es,i)))}</mark>`)}</div>${o.wrong?'':t}</div>`;
 return `<div class="msg in ${o.cont?'cont':''}" ${s}>${face(l.w)}<div><p class="who">${WHO[l.w]||''}</p><div class="bub">${es(l.es)}</div></div>${t}</div>`};
/* act: a script with a game in it (08o-fonda.js) says what its own parts and effects do */
function play(ep,{over,store=true,part=0,act}={}){enter();const P=epsAt(ep),old=P[ep.id];/* a choice that no longer exists: from the start */if(store&&old&&!old.end&&(old.i>ep.L.length||Object.entries(old.pick||{}).some(([k,p])=>!ep.L[k]?.o?.[p])))old.end=1;const S=store?(old&&!old.end?old:P[ep.id]={i:0,fl:[],res:{},pick:{},done:old?.done}):{i:0,fl:[],res:{},pick:{}};
 screen(`${head(ep.es,act?.head)}<div class="bar"><i></i></div><main class="scroll"><div class="log" id="log"></div></main><footer class="foot" id="foot"></footer>`);
 const L=ep.L,log=$('log'),foot=$('foot'),main=app.querySelector('.scroll'),has=flagsOf(ep,S),seen=l=>!l.if||has(l.if);let lastW='',peer={h:'TEO',z:'LUCHA',o:'OFELIA'}[ep.st]||(STORIES[ep.st]||STORIES.t).peer,from=0;
 const down=()=>requestAnimationFrame(()=>main.scrollTo({top:main.scrollHeight,behavior:'instant'}));
 const add=h=>{log.insertAdjacentHTML('beforeend',h);down()};
 const put=(l,o={})=>{if(!l.k||l.k=='line'){o.cont=l.w==lastW;lastW=l.w;if(FACE[l.w]&&l.w!='YO')peer=l.w}else lastW='';add(bubble(l,o))};
 const prog=()=>{app.querySelector('.bar i').style.width=S.i/L.length*100+'%';if(store)save()};
 const next=(t='Continue')=>{foot.innerHTML=`<button class="btn" id="go">${t}</button>`;$('go').onclick=step;down()};
 const ro=new ResizeObserver(down);ro.observe(main);
 function ask(l){foot.innerHTML=`<div class="opts">${l.o.map((o,i)=>`<button class="opt" data-i="${i}">${plain(o.es)}<small hidden>${esc(o.en)}</small></button>`).join('')}</div>${EN}`;down();
  foot.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=l.o[b.dataset.i];S.fl.push(o.flag);if(o.fx)act.fx(o.fx);S.pick[S.i]=+b.dataset.i;put({w:'YO',es:o.es,en:o.en});S.i++;prog();step()})}
 function gap(l){const fill=[],key=S.i;let i=0,miss=0,hinted=false;
  const show=(note='')=>{foot.innerHTML=box(l,i,fill,{note});wire(foot,send,h=>{hinted=true;h.outerHTML=`<span class="mute">${TN[l.g[i].t][0]}</span>`;$('ans').focus({preventScroll:true})});down()};
  const close=(first,why,good)=>{const g=l.g[i],id=key+':'+i;S.res[id]=first?1:0;fill[i]=fill[i]||best(g);
   if(why){const txt=l.why[i];foot.innerHTML=`<div class="say ${good?'ok':'no'}">${why||''}${txt?`<p>${esc(txt)}</p>`:''}</div><button class="btn" id="go">Continue</button>`;$('go').onclick=on;$('go').focus({preventScroll:true});if(i==l.g.length-1)put(l,{fill});down()}
   else{if(i==l.g.length-1)put(l,{fill});on()}};
  const on=()=>{i++;miss=0;hinted=false;if(i<l.g.length)return show();S.i++;prog();step(1)};
  const send=raw=>{const g=l.g[i],j=judge(raw,g);
   if(['ok','alt','tilde'].includes(j.r)){const first=!miss&&!hinted;if(!miss)grade(g,!hinted,'hint');fill[i]=j.r=='tilde'?best(g):tidy(raw);
    return close(first,j.r=='tilde'?`<p>Right, with an accent: <b>${best(g)}</b>.</p>`:j.r=='alt'?`<p>Right. The ${TN[g.t][0]} works too: <b>${best(g)}</b>.</p>`:(miss||hinted)&&l.why[i]?`<p><b>${best(g)}</b>. That's it.</p>`:'',1)}
   if(!miss)grade(g,false,j.r);miss++;const f=[...fill];f[i]=tidy(raw);
   put(l,{fill:f,wrong:1});let re=l.re?.[j.r=='tense'?j.t:j.r=='other'?j.v:j.r=='reg'?j.t:''];if(re){if(re.flag&&!S.fl.includes(re.flag))S.fl.push(re.flag)}
   else if(j.r!='pron'){const R=DATA.react,p=pick(j.r=='tense'&&R[j.t]&&choiceOf(g)=='past'?R[j.t]:R[ep.st]||R.t);const X=esc(tidy(raw));re={w:peer,es:p[0].replace('X',X),en:p[1].replace('X',tidy(raw))}}
   if(re)put(re);
   if(miss>1){fill[i]=best(g);return close(false,`<p>${say(j,raw,g)}</p><p>It is <b>${best(g)}</b>.</p>`)}
   show(`<div class="say no">${say(j,raw,g)}</div>`)};
  show()}
 /* auto: the player just answered, so what follows appears at once. */
 function step(auto){let n=0;for(;;){while(S.i<L.length&&!seen(L[S.i]))S.i++;if(S.i>=L.length)return finish();const l=L[S.i];if(part&&from>=part&&(l.b||l.g||l.k=='ask')){ro.disconnect();foot.innerHTML='<button class="btn" id="go">Stop here for today</button><button class="btn sec" id="on" style="margin-top:8px">Keep playing</button>';$('go').onclick=()=>over(null);$('on').onclick=()=>{part=0;ro.observe(main);step()};return down()}from++;
   if(n&&l.b&&!(l.k=='scene'))return next(l.k=='do'?act.label(l):undefined);
   if(l.k=='do'){if(l.what=='menu'){ro.disconnect();return act.menu(S)}add(act.serve(S));lastW='';S.i++;n++;prog();continue}
   if(l.k=='ask'){if(n)return next();return ask(l)}if(l.g){return gap(l)}put(l);if(l.fx)act.fx(l.fx);S.i++;n++;prog();if(l.k=='scene')n=0}}
 function finish(){S.end=1;const R=Object.values(S.res),ok=R.filter(Boolean).length;if(store){S.done=1;save()}ro.disconnect();foot.innerHTML='<button class="btn" id="go">See how it went</button>';$('go').onclick=()=>over(S,ok,R.length);down()}
 /* pick up where it was left */
 for(let k=0;k<S.i;k++){const l=L[k];if(!seen(l))continue;if(l.k=='do'){add(act.past(l));lastW=''}else if(l.k=='ask')put({w:'YO',...(({es,en})=>({es,en}))(l.o[S.pick[k]||0])});else put(l,{fill:l.g?.map(best)})}
 log.querySelectorAll('.in').forEach(x=>x.classList.remove('in'));prog();step()}
/* the words of an episode that are not in the revision yet */
function newWords(ep,after){const W=DATA.vocab.filter(v=>v.ep==ep.id&&!G.words[v.k]),on=new Set(W.map(v=>v.k));if(!W.length)return after();
  screen(`${head('Words from this episode')}<main class="scroll"><p class="mute">Tap the ones you already know.</p>${W.map(v=>`<button class="row" data-w="${esc(v.k)}" aria-pressed="true"><span><b>${v.k}</b><small>${esc(v.m)}</small></span><em>Learn</em></button>`).join('')}</main><footer class="foot"><button class="btn" id="go"></button></footer>`);
  const lab=()=>$('go').textContent=on.size?`Add ${on.size} to revision`:'Continue';lab();
  app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const k=b.dataset.w,h=on.has(k);h?on.delete(k):on.add(k);b.setAttribute('aria-pressed',!h);b.style.opacity=h?.5:1;b.querySelector('em').textContent=h?'I know it':'Learn';lab()});
  $('go').onclick=()=>{for(const k of on)learnWord(k);after()}}
/* which ending the choices lead to; an episode with several keeps those found */
function ending(ep,S){const has=flagsOf(ep,S),k=Math.max(0,ep.next.findIndex(x=>!x[2]||has(x[2])));if(ep.next.length>1){const E=G.ends=G.ends||{},L=E[ep.id]=E[ep.id]||[];if(!L.includes(k)){L.push(k);save()}}return ep.next[k]}
/* After an episode: the verbs that went wrong, then the words worth keeping. */
function epEnd(ep,S,ok,all){const bad=Object.entries(S.res).filter(x=>!x[1]).map(([k])=>{const [a,b]=k.split(':');return {l:ep.L[a],g:ep.L[a]?.g?.[b]}}).filter(x=>x.g),E=epsOf(ep.st),i=E.indexOf(ep),nx=E[i+1],other=!nx&&Object.keys(STORIES).find(k=>k!=ep.st&&!epsOf(k).every(e=>G.ep[e.id]?.done));
 screen(`${head(ep.es)}<main class="scroll"><h2 style="font-size:32px">${ok} of ${all}</h2><p>verbs right the first time.</p>${bad.length?`<p class="mute" style="margin-top:14px">These come back in your revision.</p>${bad.map(({l,g})=>`<button class="row" data-cell="${cellOf(g)}|${g.p}"><span><b>${best(g)}</b><small>${esc(own(l.en))}</small></span><em>${g.v}</em></button>`).join('')}`:''}</main><footer class="foot"><button class="btn" id="go">Words from this episode</button></footer>`);
 $('go').onclick=()=>newWords(ep,after);
 const end=ending(ep,S),many=ep.next.length>1;
 const after=()=>{screen(`${head(ep.es)}<main class="card"><p class="big">${es(end[0])}</p>${enT(end[1])}${many?`<p style="margin-top:12px">Ending ${G.ends[ep.id].length} of ${ep.next.length} found</p>`:''}</main><footer class="foot">${nx?`<button class="btn" id="go">Play episode ${i+2}<small>${own(nx.es)} · ${esc(nx.en)}</small></button>`:other?`<button class="btn" id="go">Next story<small>${STORIES[other].es}</small></button>`:'<button class="btn" data-home>Done</button>'}</footer>`);if(nx)$('go').onclick=()=>startEp(nx);else if(other)$('go').onclick=()=>{G.story=other;save();goHome()}}}
const startEp=ep=>play(ep,{over:(S,ok,all)=>epEnd(ep,S,ok,all)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(b){const [v,t,p]=b.dataset.cell.split('|');verbSheet(v,t,+p)}});

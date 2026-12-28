/* ---- fix the message: find the wrong verb, then put it right; some messages are fine ---- */
function fixit(){enter();const N=8,seen=G.fix=G.fix||{},key=x=>x.en,rank=x=>Math.random()+(seen[key(x)]??-1),L=DATA.fix.slice().sort((a,b)=>rank(a)-rank(b)),good=L.filter(x=>!x.g).slice(0,1+(Math.random()*2|0)),Q=shuffle([...L.filter(x=>x.g).slice(0,N-good.length),...good]);let n=0,ok=0;const missed=[];
 screen(`${head('Fix the message')}<div class="bar"><i></i></div><main class="card chat" id="card"></main><footer class="foot" id="foot"></footer>`);const card=$('card'),foot=$('foot');
 const next=()=>{app.querySelector('.bar i').style.width=n/N*100+'%';if(n==N){save();return result('Fix the message',`${ok} of ${N}`,ok==N?'Every message went out clean.':'messages right the first time.',missRows(missed),[['More messages',fixit],['Done',goHome]])}
  const it=Q[n],T=it.es.split(/\s+/).map(t=>t.replace(/\{.+\}/,it.bad)).flatMap((t,i)=>[{t,bad:it.es.split(/\s+/)[i].includes('{')}]);
  card.innerHTML=`<p class="mute">You're about to send this. Is a verb wrong?</p><div class="mine"><div class="bub">${T.map((x,i)=>`<button data-i="${i}">${esc(x.t)}</button>`).join(' ')}</div></div>${enT(it.en,'want')}`;
  foot.innerHTML='<button class="btn" id="send">Nothing wrong, send it</button>';
  const done=(right,html)=>{n++;if(right)ok++;seen[key(it)]=right?(seen[key(it)]||0)+1:0;worked();save();foot.innerHTML=`<div class="say ${right?'ok':'no'}">${html}</div><button class="btn" id="go">Continue</button>`;$('go').focus({preventScroll:true});$('go').onclick=next};
  const fine=right=>{card.querySelectorAll('.bub button').forEach(b=>b.disabled=true);done(right,`<p>${esc(it.n)}</p>`)};
  const found=right=>{card.innerHTML=`<p class="mute">${right?'That\'s the one.':'The wrong verb is this one.'} <b class="was">${esc(it.bad)}</b></p>${line(it,0,[])}`;foot.innerHTML=box(it,0,[],{split:1});let clean=right;
   wire(foot,raw=>{const g=it.g[0],j=judge(raw,g),yes=['ok','alt','tilde'].includes(j.r);grade(g,yes&&clean,yes?'hint':j.r);if(!(yes&&clean))missed.push(it);
    card.querySelector('.sent').innerHTML=es(it.es,()=>`<b style="color:var(--${yes?'ok':'bad'})">${cap(yes&&j.r!='tilde'?tidy(raw):best(g),starts(it.es,0))}</b>`);done(yes&&clean,`${yes?j.r=='tilde'?`<p>Right, with an accent: <b>${best(g)}</b>.</p>`:'':`<p>${say(j,raw,g)}</p>`}<p>${esc(it.n)}</p>`)},h=>{clean=false;h.outerHTML=`<span class="mute">${TN[it.g[0].t][0]}</span>`;$('ans').focus({preventScroll:true})})};
  $('send').onclick=()=>it.g?found(false):fine(true);card.querySelectorAll('.bub button').forEach(b=>b.onclick=()=>it.g?found(T[b.dataset.i].bad):fine(false))};
 next()}
/* ---- tabú: up to three clues, and the word they avoid ---- */
const letters=s=>flat(s.toLowerCase()).replace(/[^a-zñ]/g,'');
function tabu(){enter();const N=6,seen=G.tabu=G.tabu||{},Q=shuffle(DATA.tabu).sort((a,b)=>(seen[a.a]??-1)-(seen[b.a]??-1)).slice(0,N);let n=0,pts=0;const rows=[];
 screen(`${head('Tabú')}<div class="bar"><i></i></div><main class="card" id="card"></main><footer class="foot" id="foot"></footer>`);const card=$('card'),foot=$('foot');
 const next=()=>{app.querySelector('.bar i').style.width=n/N*100+'%';if(n==N)return result('Tabú',`${pts} of ${N*3}`,'points. The fewer clues you need, the more a word is worth.',rows.join(''),[['Play again',tabu],['Done',goHome]]);
  const it=Q[n];let c=1,note='';
  const show=()=>{card.innerHTML=`<div class="file">${it.c.slice(0,c).map(x=>`<div class="fact" data-s="${esc(x[0])}"><p class="big">${es(x[0])}</p><button class="en" aria-expanded="false">EN</button><p class="tr" hidden>${esc(x[1])}</p></div>`).join('')}</div><p class="blank" id="live" aria-label="${it.a.length} letters"></p>`;
   foot.innerHTML=`${note}<form class="type" id="form"><input id="ans" lang="es" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="The word"><button aria-label="Send">${ico('send')}</button></form><div class="keys">${[...LET].map(c=>`<button type="button" data-l="${c}">${c}</button>`).join('')}</div><button class="btn sec" id="more" style="margin-top:8px">${c<3?'Next clue':'Show me the word'}</button>`;
   const f=$('ans'),draw=()=>{const s=[...f.value.toLowerCase()];$('live').innerHTML=[...it.a].map((x,i)=>`<i>${esc(s[i]||'')}</i>`).join('')};draw();f.oninput=draw;
   foot.querySelectorAll('[data-l]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{f.setRangeText(b.dataset.l,f.selectionStart,f.selectionEnd,'end');draw()}});
   $('form').onsubmit=e=>{e.preventDefault();const v=tidy(f.value);if(!v)return f.focus();if(letters(v)==letters(it.a))return done(4-c);note=`<div class="say no"><b>${esc(v)}</b> isn't it.${c<3?' Here is another clue.':''}</div>`;c<3?(c++,show()):done(0)};
   $('more').onclick=()=>{note='';c<3?(c++,show()):done(0)};f.focus({preventScroll:true});card.scrollTop=card.scrollHeight};
  const done=p=>{n++;pts+=p;seen[it.a]=p;worked();if(!p)learnWord(it.a,{m:it.m,x:`*${it.a}*`});save();rows.push(`<div class="row"><span><b>${it.a}</b><small>${esc(it.m)}</small></span><em>${p}</em></div>`);
   card.innerHTML=`<p class="big"><b>${es(it.a)}</b></p><p class="mean">${esc(it.m)}</p><div class="file">${it.c.map(x=>`<div class="fact"><p>${es(x[0])}</p><p class="mute">${esc(x[1])}</p></div>`).join('')}</div>`;
   foot.innerHTML=`<div class="say ${p?'ok':'no'}">${p?`${p} ${p>1?'points':'point'}.`:'It goes into your revision.'}</div><button class="btn" id="go">Continue</button>`;$('go').focus({preventScroll:true});$('go').onclick=next};
  show()};
 next()}
/* ---- crossword: put together on the spot from clues and irregular forms; the one you are on is kept ---- */
function weave(W,w,h){/* first word across the middle, every other word has to cross one that is there */
 const g=new Map(),K=(x,y)=>x+','+y,at=(x,y)=>g.get(K(x,y)),P=[];
 const fits=(s,x,y,d)=>{const dx=d?0:1,dy=d?1:0;if(x<0||y<0||x+dx*(s.length-1)>=w||y+dy*(s.length-1)>=h||at(x-dx,y-dy)||at(x+dx*s.length,y+dy*s.length))return 0;let c=0;
  for(let i=0;i<s.length;i++){const a=x+dx*i,b=y+dy*i,o=at(a,b);if(o){if(o!=s[i])return 0;c++}else if(at(a+dy,b+dx)||at(a-dy,b-dx))return 0}return c==s.length?0:c};
 const put=(e,x,y,d)=>{[...e.s].forEach((c,i)=>g.set(K(x+(d?0:i),y+(d?i:0)),c));P.push({...e,x,y,d})};
 put(W[0],(w-W[0].s.length)>>1,h>>1,0);
 for(let pass=0;pass<2;pass++)for(const e of W.slice(1)){if(P.length>=11||P.some(p=>p.s==e.s))continue;let best_=null;for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const d of [0,1]){const c=fits(e.s,x,y,d);if(c&&(!best_||c+Math.random()*.9>best_[3]))best_=[x,y,d,c]}if(best_)put(e,...best_)}
 return P}
function newCross(){const T=shuffle(DATA.tabu).filter(t=>letters(t.a).length<=9).map(t=>{const c=t.c[2];/* the plainest clue: here there is no second one */return {s:letters(t.a),a:t.a,q:c[0],qe:c[1],m:t.m}}),F=domTiles(14).filter(g=>!/ /.test(g.f)).map(g=>({s:letters(g.f),a:g.f,q:`${g.v}: ${PERS[g.p]}, ${TN[g.t][0]}`,qe:`${(DATA.verbs[g.v]||'').split(/[;(]/)[0].trim()} (${TN[g.t][1]})`,g:{v:g.v,t:g.t,p:g.p}})).filter(x=>x.s.length>2&&x.s.length<10);let best_=[];
 for(let i=0;best_.length<(i<40?11:i<400?8:0);i++){const A=shuffle(T).slice(0,14),B=shuffle(F).slice(0,8),first=A.find(x=>x.s.length>5)||A[0],P=weave([first,...shuffle([...A.filter(x=>x!=first),...B]).sort((a,b)=>b.s.length-a.s.length)],9,10);if(P.length>best_.length)best_=P}
 return {P:best_,fill:{},help:[],shown:{}}}
function crossword(){enter();const X=G.cross=G.cross||newCross(),P=X.P,cells=new Map(),nums=new Map();P.forEach((p,k)=>[...p.s].forEach((c,i)=>{const key=(p.x+(p.d?0:i))+','+(p.y+(p.d?i:0)),o=cells.get(key)||{c,w:[]};o.w.push(k);cells.set(key,o)}));
 [...new Set(P.map(p=>p.y*100+p.x))].sort((a,b)=>a-b).forEach((v,i)=>nums.set(v%100+','+(v/100|0),i+1));const xs=[...cells.keys()].map(k=>k.split(',').map(Number)),x0=Math.min(...xs.map(a=>a[0])),y0=Math.min(...xs.map(a=>a[1])),w=Math.max(...xs.map(a=>a[0]))-x0+1,h=Math.max(...xs.map(a=>a[1]))-y0+1;
 const path=k=>[...P[k].s].map((c,i)=>(P[k].x+(P[k].d?0:i))+','+(P[k].y+(P[k].d?i:0))),full=k=>path(k).every(c=>X.fill[c]==cells.get(c).c);let cur=Math.max(0,P.findIndex((p,k)=>!full(k))),pos=0,bad=new Set();
 screen(`${head('Crossword')}<main class="cross" id="card"></main><div class="clue" id="clue"></div><footer class="foot kb" id="foot">${['qwertyuiop','asdfghjklñ','zxcvbnm'].map((r,i)=>`<div>${i==2?'<button data-k="hint" class="wide">Hint</button>':''}${[...r].map(c=>`<button data-k="${c}">${c}</button>`).join('')}${i==2?'<button data-k="del" class="wide" aria-label="Delete">⌫</button>':''}</div>`).join('')}</footer>`);
 const draw=()=>{const S=40,on=path(cur);$('card').innerHTML=`<svg viewBox="0 0 ${w*S+2} ${h*S+2}">${[...cells].map(([k,c])=>{const [x,y]=k.split(',').map(Number),px=(x-x0)*S+1,py=(y-y0)*S+1,done=c.w.some(full);return `<g data-x="${k}" class="${on.includes(k)?'on':''} ${k==on[pos]?'at':''} ${done?'done':''} ${bad.has(k)?'f':''}"><rect x="${px}" y="${py}" width="${S}" height="${S}"/>${nums.has(k)?`<text class="n" x="${px+3}" y="${py+11}">${nums.get(k)}</text>`:''}<text x="${px+S/2}" y="${py+30}" text-anchor="middle">${(X.fill[k]||'').toUpperCase()}</text></g>`}).join('')}</svg>`;
  const p=P[cur];$('clue').innerHTML=`<div class="fact" data-s="${esc(p.q)}"><p><b>${nums.get(p.x+','+p.y)} ${p.d?'down':'across'}</b> ${p.g?esc(p.q):es(p.q)} <span class="mute">${p.s.length}</span></p><button class="en" aria-expanded="${!!X.shown[cur]}">EN</button><p class="tr" ${X.shown[cur]?'':'hidden'}>${esc(p.qe)}</p></div>`};
 $('card').onclick=e=>{/* the cells are smaller than a fingertip: the nearest one counts */const near=g=>{const r=g.getBoundingClientRect();return Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)},g=[...$('card').querySelectorAll('[data-x]')].sort((a,b)=>near(a)-near(b))[0];if(near(g)>44)return;const k=g.dataset.x,W=cells.get(k).w;cur=W.length>1&&W.includes(cur)&&path(cur)[pos]==k?W.find(x=>x!=cur):W.includes(cur)?cur:W[0];pos=path(cur).indexOf(k);draw()};
 $('clue').addEventListener('click',e=>{if(e.target.closest('.en'))X.shown[cur]=!X.shown[cur]},true);
 const move=()=>{const p=path(cur),n=p.findIndex((c,i)=>i>pos&&X.fill[c]!=cells.get(c).c);pos=n>=0?n:Math.max(0,p.findIndex(c=>X.fill[c]!=cells.get(c).c))};
 const settle=was=>{const now=P.map((p,k)=>full(k));now.forEach((f,k)=>{if(f&&!was[k]){worked();const p=P[k];if(p.g)grade(p.g,!X.help.includes(k),'form')}});
  const p=path(cur);if(!now[cur]&&p.every(c=>X.fill[c]))p.forEach(c=>X.fill[c]!=cells.get(c).c&&bad.add(c));
  save();if(now.every(Boolean))return end();if(now[cur]){cur=now.findIndex(f=>!f);pos=0;const q=path(cur),i=q.findIndex(c=>!X.fill[c]);pos=Math.max(0,i)}else if(!bad.size)move();draw()};
 const type=k=>{const p=path(cur),c=p[pos],was=P.map((x,i)=>full(i));if(k=='del'){if(!X.fill[c]&&pos)pos--;const d=p[pos];if(!cells.get(d).w.some(full))delete X.fill[d];bad.clear();save();return draw()}
  if(k=='hint'){const i=X.fill[c]==cells.get(c).c?p.findIndex(q=>X.fill[q]!=cells.get(q).c):pos;pos=i;for(const q of cells.get(p[i]).w)if(!X.help.includes(q))X.help.push(q);X.fill[p[i]]=cells.get(p[i]).c;bad.clear();return settle(was)}
  if(!cells.get(c).w.some(full))X.fill[c]=k;bad.delete(c);if([...bad].length)bad=new Set([...bad].filter(q=>X.fill[q]!=cells.get(q).c));settle(was)};
 $('foot').onclick=e=>{const b=e.target.closest('[data-k]');if(b)type(b.dataset.k)};
 const keys=e=>{if(!$('clue'))return removeEventListener('keydown',keys);if(!$('veil').hidden)return;const k=e.key.toLowerCase();if(k=='backspace')type('del');else if(/^[a-zñ]$/.test(k)&&!e.ctrlKey&&!e.metaKey)type(k)};addEventListener('keydown',keys);
 const end=()=>{delete G.cross;save();const n=P.length-X.help.length;result('Crossword',`${n} of ${P.length}`,'words without a hint.',P.map((p,k)=>p.g?`<button class="row" data-cell="${cellOf(p.g)}|${p.g.p}"><span><b>${p.a}</b><small>${esc(p.q)}</small></span></button>`:`<div class="row"><span><b>${p.a}</b><small>${esc(p.m)}</small></span></div>`).join(''),[['New crossword',crossword],['Done',goHome]])};
 draw()}

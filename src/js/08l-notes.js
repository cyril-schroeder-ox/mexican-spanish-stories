/* ---- notes for two: a line, a missing word, words in order or a question, sent as text and opened in the game of its language ----
   The code itself is described in 05b-note.js. Everything that arrives is shown as plain text. */
const GAME={es:['Spanish','Mexican Spanish Stories','Una nota para ti. Ábrela en Mexican Spanish Stories:','mexican-spanish-stories'],de:['German','Lebenslauf','Eine Nachricht für dich. Öffne sie in Lebenslauf:','german-life'],zh:['Chinese','人生','给你的小纸条，请在人生里打开：','mandarin-city']};
const NKIND={n:'Note',g:'Missing word',o:'Word order',q:'Question'};
const safe=s=>String(s).replace(/[\[\]{}«»|*]/g,''),noteHTML=s=>es(esc(safe(s))).replace(/\n/g,'<br>');
const noteBub=(s,f,mine)=>`<div class="${mine?'mine':'msg note2'}" data-s="${esc(safe(s))}">${mine?'':`<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="var(--pink)"/><path d="M40 62Q12 42 14 28 17 17 28 18q9 1 12 10 3-9 12-10 11-1 14 10 2 14-26 34z" fill="#fff"/></svg><div>${f?`<p class="who">${esc(f)}</p>`:''}`}<div class="bub">${noteHTML(s)}</div>${mine?'':'</div>'}</div>`;
const strip=s=>tidy(s).replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim(),bare=s=>strip(s).normalize('NFD').replace(/\p{M}/gu,'');
function notes(){enter();const L=G.notes=G.notes||[];
 screen(`${head('Notes for two')}<main class="scroll"><textarea id="paste" rows="3" placeholder="Paste a message you were sent" aria-label="A message you were sent"></textarea><button class="btn sec" id="open">Open it</button>${L.map((x,i)=>`<button class="row" data-n="${i}"><span><b>${esc(x.f||NKIND[x.k])}</b><small>${x.k=='n'||x.ok?esc(safe(x.t).slice(0,60)):NKIND[x.k]}</small></span><em>${x.ok?'':'New'}</em></button>`).join('')}</main><footer class="foot"><button class="btn" id="go">Write a note</button></footer>`);
 $('go').onclick=()=>writeNote();$('open').onclick=async()=>{let t=$('paste').value;if(!t.trim())try{t=await navigator.clipboard.readText()}catch{}t.trim()?takeNote(t):$('paste').focus()};
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>readNote(L[b.dataset.n]))}
/* true when the text held a note for this game */
function takeNote(text){const r=NOTE.from(text);
 if(r.error)return void toast({none:'There is no note in this text',broken:'Part of the code is missing. Copy the whole message',newer:'Made by a newer version. Update the app first'}[r.error]);
 if(r.lang!='es')return void toast(`This note is in ${GAME[r.lang][0]}. It opens in ${GAME[r.lang][1]}`);
 const L=G.notes=G.notes||[],k=JSON.stringify(r.note);let x=L.find(y=>{const {ok,...z}=y;return JSON.stringify(z)==k});if(!x){L.unshift(x=r.note);L.length=Math.min(L.length,60);save()}$('toast').classList.remove('on');readNote(x);return true}
function readNote(x){enter();screen(`${head('Notes for two')}<main class="scroll"><div class="log" id="log"></div></main><footer class="foot" id="foot"></footer>`);const foot=$('foot'),put=(h)=>{$('log').insertAdjacentHTML('beforeend',h);const m=app.querySelector('main');m.scrollTop=m.scrollHeight};
 const done=(say='')=>{x.ok=1;worked();save();if(x.m)put(noteBub(x.m,x.f));foot.innerHTML=`${say}<button class="btn" id="go">Write back</button><button class="btn sec" id="end" style="margin-top:8px">Done</button>`;$('go').onclick=()=>writeNote();$('end').onclick=notes};
 if(x.k=='n'){put(noteBub(x.t,x.f));return done()}
 if(x.k=='g'){const a=x.t.match(/\{(.+?)\}/)[1],[l,r]=x.t.split(/\{.+?\}/);let miss=0;put(noteBub(l+'…'+r,x.f));
  const ask=why=>{foot.innerHTML=`${why||''}<form class="type" id="form"><input id="ans" lang="es" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="The missing word"><button aria-label="Send">${ico('send')}</button></form><div class="keys">${[...LET].map(c=>`<button type="button" data-l="${c}">${c}</button>`).join('')}</div><button class="btn sec" id="show" style="margin-top:8px">Show me</button><i id="live" hidden></i>`;
   wire(foot,send,()=>{});$('show').onclick=()=>end(false)},end=ok=>{put(noteBub(l+a+r,'',1));done(ok?'':`<div class="say no">It was <b>${esc(safe(a))}</b>.</div>`)};
  const send=v=>{if(strip(v)==strip(a))return end(true);miss++;const near=bare(v)==bare(a),h=[...safe(a)].slice(0,Math.min(miss-1,2)).join('');ask(`<div class="say no">${near?'Only the accent is off.':`Not <b>${esc(tidy(v))}</b>.${h?` It starts with <b>${esc(h)}</b>.`:''}`}</div>`)};return ask()}
 if(x.k=='o'){const W=x.t.split(/\s+/);let mix=W.map((w,i)=>i);for(let i=0;i<9&&mix.every((a,b)=>a==b);i++)mix=shuffle(mix);let on=[];if(x.f)put(`<p class="mute">${esc(x.f)}</p>`);
  const draw=why=>{foot.innerHTML=`${why||''}<div class="tiles set">${on.map(i=>`<button data-off="${i}">${esc(safe(W[i]))}</button>`).join('')||'<span class="mute">Put the sentence together</span>'}</div><div class="tiles">${mix.map(i=>`<button data-on="${i}" ${on.includes(i)?'disabled':''}>${esc(safe(W[i]))}</button>`).join('')}</div><button class="btn" id="go" ${on.length<W.length?'disabled':''}>Check</button>`;
   foot.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{on.push(+b.dataset.on);draw()});foot.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{on=on.filter(i=>i!=b.dataset.off);draw()});
   $('go').onclick=()=>{const S=on.map(i=>W[i]),k=S.findIndex((w,i)=>w!=W[i]);if(k<0){put(noteBub(x.t,'',1));return done()}on=on.slice(0,k);draw(`<div class="say no">${k?`Right up to <b>${esc(safe(W[k-1]))}</b>.`:'Another word comes first.'}</div>`)}};return draw()}
 put(noteBub(x.t,x.f));const O=shuffle(x.a);foot.innerHTML=`<div class="opts">${O.map((o,i)=>`<button class="opt" data-i="${i}">${esc(safe(o))}</button>`).join('')}</div>`;
 foot.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=O[b.dataset.i];put(noteBub(o,'',1));o==x.a[0]?done():done(`<div class="say no">The answer was <b>${esc(safe(x.a[0]))}</b>.</div>`)})}
function writeNote(){enter();const N=G.note2=G.note2||{to:'de',f:''},d={k:'n',t:'',h:-1};
 const words=()=>N.to=='zh'&&!/\s/.test(d.t.trim())?[...d.t.trim()]:d.t.trim().split(/\s+/).filter(Boolean),glue=()=>N.to=='zh'&&!/\s/.test(d.t.trim())?'':' ',mid=w=>w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
 const seg=(id,L,v)=>`<div class="seg" id="${id}">${L.map(([k,t])=>`<button data-k="${k}" aria-pressed="${k==v}">${t}</button>`).join('')}</div>`,field=(id,v,l,max)=>`<input class="line" id="${id}" value="${esc(v)}" placeholder="${l}" aria-label="${l}" maxlength="${max}" autocomplete="off">`;
 const draw=()=>{const cl=()=>{d.t=$('t').value;N.f=$('f').value.trim()};
  screen(`${head('Write a note')}<main class="scroll compose">${seg('to',Object.entries(GAME).map(([k,x])=>[k,x[0]]),N.to)}${seg('kd',['n','g','o'].map(k=>[k,NKIND[k]]),d.k)}
   <textarea id="t" rows="3" maxlength="300" lang="${N.to}" placeholder="${d.k=='n'?`Your note in ${GAME[N.to][0]}`:`A sentence in ${GAME[N.to][0]}`}" aria-label="Your text">${esc(d.t)}</textarea><div class="tiles" id="hide"></div>${field('f',N.f,'Your name, if you like',20)}</main><footer class="foot"><button class="btn" id="go">Send</button></footer>`);
  const hide=()=>{if(d.k!='g')return;const W=words();if(d.h>=W.length)d.h=-1;$('hide').innerHTML=W.length?`<span class="mute">Tap the word to hide</span>${W.map((w,i)=>`<button data-h="${i}" aria-pressed="${i==d.h}">${esc(w)}</button>`).join('')}`:'';$('hide').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{d.h=+b.dataset.h;hide()})};hide();
  $('t').oninput=()=>{d.t=$('t').value;d.h=-1;hide()};
  $('to').onclick=e=>{const k=e.target.dataset.k;if(k){cl();N.to=k;save();draw()}};$('kd').onclick=e=>{const k=e.target.dataset.k;if(k){cl();d.k=k;draw()}};
  $('go').onclick=()=>{cl();save();const W=words();let t=d.t.trim().replace(/[{}]/g,'');if(!t)return $('t').focus();const o={k:d.k,f:N.f};
   if(d.k=='g'){const x=d.h>=0&&mid(W[d.h]);if(!x||!x[2])return toast('Tap the word to hide');t=W.map((w,i)=>i==d.h?`${x[1]}{${x[2]}}${x[3]}`:w).join(glue())}
   if(d.k=='o'){if(W.length<3)return toast('Use at least three words');t=W.join(' ')}
   const g=GAME[N.to],code=NOTE.make(N.to,{...o,t}),msg=`${g[2]}\nhttps://cyril-schroeder-ox.github.io/${g[3]}/#${code}`;sendNote(msg)}};draw()}
function sendNote(msg){sheet(`<h2>Ready to send</h2><p>The link opens the game with the note in it. Pasting the whole message into Notes for two works as well.</p><textarea id="msg" rows="4" readonly aria-label="The message">${esc(msg)}</textarea><button class="btn" id="share">${navigator.share?'Share':'Copy'}</button>${navigator.share?'<button class="btn sec" id="copy">Copy</button>':''}${closeBtn}`);
 const copy=async()=>{try{await navigator.clipboard.writeText(msg);toast('Copied')}catch{$('msg').select();toast('Select and copy the message')}};
 $('share').onclick=navigator.share?()=>navigator.share({text:msg}).catch(e=>e.name=='AbortError'||copy()):copy;if($('copy'))$('copy').onclick=copy}
/* a link with a note in it opens the note, once */
const hashNote=()=>{if(!/note-(es|de|zh)\d/.test(location.hash))return false;const h=location.hash;let t=h;try{t=decodeURIComponent(h)}catch{}history.replaceState(history.state,'',location.pathname+location.search);return !!takeNote(t)};
addEventListener('hashchange',hashNote);

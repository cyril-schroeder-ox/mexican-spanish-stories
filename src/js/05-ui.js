/* ---------- screens, text you can tap, and the sheet ---------- */
const $=id=>document.getElementById(id),app=$('app');
let leaveScreen=null,hop=null;
const screen=(html,onLeave)=>{hop=null;leaveScreen?.();leaveScreen=onLeave||null;app.innerHTML=html;return app};
const head=(t,extra='')=>`<header class="top"><button class="ic" data-home aria-label="Back">${ico('back')}</button><h2>${t}</h2>${extra}</header>`;
let toastT;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),2200)};
/* English is there for the asking, never before: a button that shows what follows it, or the small print of the answers before it. */
const EN='<button class="en" aria-expanded="false">EN</button>',enT=(s,cls='')=>`${EN}<p class="tr ${cls}" hidden>${esc(own(s))}</p>`;
/* A right answer that has nothing new to show stays green for a moment, then the game goes on by itself; a tap or Enter goes on at once. A word card opened meanwhile is left in peace. */
const flash=(then,ms=550)=>{const f=$('foot'),go=hop=()=>{if(hop!=go)return;hop=null;f.classList.remove('got');then()},wait=()=>{if(hop==go)$('veil').hidden?go():setTimeout(wait,300)};f.classList.add('got');setTimeout(wait,ms)};
/* and where a right answer does come with a note, a tap beside the words and buttons is as good as Continue (the second half of a double tap isn't) */
document.addEventListener('click',e=>{const t=e.target;if(!t.closest?.('#app')||t.closest('w,.top'))return;if(hop){e.stopImmediatePropagation();e.preventDefault();return hop()}
 const b=app.querySelector('.say.ok')&&app.querySelector('.foot #go');
 if(b&&e.detail<2&&!t.closest('button:not(:disabled),a,input,summary')&&getSelection().isCollapsed){e.stopImmediatePropagation();/* the next question is on screen now, and this tap is no answer to it */b.click()}},true);
/* where two things to tap overlap, the one nearest to the finger gets the tap: first the one whose own box is nearer (the EN button answers a little outside of its box), then the one whose middle is */
const nearest=(x,y,L)=>L.map(e=>{const d=[...e.getClientRects()].map(r=>[Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)),Math.hypot(e.matches('g')?r.left+r.width/2-x:0,r.top+r.height/2-y)]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];return [e,...d]}).sort((a,b)=>a[1]-b[1]||a[2]-b[2])[0]?.[0];
document.addEventListener('click',e=>{if(!e.isTrusted||!e.detail)return;const hit=e.target.closest?.('button,w,g[role=button]');if(!hit)return;const L=[...new Set(document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('button,w,g[role=button]')).filter(x=>x&&!x.disabled))].filter(x=>x==hit||!x.contains(hit)&&!hit.contains(x)&&x.closest('#sheet')==hit.closest('#sheet')),n=nearest(e.clientX,e.clientY,L);
 if(n&&n!=hit){e.stopImmediatePropagation();e.preventDefault();n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}))}},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('.en')&&document.activeElement?.id=='ans')e.preventDefault()});
/* «o|a»: the player's own endings. */
const own=s=>s.replace(/«([^«»|]*)\|([^«»]*)»/g,(m,o,a)=>G.g=='a'?a:o);
const VOC=new Map(DATA.vocab.map(v=>[v.k,v]));
const vocabOf=(w,L)=>{for(const k of [w,L?.k,...(L?.v||[]).flatMap(x=>[x.v,x.v+'se'])])if(k&&VOC.has(k))return VOC.get(k);return null};
/* Spanish with every word tappable. [phrase|key] is one unit. fill gives the text of each gap. */
function es(s,fill=()=>''){s=own(s);let i=0;const word=w=>`<w>${w}</w>`,words=t=>t.replace(/&#\d+;|[\p{L}]+/gu,m=>m[0]=='&'?m:word(m));
 return s.split(/(\[[^\]]+\]|\{[^}]+\})/).map(p=>{if(p[0]=='['){const [t,k]=p.slice(1,-1).split('|');return `<w class="key" data-k="${esc(k||t.toLowerCase())}">${t}</w>`}if(p[0]=='{')return fill(i++);return words(p)}).join('')}
const plain=s=>own(s).replace(/\[([^\]|]+)(\|[^\]]+)?\]/g,'$1');
const star=(s,hide)=>s.replace(/\*(.+?)\*/,(m,a)=>hide?`<span class="gap">${hide===1?'&nbsp;':hide}</span>`:`<b>${a}</b>`);
/* While a card is open, the back button is its own (CloseWatcher). Browsers without one get an entry in the history to go back from. */
let backTo=null,watch=null;
const holdBack=()=>{if(!window.CloseWatcher){if(!history.state?.in)history.pushState({in:1},'');return}watch=new CloseWatcher();watch.onclose=()=>{watch=null;closeSheet()}};
function sheet(html,back){$('sheet').innerHTML=html;$('sheet').scrollTop=0;if($('veil').hidden){backTo=document.activeElement;$('veil').hidden=false;holdBack();$('sheet').focus({preventScroll:true})}$('sheet').querySelector('[data-back]')?.addEventListener('click',()=>back())}
const closeSheet=()=>{if($('veil').hidden)return false;$('veil').hidden=true;$('sheet').innerHTML='';watch?.destroy();watch=null;if(backTo?.isConnected&&backTo.tagName!='INPUT')backTo.focus({preventScroll:true});return true};
$('veil').addEventListener('click',e=>{if(e.target==$('veil')||e.target.closest('[data-close]'))closeSheet()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!e.isComposing&&closeSheet())e.preventDefault()});
/* a card also closes with a swipe down, once it is scrolled to its top */
{const el=$('sheet');let y0=null,dy=0;const end=close=>{y0=null;el.style.transform='';if(close)closeSheet();dy=0};
 el.addEventListener('touchstart',e=>{y0=e.touches.length==1&&el.scrollTop<=0&&!e.target.closest('input,textarea')?e.touches[0].clientY:null;dy=0},{passive:true});
 el.addEventListener('touchmove',e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(!dy&&d<8){if(d<-4)y0=null;return}dy=Math.max(1,d);if(e.cancelable)e.preventDefault();el.style.transform=`translateY(${dy}px)`},{passive:false});
 el.addEventListener('touchend',()=>end(dy>70));el.addEventListener('touchcancel',()=>end(false))}
const closeBtn='<button class="btn sec" data-close>Close</button>';
/* A verb's forms in one tense, with buttons for the others. */
const TABS=['pres','pret','imp','fut','cond','ps','is','cmd','perf','plup','isp'];
function verbTable(v,t,p){return `<div class="tabs">${TABS.map(x=>`<button data-v="${v}" data-t="${x}" aria-pressed="${x==t}">${TN[x][0]}</button>`).join('')}</div><p class="mute">${TN[t][1]}</p><table>${PERS.map((n,i)=>{let f=t=='cmd'&&!i?'':form(v,t,i).split('|')[0];return f?`<tr class="${i===p?'on':''}"><td>${n}</td><td>${f}${t=='cmd'&&i==1?` <span class="mute">· no ${form(v,'ps',1)}</span>`:''}</td></tr>`:''}).join('')}</table>`}
function verbSheet(v,t='pres',p=-1){sheet(`<div><h2>${v}</h2><p class="mean">${esc(DATA.verbs[v]||'')}</p></div><div id="vt">${verbTable(v,TABS.includes(t)?t:'pres',p)}</div>${closeBtn}`)}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){const x=$('vt').querySelector('.tabs').scrollLeft;$('vt').innerHTML=verbTable(b.dataset.v,b.dataset.t,-1);$('vt').querySelector('.tabs').scrollLeft=x}});
function wordSheet(w,key,sent){const L=key?null:lookup(w),V=key?VOC.get(key):vocabOf(w.toLowerCase(),L);if(!L&&!V)return;if(L?.name)return sheet(`<h2>${w}</h2><p class="mean">A name.</p>${closeBtn}`);
 const vs=L?.v||[],main=V?.k||L?.k||vs[0]?.v,mean=V?.m||L?.m||DATA.verbs[vs[0]?.v],v0=vs[0];
 const what=[...new Set(vs.map(x=>x.v))].map(v=>`<p>${L.m||V?.k!=v?`<b>${v}</b>${L.m||V?` ${esc(DATA.verbs[v])}`:''}, `:''}${vs.filter(x=>x.v==v).map(x=>x.p<0?(x.t=='inf'?'':TN[x.t][0]):`${TN[x.t][0]} (${PERS[x.p]})`).filter(Boolean).join('; ')||'infinitivo'}${L.pro?` + ${L.pro.join(' + ')}`:''}</p>`).join('');
 const saved=G.words[main];
 sheet(`<div><h2>${esc(key?w:w.toLowerCase())}</h2>${main!=w.toLowerCase()?`<p class="mute">${esc(main)}</p>`:''}<p class="mean">${esc(mean)}</p></div>${what?`<div>${what}</div>`:''}${V?`<div><p>${star(V.x)}</p><p class="mute">${esc(V.xe)}</p></div><p>${esc(V.n)}</p>`:''}${v0?`<details><summary class="mute">Forms of ${v0.v}</summary><div id="vt">${verbTable(v0.v,TABS.includes(v0.t)?v0.t:'pres',v0.p)}</div></details>`:''}<button class="btn" id="keep" ${saved?'disabled style="opacity:.55"':''}>${saved?'In your revision':'Add to revision'}</button>${closeBtn}`);
 if(!saved)$('keep').onclick=()=>{learnWord(main,V?{}:{m:mean,x:sent?sent.replace(w,`*${w}*`):`*${w}*`});$('keep').textContent='In your revision';$('keep').disabled=true;$('keep').style.opacity=.55}}
document.addEventListener('click',e=>{const w=e.target.closest('w');if(w){e.preventDefault();const box=w.closest('[data-s]');wordSheet(w.textContent,w.dataset.k,box?.dataset.s);return}
 const en=e.target.closest('.en');if(en){const O=en.previousElementSibling;if(O?.matches('.opts,.rows')){const on=en.getAttribute('aria-expanded')!='true';O.querySelectorAll('small').forEach(x=>x.hidden=!on);en.setAttribute('aria-expanded',on);return}
  const t=en.nextElementSibling;t.hidden=!t.hidden;en.setAttribute('aria-expanded',!t.hidden);if(!t.hidden)t.scrollIntoView({block:'nearest'});return}
 if(e.target.closest('[data-home]'))history.back()});
/* Android's back button closes the sheet, then the screen. */
let deep=false;const enter=()=>{if(!deep){deep=true;if(!history.state?.in)history.pushState({in:1},'')}};
addEventListener('popstate',()=>{if(closeSheet()){if(deep)history.pushState({in:1},'');return}if(!deep)return;deep=false;TURN=null;home()});
const goHome=()=>{if(deep)history.back();else home()};
const guideHTML=g=>`<h2>${g.t}</h2>${g.p.map(p=>`<p>${esc(p)}</p>`).join('')}<div>${g.x.map(x=>`<div class="ex">${es(x[0])}<small>${esc(x[1])}</small></div>`).join('')}</div>`;
const guideSheet=id=>sheet(guideHTML(DATA.guide.find(g=>g.id==id))+closeBtn);

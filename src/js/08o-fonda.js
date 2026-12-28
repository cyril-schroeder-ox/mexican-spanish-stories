/* ---- your own fonda: ten days of a script (src/data/fonda.txt), each with a menu on the chalkboard, a lunch service, a review and the accounts ----
   What people say in the morning is the forecast: who comes, and what they feel like eating.
   G.fonda {run, d days closed, caja, fama 0 to 100, ep where each day's script stands, m the last menu, w today's service, h one line per day closed} */
const FONDA={days:()=>DATA.fonda,names:{cuchara:'La Cuchara Chueca',quedo:'Aquí Me Quedo',provecho:'Provecho'},kinds:['sopa','guisado','agua'],rent:350,cook:400,min:50,max:130};
const VS={caliente:'fresco',fresco:'caliente',ligero:'llena',llena:'ligero',suave:'picoso',sincarne:'carne'};
const fondaNew=()=>({run:(G.fonda?.run||0)+1,d:0,caja:2000,fama:40,ep:{},h:[]});
const fondaHas=x=>Object.values(G.fonda?.ep||{}).some(e=>e.fl?.includes(x)),fondaName=()=>FONDA.names[Object.keys(FONDA.names).find(fondaHas)]||'Se renta';
const stars=f=>Math.round((1+f/25)*10)/10,money=n=>`${n<0?'−':''}$${Math.abs(n).toLocaleString('en-US')}`,till=()=>`<span class="till">${money(G.fonda.caja)}<small>★ ${stars(G.fonda.fama).toFixed(1)}</small></span>`;
/* how well a menu grants one wish, from 0 to 1 */
function grants(t,M){const n=x=>M.filter(p=>p.t.includes(x)).length;
 if(t=='suave'||t=='sincarne')return n(VS[t])?0:1;
 if(['caliente','fresco','ligero'].includes(t))return Math.max(0,Math.min(1,(n(t)-n(VS[t]))/2));
 return M[1].t.includes(t)?1:n(t)?.5:0}
/* what a day's lunch comes to: pure, so that it can be played through by itself */
function lunch(want,m,{fama,again}){const M=m.p.map(i=>DATA.platos[i]),W=want.filter(w=>w.t!='gente').map(w=>({...w,s:grants(w.t,M)})),sum=W.reduce((a,w)=>a+w.n,0),match=Math.max(0,W.reduce((a,w)=>a+w.n*w.s,0)/sum-(again?.15:0));
 const poor=want.some(w=>w.t=='barato'),feast=want.some(w=>w.t=='fiesta'),fair=80+(fama-40)*.3+(feast?10:0),steep=poor?.022:feast?.008:.0125;
 const people=usual(fama)+want.filter(w=>w.t=='gente').reduce((a,w)=>a+w.n,0),dem=Math.max(3,Math.round(people*(.7+.4*match)*Math.max(.2,Math.min(1.15,1-(m.price-fair)*steep)))),sold=Math.min(dem,m.n);
 return {W,match,dem,sold,left:m.n-sold,away:dem-sold,in:sold*m.price}}
const usual=fama=>Math.round(8+fama*.3);
const dishCost=p=>Math.round(p.cost*(fondaHas('expres')?.8:1)),menuCost=m=>m.p.reduce((a,i)=>a+dishCost(DATA.platos[i]),0);
/* the line a wish came from: the last one on screen before its mark */
const heard=(ep,has)=>ep.want.map(w=>{let i=w.at;while(i>0&&(!ep.L[i].w||ep.L[i].if&&!has(ep.L[i].if)))i--;return {...w,l:ep.L[i]}});
/* the chalkboard */
function chalk(ep,S,back){const F=G.fonda,m=F.m?structuredClone(F.m):{p:[null,null,null],price:80,n:20},has=flagsOf(ep,S),W=heard(ep,has),old=F.h.at(-1)?.p||[],base=usual(F.fama),irene=fondaHas('irene'),extra=ep.want.filter(w=>w.t=='gente').reduce((a,w)=>a+w.n,0);if(F.md!=ep.id){m.p=[null,null,null];F.md=ep.id}
 const keep=()=>{F.m=m;save()};
 screen(`${head('El menú de hoy',till())}<main class="slate"><p class="name">${fondaName()}</p>${FONDA.kinds.map((k,i)=>`<button data-k="${i}"></button>`).join('')}
  <div class="dial"><span>Price</span><button data-d="price-5" aria-label="Lower price">−</button><b id="price"></b><button data-d="price5" aria-label="Higher price">+</button></div><div class="dial"><span>Meals</span><button data-d="n-2" aria-label="Fewer meals">−</button><b id="n"></b><button data-d="n2" aria-label="More meals">+</button></div></main>
  <footer class="foot"><p class="mute" id="sum"></p><div class="pair"><button class="btn sec" id="ears">Clues</button><button class="btn" id="go">Open</button></div></footer>`);
 const paint=()=>{app.querySelectorAll('[data-k]').forEach((b,i)=>{const p=DATA.platos[m.p[i]];b.innerHTML=p?`<b>${p.es}</b><em>${money(dishCost(p))}</em>`:`<b class="none">${FONDA.kinds[i]}…</b>`});$('price').textContent=money(m.price);$('n').textContent=m.n;const full=m.p.every(x=>x!=null);$('go').disabled=!full;
  $('sum').innerHTML=(irene?`Irene expects ${base+extra} people`:`A normal day: ${base} people`)+(full?` · ${m.n} meals cost <b>${money(menuCost(m)*m.n)}</b>`:'')};
 const list=i=>{sheet(`<div class="duo"><h2>${cap(FONDA.kinds[i],1)}</h2><button id="allen" aria-label="English">EN</button></div>${DATA.platos.map((p,j)=>p.k!=FONDA.kinds[i]?'':`<button class="row dish" data-p="${j}" aria-pressed="${m.p[i]==j}"><span><b>${p.es}</b><small>${esc(p.d)}</small><small class="tr" hidden>${cap(p.en,1)}. ${esc(p.de)}</small>${old.includes(j)&&i==1?'<small class="yes">Yesterday’s</small>':''}</span><em>${money(dishCost(p))}</em></button>`).join('')}${closeBtn}`);
  $('allen').onclick=()=>$('sheet').querySelectorAll('.tr').forEach(x=>x.hidden=!x.hidden);$('sheet').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{m.p[i]=+b.dataset.p;keep();closeSheet();paint()})};
 app.querySelectorAll('[data-k]').forEach((b,i)=>b.onclick=()=>list(i));
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const [,k,d]=b.dataset.d.match(/^([a-z]+)(-?\d+)$/);m[k]=k=='price'?Math.max(FONDA.min,Math.min(FONDA.max,m.price+ +d)):Math.max(4,Math.min(90,m.n+ +d));keep();paint()});
 $('ears').onclick=()=>sheet(`<h2>What you heard</h2><div class="log">${[...new Set(W.map(w=>w.l))].map(l=>bubble(l)).join('')}</div>${closeBtn}`);
 $('go').onclick=()=>{F.w={m:structuredClone(m),c:menuCost(m)};S.i++;save();back()};paint()}
const menuCard=m=>`<div class="slate small in">${m.p.map(i=>`<p>${es(DATA.platos[i].es)}</p>`).join('')}<p class="cost">${money(m.price)}</p></div>`;
const man='<path d="M10 2a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9zM2 22q0-9 8-9t8 9z"/>',plate='<path d="M1 15h18l-3 5H4z"/><path d="M4 13q0-7 6-7t6 7z" opacity=".55"/>';
/* who ate, who left hungry, which plates came back; and what became of each thing people said */
function served(r,at=0){const hue=['#d4006a','#ffb81c','#27b4a4','#7d4aa8','#e0703a','#3b7dd8'],fig=(n,c,d)=>Array.from({length:n},(_,i)=>`<svg viewBox="0 0 20 22" class="${c}" style="${c=='ate'?`fill:${hue[(i*7+at)%6]};`:''}animation-delay:${((d+i)*.035).toFixed(2)}s">${c=='left'?plate:man}</svg>`).join('');
 return `<div class="room in"><div class="crowd" aria-hidden="true">${fig(r.sold,'ate',0)}${fig(r.away,'away',r.sold)}${fig(r.left,'left',r.sold)}</div><p><b>${r.sold} ${r.sold==1?'meal':'meals'} sold</b>${r.away?`, ${r.away} ${r.away==1?'person':'people'} turned away`:r.left?`, ${r.left} left over`:', none left over'}.</p>${r.W.map(w=>`<p class="wish ${w.s>.74?'y':w.s<.4?'n':''}">${esc(w.note)}</p>`).join('')}${r.again?'<p class="wish n">The same main dish as yesterday.</p>':''}</div>`}
/* what the script needs from the game */
const fondaAct=(ep,back)=>({head:till(),
 fx(L){for(const [k,n] of L){G.fonda[k]=k=='fama'?Math.max(0,Math.min(100,G.fonda.fama+n)):G.fonda[k]+n;if(k=='caja')G.fonda.x=(G.fonda.x||0)+n}const t=app.querySelector('.till');if(t)t.outerHTML=till()},
 label:l=>l.what=='menu'?'Write the menu':'Open the doors',
 past:l=>l.what=='menu'?menuCard(G.fonda.w.m):served(G.fonda.w.r,G.fonda.d),
 menu:S=>chalk(ep,S,back),
 serve(S){const F=G.fonda,again=F.h.length>0&&F.h.at(-1).p[1]==F.w.m.p[1],r=lunch(heard(ep,flagsOf(ep,S)).map(({l,...w})=>w),F.w.m,{fama:F.fama,again}),n=ep.id.slice(1);r.again=again;F.w.r=r;F.caja+=r.in-F.w.c*F.w.m.n;
  F.fama=Math.max(0,Math.min(100,F.fama+Math.round((r.match-.55)*20)-(r.away>r.dem*.12?3:0)-(fondaHas('expres')?1:0)));
  if(r.match>=.75)S.fl.push('acierto'+n);else if(r.match<.45)S.fl.push('fallo'+n);if(r.away)S.fl.push('lleno'+n);else if(r.left>Math.max(3,F.w.m.n*.12))S.fl.push('sobra'+n);
  this.fx([]);return served(r,F.d)}});
function fondaDay(){const F=G.fonda,ep=DATA.fonda[F.d],E=F.ep[ep.id];
 /* left between the last line and the accounts */
 if(E?.end){enter();const R=Object.values(E.res);return fondaClose(ep,E,R.filter(Boolean).length,R.length)}if(!E)F.ep[ep.id]={i:0,fl:F.fama>=65?['buena'+ep.id.slice(1)]:[],res:{},pick:{}};
 play(ep,{act:fondaAct(ep,fondaDay),over:(S,ok,all)=>fondaClose(ep,S,ok,all)})}
/* the accounts, then the day's words, then tomorrow's first line */
function fondaClose(ep,S,ok,all){const F=G.fonda,w=F.w,memo=fondaHas('memo'),irene=fondaHas('irene');
 if(F.h.length<=F.d){const tips=ok*(memo?20:15),wages=FONDA.cook+(memo?200:irene?300:0),x=F.x||0,cost=w.c*w.m.n;F.caja+=tips-wages-FONDA.rent;F.h.push({p:w.m.p,price:w.m.price,sold:w.r.sold,in:w.r.in,cost,tips,wages,x,net:w.r.in-cost+tips-wages-FONDA.rent+x,ok,all,fama:F.fama});F.x=0;worked();save()}
 const h=F.h[F.d],row=(a,n,s='')=>`<div class="row"><span><b>${es(a)}</b>${s?`<small>${s}</small>`:''}</span><em class="${n<0?'minus':''}">${money(n)}</em></div>`,has=flagsOf(ep,S),k=ep.next.findIndex(x=>!x[2]||has(x[2])),end=ep.next[k],last=F.d==DATA.fonda.length-1;
 screen(`${head('Las cuentas',till())}<main class="scroll">${row('Ventas',h.in,`${h.sold} × ${money(h.price)}`)}${row('Ingredientes',-h.cost)}${row('Sueldos',-h.wages)}${row('Renta y gas',-FONDA.rent)}${row('Propinas',h.tips,`${h.ok} of ${h.all} verbs right the first time`)}${h.x?row('Otros',h.x):''}<div class="row total"><span><b>${es('Total')}</b></span><em class="${h.net<0?'minus':''}">${money(h.net)}</em></div>${F.caja<0?`<p class="mute">${es('Doña Ofelia te prestó dinero. No lo va a mencionar. Diario.')}</p>`:''}</main><footer class="foot"><button class="btn" id="go">Continue</button></footer>`);
 const next=()=>{F.d++;save();last?fondaEnd(end,k,ep):(screen(`${head(ep.es)}<main class="card"><p class="big hook">${es(end[0])}</p>${enT(end[1])}</main><footer class="foot"><button class="btn" id="go">Day ${F.d+1}<small>${DATA.fonda[F.d].es}</small></button><button class="btn sec" data-home style="margin-top:8px">Close for today</button></footer>`),$('go').onclick=fondaDay)};
 $('go').onclick=()=>newWords(ep,next)}
function fondaEnd(end,k,ep){const F=G.fonda;F.end=k;const E=G.ends=G.ends||{},L=E.fonda=E.fonda||[];if(!L.includes(k))L.push(k);const H=G.hi=G.hi||{},best=H.fonda,own=F.caja-(fondaHas('vende')?40000:0);/* the sale is not earned with the menu */if(!(best>=own))H.fonda=own;G.wins++;save();
 screen(`${head(fondaName())}<main class="card"><p class="big hook">${es(end[0])}</p>${enT(end[1])}<p><b>${money(F.caja)}</b> in the till, <b>★ ${stars(F.fama).toFixed(1)}</b>, ${F.h.reduce((a,h)=>a+h.sold,0)} meals.${best>0?` Best till so far: ${money(Math.max(best,own))}.`:''}</p><p class="mute">Ending ${L.length} of ${ep.next.length} found</p></main><footer class="foot"><button class="btn" data-home>Done</button></footer>`)}
/* the front of the house: where things stand, and the days so far */
function fonda(){enter();if(!G.fonda)G.fonda=fondaNew();const F=G.fonda,N=DATA.fonda.length,over=F.d>=N,ep=DATA.fonda[F.d],on=ep&&F.ep[ep.id]?.i;
 screen(`${head('Your own fonda',F.h.length||on?till():'')}<main class="scroll"><div class="front">${fondaArt(fondaName(),F.d)}</div>${F.h.length||on?F.h.map((h,i)=>`<div class="row"><span><b>${i+1}. ${es(DATA.fonda[i].es)}</b><small>${es(DATA.platos[h.p[1]].es)} · ${h.sold} meals</small></span><em class="${h.net<0?'minus':''}">${money(h.net)}</em></div>`).reverse().join(''):'<p style="padding:14px 0">Ten days in Puebla. Work out each menu from what people say, set the price, decide who works for you, and live with it.</p>'}${F.h.length&&!over?'<button class="btn sec" id="anew" style="margin-top:14px">Start again from day 1</button>':''}</main>
  <footer class="foot"><button class="btn" id="go">${over?'Open another fonda':`${on?'Continue day':'Day'} ${F.d+1} of ${N}<small>${ep.es}</small>`}</button></footer>`);
 const anew=()=>{G.fonda=fondaNew();save();fondaDay()};$('go').onclick=over?anew:fondaDay;
 if($('anew'))$('anew').onclick=()=>{sheet(`<h2>Start again?</h2><p>${fondaName()} closes, and you begin on day 1 with ${money(2000)}.</p><button class="btn" id="yes">Start again</button>${closeBtn}`);$('yes').onclick=()=>{closeSheet();anew()}}}
function fondaArt(name,d){const w=name.length>14?25:31,table=(x,c)=>`<path d="M${x} 176h54v6h-54z" fill="#fff0dc"/><path d="M${x+2} 182h50v14q-6 6-12 0q-6 6-13 0q-6 6-13 0q-6 6-12 0z" fill="${c}"/><path d="M${x+12} 196v22M${x+42} 196v22" stroke="#5a2f1a" stroke-width="4"/><path d="M${x+20} 170h14l-2 6h-10z" fill="#3b7dd8"/>`;
 return `<svg viewBox="0 0 400 228" role="img" aria-label="${name}"><path d="M0 0h400v228H0z" fill="#f2a53a"/><path d="M0 0h400v14H0z" fill="#fff0dc"/><path d="M0 14h400v5H0z" fill="#c9702a"/><path d="M0 150h400v68H0z" fill="#2563b0"/>${Array.from({length:20},(_,i)=>`<path d="M${i*20+10} 154l8 8-8 8-8-8zM${i*20+10} 186l8 8-8 8-8-8z" fill="${i%2?'#fff':'#ffd23c'}" opacity=".85"/>`).join('')}<path d="M0 216h400v12H0z" fill="#8a5a4a"/>
 <rect x="34" y="28" width="332" height="50" rx="8" fill="#8f1f3a"/><rect x="39" y="33" width="322" height="40" rx="5" fill="none" stroke="#ffd23c" stroke-width="2"/><text x="200" y="63" text-anchor="middle" font-family="Title,serif" font-size="${w}" fill="#fff6df">${name}</text>
 <path d="M154 218V108q0-14 14-14h64q14 0 14 14v110z" fill="#fff0dc"/><path d="M162 218V112q0-10 10-10h56q10 0 10 10v106z" fill="#3a1d10"/><path d="M162 218V112q0-10 10-10h10v116zM238 218V112q0-10-10-10h-10v116z" fill="#1f7a5b"/><path d="M182 160h36v58h-36z" fill="#ffcf6b" opacity=".35"/><circle cx="200" cy="140" r="11" fill="#ffe9a8"/>
 ${table(40,'#d4006a')}${table(306,'#27b4a4')}<rect x="262" y="92" width="38" height="50" rx="3" fill="#a5703c"/><rect x="266" y="96" width="30" height="42" fill="#20302a"/><path d="M270 104h20M270 112h16M270 120h21M270 129h9" stroke="#f6f1dc" stroke-width="2"/>
 <g transform="translate(100 92)"><path d="M0 0h38v50H0z" fill="#fff0dc"/><path d="M4 4h30v42H4z" fill="#7fc4e8"/><path d="M19 4v42M4 24h30" stroke="#fff0dc" stroke-width="3"/><path d="M-3 50h44v7H-3z" fill="#c4552d"/><path d="M4 50q0-9 5-9t5 9zM16 50q0-12 5-12t5 12z" fill="#2f8a5a"/><circle cx="9" cy="40" r="3.5" fill="#e23b2e"/><circle cx="21" cy="37" r="3.5" fill="#ff5fa8"/></g>
 ${d>4?'<g transform="translate(340 96)"><path d="M0 34q0-26 24-26t24 26z" fill="#e0a04c"/><path d="M-2 34h52v6H-2z" fill="#4f9d4a"/><path d="M0 40h48v7q0 5-5 5H5q-5 0-5-5z" fill="#7a3b1e"/></g>':''}</svg>`}

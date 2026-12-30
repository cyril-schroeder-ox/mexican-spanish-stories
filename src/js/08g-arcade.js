/* ---------- two games against the clock ----------
   Both run on one loop that stops while the page is hidden and while a mistake is being explained. */
function loop(step){let last=0,id=0,run=true;const tick=t=>{if(!run)return;const dt=last?Math.min(50,t-last):0;last=t;if(dt)step(dt/1000*[.85,1,1.12][pace()+1]);id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick);
 return {pause(){run=false;cancelAnimationFrame(id)},go(){if(run)return;run=true;last=0;id=requestAnimationFrame(tick)},stop(){run=false;cancelAnimationFrame(id)}}}
const hearts=n=>`<span class="lives" aria-label="${n} lives left">${[0,1,2].map(i=>`<svg viewBox="0 0 48 48" class="${i<n?'':'off'}"><path d="M24 43Q4 28 5 16 7 6 16 7q6 1 8 7 2-6 8-7 9-1 11 9 1 12-19 27z"/></svg>`).join('')}</span>`;
const hiscore=(k,s)=>{const H=G.hi=G.hi||{},old=H[k]||0;if(s>old)H[k]=s;save();return s>old&&old?`Your best so far. Before it was ${old}.`:s>old?'Your first score to beat.':`Your best is ${old}.`};
/* Both get faster with every right answer and ease off after a mistake, but the end always comes: at full speed nobody reads in peace. */
const easier=n=>Math.max(0,n-5);
/* ---- piñatas: hit the ones whose words call for the subjunctive, let the others come down ---- */
const PINC=['#ff5fa8','#ffc21a','#27b4a4','#ff7a3c','#9b6be0','#2f9bd0'];
const pinSVG=()=>`<svg viewBox="-60 -60 120 108" aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>`<g transform="rotate(${i*360/7})"><path d="M-12-18L0-50 12-18z" fill="${PINC[i%6]}"/><path d="M0-50l-5-8M0-50l5-8" stroke="${PINC[(i+2)%6]}" stroke-width="2.500"/></g>`).join('')}<circle r="25" fill="#fff"/><circle r="21" fill="#ffc21a"/></svg>`;
function pinatas(){enter();let score=0,combo=0,lives=3,wait=.4,n=0,bag=[];const F=[],missed=[];
 screen(`${head('Subjunctive piñatas')}<div class="hud"><b id="score">0</b><span id="combo"></span><span id="lives">${hearts(3)}</span></div><div class="open" id="ask"><b>Hit the ones that call for the subjunctive</b></div><main class="arcade" id="field"></main><footer class="foot" id="foot" hidden></footer>`,()=>L.stop());
 const field=$('field'),foot=$('foot');
 const hud=()=>{$('score').textContent=score;$('combo').textContent=combo>1?`×${Math.min(5,1+(combo/3|0))} · ${combo} in a row`:'';$('lives').innerHTML=hearts(lives)};
 const draw=x=>x.el.style.transform=`translate(${x.x}px,${x.y}px) rotate(${Math.sin(x.t*2.2+x.ph)*5}deg)`;
 const add=()=>{if(!bag.length)bag=shuffle(DATA.triggers);const last=F.at(-1),d=bag.pop(),el=document.createElement('button');el.className='pin';el.dataset.s=d.s;el.innerHTML=`${pinSVG()}<span>${esc(d.es)}</span>`;field.append(el);const W=field.clientWidth-el.offsetWidth;let x;do x=Math.random()*W;while(last&&last.y<130&&W>150&&Math.abs(x-last.x)<W*.38);
  const o={d,el,x,y:-120,t:0,ph:Math.random()*6};el.onpointerdown=e=>{e.preventDefault();hit(o)};el.onclick=()=>hit(o);F.push(o);draw(o)};
 const drop=o=>{F.splice(F.indexOf(o),1);o.el.remove()};
 const burst=o=>{const h=o.el.offsetWidth/2;for(let i=0;i<14;i++){const c=document.createElement('i');c.className='candy';c.style.background=PINC[i%6];field.append(c);const a=Math.random()*6.3,r=60+Math.random()*90;c.animate([{transform:`translate(${o.x+h}px,${o.y+50}px) scale(1)`},{transform:`translate(${o.x+h+Math.cos(a)*r}px,${o.y+50+Math.sin(a)*r+70}px) rotate(300deg) scale(.6)`,opacity:0}],{duration:650,easing:'cubic-bezier(.2,.7,.5,1)'}).onfinish=()=>c.remove()}};
 const hit=o=>{if(!F.includes(o)||over)return;if(o.d.s){combo++;n++;score+=10*Math.min(5,1+(combo/3|0));burst(o);drop(o);worked();hud()}else wrong(o)};
 let over=false;
 const wrong=o=>{lives--;combo=0;n=easier(n);missed.push(o.d);mark('ps',0);L.pause();over=true;o.el.classList.add('f');hud();foot.hidden=false;foot.innerHTML=`<div class="say no"><p><b>${esc(o.d.es)}</b> ${esc(o.d.en)}</p><p>${o.d.s?'This one called for the subjunctive.':'This one takes the indicative.'} ${esc(o.d.n)}</p></div><button class="btn" id="go">${lives?'Go on':'See how it went'}</button>`;
  $('go').onclick=()=>{drop(o);if(!lives)return end();over=false;foot.innerHTML='';foot.hidden=true;L.go()}};
 const step=dt=>{const speed=(field.clientHeight+120)/Math.max(4.800,13-n*.15);wait-=dt;if(wait<=0&&F.length<5){add();wait=Math.max(1.100,3.600-n*.045)}
  for(const o of [...F]){o.t+=dt;o.y+=speed*dt;draw(o);if(o.y>field.clientHeight-105){if(o.d.s)return wrong(o);score+=5;n++;hud();o.el.classList.add('safe');F.splice(F.indexOf(o),1);setTimeout(()=>o.el.remove(),350)}}};
 const end=()=>{L.stop();if(score>50)mark('ps',1);const best_=hiscore('pin',score);result('Subjunctive piñatas',`${score} points`,best_,[...new Set(missed)].map(d=>`<div class="row"><span><b>${esc(d.es)}</b><small>${esc(d.n)}</small></span></div>`).join(''),[['Play again',pinatas],['Done',goHome]])};
 const L=loop(dt=>document.hidden||!$('veil').hidden||step(dt))}
/* ---- the race: a sign over every lane, one of them with the right form ---- */
const COMBI='<svg viewBox="0 0 80 120" aria-hidden="true"><rect x="4" y="22" width="9" height="22" rx="4" fill="#17131c"/><rect x="67" y="22" width="9" height="22" rx="4" fill="#17131c"/><rect x="4" y="82" width="9" height="22" rx="4" fill="#17131c"/><rect x="67" y="82" width="9" height="22" rx="4" fill="#17131c"/><rect x="9" y="6" width="62" height="110" rx="15" fill="#fff0dc"/><path d="M9 60h62v41q0 15-15 15H24q-15 0-15-15z" fill="#e2694f"/><path d="M16 26q24-12 48 0l-4 15q-20-6-40 0z" fill="#2b5b74"/><rect x="18" y="47" width="44" height="50" rx="5" fill="#fff" opacity=".35"/><rect x="22" y="52" width="17" height="21" rx="2" fill="#a5663f"/><rect x="42" y="50" width="16" height="26" rx="2" fill="#1f7a70"/><rect x="24" y="77" width="32" height="13" rx="2" fill="#ffc21a"/><path d="M20 62h42M21 83h38" stroke="#7a4326" stroke-width="2"/><circle cx="19" cy="13" r="4" fill="#ffe08a"/><circle cx="61" cy="13" r="4" fill="#ffe08a"/></svg>';
function race(){enter();let lane=1,score=0,combo=0,lives=3,n=0,y=0,gate=null,road=0,stopd=false;const missed=[],used=[];
 screen(`${head('Combi race')}<div class="hud"><b id="score">0 km</b><span id="combo"></span><span id="lives">${hearts(3)}</span></div><div class="open" id="ask"></div><main class="road" id="field"><div class="lanes"></div><div class="van" id="van">${COMBI}</div></main><footer class="foot" id="foot" hidden></footer>`,()=>{L.stop();removeEventListener('keydown',keys)});
 const field=$('field'),foot=$('foot'),van=$('van'),hud=()=>{$('score').textContent=score+' km';$('combo').textContent=combo>1?combo+' in a row':'';$('lives').innerHTML=hearts(lives)};
 const steer=l=>{lane=Math.max(0,Math.min(2,l));van.style.left=`${7+(lane*2+1)/6*86}%`};
 const next=()=>{let it,k=0;do it=framed(weigh(DS));while((!it||used.slice(-12).includes(it.g[0].v+it.g[0].t))&&k++<60);const g=it.g[0],A=answers(g),right=A[0];used.push(g.v+g.t);
  const o=new Set(),reg=asRegular(g.v,g.t,g.p)[0],add=f=>{if(f&&!A.includes(f))o.add(f)};if(reg?.length>2&&flat(reg)!=flat(right)&&Math.random()<.6)add(reg);for(const f of shuffle([...[0,1,2,3,4].filter(p=>p!=g.p).map(p=>form(g.v,g.t,p).split('|')[0]),...['pres','pret','imp','ps','is','cond'].filter(t=>t!=g.t).map(t=>form(g.v,t,g.p).split('|')[0])]))if(o.size<2)add(f);
  const O=shuffle([right,...o]),el=document.createElement('div');el.className='gate';el.innerHTML=O.map(f=>`<span data-r="${f==right?1:0}">${f}</span>`).join('');field.append(el);y=-70;gate={g,O,right,el,it};
  $('ask').innerHTML=`<b>${g.v}</b>${EN}<em class="tr" hidden>${esc((DATA.verbs[g.v]||'').split(/[;(]/)[0])}</em><span>${PERS[g.p].split(' / usted')[0]} · ${TN[g.t][0].replace(/^(presente|imperfecto|pluscuamperfecto|perfecto) de subjuntivo$/,'subjuntivo, $1')}</span>`};
 const step=dt=>{const H=field.clientHeight,secs=Math.max(3.400,9.500-n*.2),v=(H-60)/secs;road=(road+v*1.6*dt)%80;field.style.setProperty('--y',road+'px');y+=v*dt;gate.el.style.transform=`translateY(${y}px)`;if(y>H-150)pass()};
 const pass=()=>{const G_=gate,f=G_.O[lane],ok=f==G_.right;grade(G_.g,ok,ok?'':readAs(G_.g.v,f).some(r=>r[0]!=G_.g.t)?'tense':'form');if(ok){n++;combo++;score+=5+Math.min(10,combo);hud();const el=G_.el;el.children[lane].classList.add('r');setTimeout(()=>el.remove(),900);return next()}
  lives--;combo=0;n=easier(n);missed.push({g:[G_.g],en:G_.it.en});hud();L.pause();stopd=true;van.classList.add('bump');G_.el.children[lane].classList.add('f');G_.el.children[G_.O.indexOf(G_.right)].classList.add('r');
  foot.hidden=false;foot.innerHTML=`<div class="say no"><p>${say(judge(f,G_.g),f,G_.g)}</p><p>It is <b>${G_.right}</b>.</p></div><button class="btn" id="go">${lives?'Drive on':'See how it went'}</button>`;
  $('go').onclick=()=>{van.classList.remove('bump');G_.el.remove();foot.hidden=true;foot.innerHTML='';if(!lives)return end();stopd=false;next();L.go()}};
 const end=()=>{L.stop();result('Combi race',`${score} km`,hiscore('race',score),missRows(missed),[['Race again',race],['Done',goHome]])};
 field.onpointerdown=e=>{if(stopd)return;const r=field.getBoundingClientRect();steer((e.clientX-r.left)/r.width*3|0)};
 const keys=e=>{if(stopd)return;if(e.key=='ArrowLeft')steer(lane-1);if(e.key=='ArrowRight')steer(lane+1)};addEventListener('keydown',keys);
 steer(1);next();const L=loop(dt=>document.hidden||!$('veil').hidden||step(dt))}

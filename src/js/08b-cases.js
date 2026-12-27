/* ---- contradictions: the facts of a case, and four statements, one of them impossible ---- */
function lies(){enter();const seen=G.lies=G.lies||{},Q=shuffle(DATA.lies).sort((a,b)=>(seen[a.t]??-1)-(seen[b.t]??-1)).slice(0,5),N=Q.length;let n=0,ok=0;
 screen(`${head('Contradictions')}<div class="bar"><i></i></div><main class="card case" id="card"></main><footer class="foot" id="foot"></footer>`);
 const next=()=>{app.querySelector('.bar i').style.width=n/N*100+'%';if(n==N)return result('Contradictions',`${ok} of ${N}`,ok==N?'cases closed. The commander nods.':'cases closed. The commander has kept the files open.','',[['More cases',lies],['Done',goHome]]);
  const c=Q[n],O=shuffle(c.s.map((x,i)=>({es:x[0],en:x[1],i}))),line=(es_,en,cls='')=>`<div class="fact ${cls}" data-s="${esc(es_)}"><p>${es(es_)}</p><button class="en" aria-expanded="false">EN</button><p class="tr" hidden>${esc(en)}</p></div>`;
  $('card').innerHTML=`<h2>${es(c.t)}</h2><div class="file">${c.f.map(f=>line(...f)).join('')}</div><p class="mute">Which statement can't be true?</p>`;$('card').scrollTop=0;
  $('foot').innerHTML=`<div class="opts">${O.map((x,i)=>`<button class="opt" data-i="${i}">${esc(x.es)}<small hidden>${esc(x.en)}</small></button>`).join('')}</div><button class="en" id="all">EN</button>`;
  $('all').onclick=()=>{const h=$('foot').querySelector('small').hidden;$('foot').querySelectorAll('small').forEach(x=>x.hidden=!h)};
  $('foot').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const good=O[b.dataset.i].i==c.a;n++;if(good)ok++;seen[c.t]=good?(seen[c.t]||0)+1:0;worked();save();
   $('foot').innerHTML=`<div class="opts">${O.filter((x,i)=>x.i==c.a||i==b.dataset.i).map(x=>`<div class="opt ${x.i==c.a?'r':'f'}" data-s="${esc(x.es)}">${es(x.es)}<small>${esc(x.en)}</small></div>`).join('')}</div><div class="say ${good?'ok':'no'}" style="margin-top:9px">${esc(c.n)}</div><button class="btn" id="go">Continue</button>`;$('go').onclick=next})};
 next()}
/* ---- ask the way: a town of corners, directions to one of them ---- */
const TOWN={W:5,H:6,S:72,M:46};
const PIN={church:'<path d="M4 26V14l10-8 10 8v12z" fill="#fff0dc"/><path d="M14 0v8M11 3h6" stroke="#4a2230" stroke-width="2"/><path d="M11 26v-6a3 3 0 0 1 6 0v6z" fill="#b94a26"/>',cross:'<path d="M10 3h8v7h7v8h-7v7h-8v-7H3v-8h7z" fill="#13a06a"/>',light:'<rect x="8" y="1" width="12" height="26" rx="5" fill="#2b1a1e"/><circle cx="14" cy="7" r="3" fill="#ff5a4a"/><circle cx="14" cy="14" r="3" fill="#ffd23c"/><circle cx="14" cy="21" r="3" fill="#4bd08a"/>',
 fountain:'<ellipse cx="14" cy="21" rx="12" ry="5" fill="#fff0dc"/><ellipse cx="14" cy="20" rx="9" ry="3" fill="#19a7b5"/><path d="M14 20V8M14 8q-7-6-8 4M14 8q7-6 8 4" stroke="#19a7b5" stroke-width="2.4" fill="none"/>',tree:'<path d="M12 27v-9h4v9z" fill="#7a4a2a"/><circle cx="14" cy="11" r="10" fill="#1f7a4b"/><circle cx="9" cy="14" r="5" fill="#2f9a62"/>',
 pump:'<rect x="4" y="3" width="14" height="24" rx="2" fill="#c4362a"/><rect x="7" y="6" width="8" height="7" fill="#fff0dc"/><path d="M18 10h4v11q0 3 3 2V9l-4-4" stroke="#2b1a1e" stroke-width="2" fill="none"/>',stall:'<path d="M3 13h22v13H3z" fill="#b97a45"/><path d="M1 4h26l1 9H0z" fill="#fff"/><path d="M1 4h5l-1 9H0zM11 4h6v9h-6zM22 4h5l1 9h-6z" fill="#d4306f"/>'};
const VX4=[[0,-1],[1,0],[0,1],[-1,0]];
/* A route: a few legs with a turn between them, and the words for it. The words must lead to one corner only. */
function route(turns){const {W,H}=TOWN,R=DATA.streets,inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
 for(let tries=0;tries<500;tries++){let x=1+(Math.random()*(W-2)|0),y=H-1,d=0;if(Math.random()<.4){x=0;y=1+(Math.random()*(H-2)|0);d=1}
  const start={x,y,d},P=[[x,y]],pins={},free=new Set(R.place.map((p,i)=>i)),you=Math.random()<.5?0:1,say=[],used=new Set([x+','+y]);let bad=false;
  const put=(r,o={})=>say.push([you,2].map(i=>r[i].replace('{n}',i==2?`${o.n} block${o.n>1?'s':''}`:o.n==1?'una cuadra':`${['','','dos','tres','cuatro'][o.n]} cuadras`).replace('{p}',o.p?.[i==2?1:0]||'').replace(/\ba el /g,'al ')));
  for(let l=0;l<=turns&&!bad;l++){let room=0;while(inside(x+VX4[d][0]*(room+1),y+VX4[d][1]*(room+1)))room++;if(!room){bad=true;break}const n=1+(Math.random()*Math.min(4,room)|0),cells=[];for(let i=1;i<=n;i++)cells.push([x+VX4[d][0]*i,y+VX4[d][1]*i]);
   if(cells.some(c=>used.has(c+''))){bad=true;break}cells.forEach(c=>used.add(c+''));P.push(...cells);[x,y]=cells.at(-1);
   const how=Math.random(),old=pins[x+','+y];
   if(l==turns&&turns>1&&room>n&&n<4&&free.size&&how<.4&&!used.has([x+VX4[d][0],y+VX4[d][1]]+'')){const i=pick([...free]);free.delete(i);pins[[x+VX4[d][0],y+VX4[d][1]]]=i;put(R.go[0].map(s=>s.replace(' {n}','')));put(pick(R.back),{p:R.place[i]})}
   else if(n==room&&n>1&&how<.55)put(pick(R.wall));
   else if(how<.8&&(old!=null||free.size)){const i=old??pick([...free]);free.delete(i);pins[x+','+y]=i;put(pick(R.until),{p:R.place[i]})}
   else put(pick(R.go),{n});
   if(l<turns){const right=Math.random()<.5;put(pick(right?R.right:R.left));d=(d+(right?1:3))%4}}
  if(bad)continue;put(pick(R.end));
  /* a few more landmarks, off the route */
  for(const i of shuffle([...free]).slice(0,3)){const c=[Math.random()*W|0,Math.random()*H|0]+'';if(!used.has(c)&&pins[c]==null)pins[c]=i}
  return {start,P,pins,say,end:[x,y]}}
 return route(1)}
function town(r){const {W,H,S,M}=TOWN,X=i=>M+i*S,w=M*2+(W-1)*S,h=M*2+(H-1)*S;let b='',dots='',pins='';
 for(let i=-1;i<W;i++)for(let j=-1;j<H;j++)b+=`<rect x="${X(i)+10}" y="${X(j)+10}" width="${S-20}" height="${S-20}" rx="7" fill="var(--b${(i*3+j*5+20)%3})"/>`;
 for(const [c,i] of Object.entries(r.pins)){const [x,y]=c.split(',').map(Number),px=X(x)+13,py=X(y)-41;pins+=`<g transform="translate(${px} ${py})"><rect x="-2" y="-2" width="32" height="32" rx="7" fill="#fff"/>${PIN[DATA.streets.place[i][2]]}</g>`}
 for(let i=0;i<W;i++)for(let j=0;j<H;j++)if(i!=r.start.x||j!=r.start.y)dots+=`<g class="dot" data-c="${i},${j}" role="button" aria-label="Corner ${i+1}, ${j+1}"><rect x="${X(i)-S/2}" y="${X(j)-S/2}" width="${S}" height="${S}" fill="transparent"/><circle cx="${X(i)}" cy="${X(j)}" r="7"/></g>`;
 const s=r.start;return `<svg class="town" id="town" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="var(--street)"/>${b}<path id="way" fill="none"/>${dots}<g style="pointer-events:none">${pins}<g transform="translate(${X(s.x)} ${X(s.y)}) rotate(${s.d*90})"><circle r="17" fill="var(--pink)"/><path d="M0-10l8 15-8-4-8 4z" fill="#fff"/></g></g></svg>`}
function streets(){enter();const N=6;let n=0,ok=0;
 screen(`${head('Ask the way')}<div class="bar"><i></i></div><main class="map" id="card"></main><footer class="foot way" id="foot"></footer>`);
 const next=()=>{app.querySelector('.bar i').style.width=n/N*100+'%';if(n==N)return result('Ask the way',`${ok} of ${N}`,ok==N?'You got there every time.':'places found.','',[['Ask again',streets],['Done',goHome]]);
  const r=route([1,1,2,2,3,3][n]),w=pick(['SEÑOR','SEÑORA','NIÑA','CHUY','DESPACHADOR']),txt=r.say.map(x=>x[0]).join(' ');
  $('card').innerHTML=town(r);$('foot').innerHTML=`${bubble({w,es:txt,en:r.say.map(x=>x[1]).join(' ')})}<p class="mute" id="ask">Tap the corner where you end up.</p>`;
  $('town').querySelectorAll('.dot').forEach(g=>g.onclick=()=>{if($('go'))return;const good=g.dataset.c==r.end+'',at=c=>$('town').querySelector(`[data-c="${c}"]`);n++;if(good)ok++;worked();save();
   $('way').setAttribute('d','M'+r.P.map(([x,y])=>`${TOWN.M+x*TOWN.S} ${TOWN.M+y*TOWN.S}`).join('L'));if(!good)g.classList.add('f');at(r.end+'').classList.add('r');
   $('ask').outerHTML=`<div class="say ${good?'ok':'no'}" style="margin-top:8px">${good?'You found it.':'Not that corner. Follow the line.'}</div><button class="btn" id="go">Continue</button>`;$('go').onclick=next})};
 next()}

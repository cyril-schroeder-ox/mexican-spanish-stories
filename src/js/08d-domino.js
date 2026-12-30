/* ---- verb dominoes ----
   A tile has a form on the left and a verb, person and tense on the right. The next tile is the one whose form answers the open end.
   You and the other player take turns; when they have to pass, their tile is yours to play. */
const DOMT=['pres','pret','fut','ps','is','cond'],PSHORT=['yo','tú','él / ella','nosotros','ellos'];
function domTiles(n){const all=shuffle(DUEL.map(x=>x[0]).filter((v,i,a)=>a.indexOf(v)==i)).flatMap(v=>DOMT.flatMap(t=>[0,1,2,3,4].map(p=>({v,t,p}))).filter(g=>odd(g.v,g.t,g.p)&&(formOf(g)||choiceOf(g)))),used=new Set(),O=[];
 const add=g=>{const f=forms(g.v,g.t,g.p)[0];if(used.has(f))return;used.add(f);O.push({...g,f})};
 /* what is due comes first, then two or three forms of the same verb, so that the verb alone doesn't give the tile away */
 for(const k of shuffle(dueCells()).slice(0,4)){const [v,t]=k.split('|');if(DOMT.includes(t))add({v,t,p:G.cells[k].p??0})}
 for(const v of shuffle([...new Set(all.map(g=>g.v))])){if(O.length>=n)break;for(const g of shuffle(all.filter(g=>g.v==v)).slice(0,3))if(O.length<n)add(g)}
 return O}
function domino(){enter();const foe=pick(story().foes),N=11,T=domTiles(N+2),C=shuffle(T.slice(0,N)),spare=T.slice(N),chain=[];let i=0,me=0,her=0,miss=0,mine=true,note='',live=true;const missed=[];
 const tile=(g,nx)=>({g,nx});let hand=[...C.flatMap((g,k)=>k%2==0?[tile(g,C[k+1])]:[]),...spare.map((g,k)=>tile(g,C[(k*3+4)%N]))];hand=shuffle(hand);
 const half=g=>g?`<span><b>${g.v}</b><small>${PSHORT[g.p]} · ${TN[g.t][0].replace('presente de subjuntivo','subj. pres.').replace('imperfecto de subjuntivo','subj. imp.').replace('condicional','cond.')}</small></span>`:'<span><b>★</b></span>';
 const face_=(f,nx,cls='',tag='div',at='')=>`<${tag} class="dom ${f.length+(nx?.g||nx)?.v?.length>8?'long':''} ${f.length>10?'xl':''} ${cls}" ${at}><span><b>${f}</b></span>${half(nx)}</${tag}>`;
 screen(`${head('Verb dominoes')}<div class="bar"><i></i></div><main class="table" id="card"></main><footer class="foot" id="foot"></footer>`,()=>{live=false});
 const draw=()=>{const g=C[i];app.querySelector('.bar i').style.width=i/N*100+'%';
  $('card').innerHTML=`<div class="duel"><div>${face('YO')}<br>You</div><strong>${me} : ${her}</strong><div>${face(foe)}<br>${WHO[foe]}</div></div><div class="chain">${face_('★',C[0])}${chain.map(c=>face_(c.g.f,c.nx,c.her?'her':'')).join('')}</div>${g?`<div class="open"><b>${g.v}</b><em>${esc((DATA.verbs[g.v]||'').split(/[;,(]/)[0])}</em><span>${PERS[g.p]} · ${TN[g.t][0]}</span></div>`:''}`;
  const ch=$('card').querySelector('.chain');ch.scrollTop=ch.scrollHeight;
  $('foot').innerHTML=`${note?`<div class="say ${note[0]}">${note[1]}</div>`:''}<div class="hand">${hand.map((t,k)=>face_(t.g.f,t.nx,t.no?'no':miss>1&&t.g==g?'yes':'','button',`data-t="${k}" ${mine?'':'disabled'}`)).join('')}</div>`;
  $('foot').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>play(+b.dataset.t))};
 const put=(t,by)=>{chain.push({...t,her:by});i++;miss=0;hand.forEach(x=>x.no=0)};
 const play=k=>{const t=hand[k],g=C[i];if(!mine||t.no)return;
  if(t.g==g){if(!miss){me++;grade(g,true)}note=['ok',`<b>${g.f}</b>: ${esc((DATA.verbs[g.v]||'').split(/[;(]/)[0])}, ${PSHORT[g.p]}, ${TN[g.t][0]}.`];hand.splice(k,1);put(t,false);return turn()}
  if(!miss){grade(g,false,t.g.v==g.v&&t.g.t!=g.t?'tense':'form');her++;missed.push({g:[g],en:`${PERS[g.p]}, ${TN[g.t][0]}`})}miss++;t.no=1;note=['no',`<b>${t.g.f}</b> is ${t.g.v}: ${PSHORT[t.g.p]}, ${TN[t.g.t][0]}.`];draw()};
 const turn=()=>{if(i>=N){mine=false;draw();$('foot').insertAdjacentHTML('beforeend','<button class="btn" id="go" style="margin-top:8px">See how it went</button>');$('go').onclick=end;$('go').scrollIntoView({block:'nearest'});return}const g=C[i],have=hand.some(t=>t.g==g);mine=have;draw();if(!have)setTimeout(()=>{if(!live)return;const t=tile(g,C[i+1]);
   if(Math.random()<.25){hand.unshift(t);note=[note?.[0]||'ok',`${note?`${note[1]}<br>`:''}${WHO[foe]}: <b>¡Paso!</b> The tile is yours.`]}else{her++;put(t,true)}turn()},1100)};
 const end=()=>{if(me>her)G.wins++;save();result('Verb dominoes',me>her?'You win':me==her?'A draw':`${WHO[foe]} wins`,`${me} to ${her}.`,missRows(missed),[['Play again',domino],['Done',goHome]])};
 turn()}

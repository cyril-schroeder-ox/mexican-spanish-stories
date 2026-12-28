/* ---- radio novela: you write the next line of a play. Several tenses are right, and each one sends the plot another way ----
   A play is a list of steps: {k:'line'} spoken, {k:'turn'} with its branches b:[{t,fl,en,n,L}]. Endings are picked by the flags collected. */
function radio(){enter();const D=DATA.radio,E=G.radio=G.radio||{};
 screen(`${head('Radio novela')}<main class="scroll"><div class="rows">${D.map((d,i)=>`<button class="row" data-r="${i}"><span><b>${d.es}</b><small hidden>${esc(d.en)}</small></span><em>${(E[d.id]||[]).length} / ${d.ends.length}</em></button>`).join('')}</div>${EN}</main><footer class="foot"><button class="btn" id="go">On air</button></footer>`);
 const next=D.reduce((a,d,i)=>(E[d.id]||[]).length<(E[D[a].id]||[]).length?i:a,0);$('go').onclick=()=>onAir(D[next]);app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>onAir(D[b.dataset.r]))}
function onAir(d){enter();const fl=[],E=G.radio[d.id]=G.radio[d.id]||[];let i=0,last='';
 screen(`${head(d.es)}<div class="bar"><i></i></div><main class="scroll"><div class="log" id="log"></div></main><footer class="foot" id="foot"></footer>`);
 const foot=$('foot'),main=app.querySelector('.scroll'),down=()=>requestAnimationFrame(()=>main.scrollTo({top:main.scrollHeight,behavior:'instant'}));new ResizeObserver(down).observe(main);
 const put=l=>{$('log').insertAdjacentHTML('beforeend',bubble(l,{cont:l.w==last}));last=l.w;down()};
 const cont=(f,h='',t='Continue')=>{foot.innerHTML=`${h}<button class="btn" id="go">${t}</button>`;$('go').onclick=f;$('go').focus({preventScroll:true});down()};
 const run=()=>{app.querySelector('.bar i').style.width=i/d.S.length*100+'%';let said=false;while(i<d.S.length&&d.S[i].k=='line'){put(d.S[i++]);said=true}if(i>=d.S.length)return said?cont(end):end();said?cont(()=>turn(d.S[i])):turn(d.S[i])};
 const names=s=>[...new Set(s.b.flatMap(b=>b.t))].map(t=>TN[t][0]);
 /* every tense offered is a good one; what was typed decides which */
 const turn=s=>{let miss=0;const all=s.b.flatMap(b=>b.g.map(g=>({b,g})));
  const show=(why='',val='')=>{foot.innerHTML=box(s,0,[],{hint:false,note:`${why&&`<div class="say no">${why}</div>`}<p class="mute">${s.w=='NAR'?'':WHO[s.w]+': '}${names(s).join(' / ')}</p>`});wire(foot,send,()=>{});down()};
  const send=raw=>{const J=all.map(x=>({...x,j:judge(raw,x.g)})),hit=J.find(x=>x.j.r=='ok')||J.find(x=>x.j.r=='tilde');
   if(hit){if(!miss)grade(hit.g,true,'ok');worked();save();return go(hit.b,hit.j.r=='tilde'?`<p>${say(hit.j,raw,hit.g)}</p>`:'',hit.g)}
   const near=J.find(x=>!['tense','form'].includes(x.j.r))||J.find(x=>x.j.r=='tense')||J[0];if(!miss)grade(near.g,false,near.j.r);miss++;save();
   const f=miss>1?` ${s.b.map(b=>`<b>${best(b.g[0])}</b> (${TN[b.g[0].t][0]})`).join(' or ')}.`:'';show(`<p>${near.j.r=='tense'?`<b>${esc(tidy(raw))}</b> is the ${TN[near.j.t][0]}. This line wants ${names(s).join(' or ')}.`:say(near.j,raw,near.g)}${f}</p>`)};
  const go=(b,why,g)=>{if(b.fl)fl.push(b.fl);i++;put({w:s.w,es:s.es.replace(/\{[^}]+\}/,cap(best(g),starts(s.es,0))),en:b.en});
   cont(()=>{b.L.forEach(put);cont(run)},`<div class="say ok">${why}${esc(b.n)}</div>`)};
  show()};
 const end=()=>{const k=d.ends.findIndex(e=>!e.if||e.if.every(f=>fl.includes(f))),e=d.ends[k],first=!E.includes(k);if(first)E.push(k);G.wins++;save();
  result(d.es,e.es,E.length==d.ends.length?`You have written all ${d.ends.length} endings.`:`Ending ${E.length} of ${d.ends.length}. Other tenses lead to the others.`,`<div class="log">${e.L.map(l=>bubble(l)).join('')}</div>`,[['Write it again',()=>onAir(d)],['Done',radio]])};
 run()}

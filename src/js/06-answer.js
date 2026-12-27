/* ---------- typing a verb, and understanding what was typed ---------- */
const tidy=s=>s.toLowerCase().normalize('NFC').replace(/[.,;:!?¡¿"«»]/g,'').trim().replace(/\s+/g,' ');
const answers=g=>g.ans||[...forms(g.v,g.t,g.p),...(g.t=='condp'?forms(g.v,'isp',g.p):[])];
const best=g=>answers(g)[0];
/* What was typed, seen from the right answer.
   ok · alt (another good tense) · tilde (only the accent is off) · tense · person · regular (trají) · verb · form */
function judge(raw,g){const s=tidy(raw),A=answers(g);if(A.includes(s))return {r:'ok'};
 const R=readAs(g.v,s),al=R.find(x=>g.alt?.includes(x[0])&&x[1]!=g.p);if(g.alt?.some(t=>forms(g.v,t,g.p).includes(s)))return {r:'alt',t:R.find(x=>g.alt.includes(x[0]))?.[0]};
 if(al)return {r:'person',p:al[1],pt:al[0]};
 if(g.cl&&(R.some(x=>x[0]=='cmd')||g.t!='cmd'&&forms(g.v,g.t,g.p).includes(s)))return {r:'pron'};
 if(g.sk=='vos'&&forms(g.v,g.t,1).includes(s))return {r:'vos'};
 if(g.rg&&g.t!='pron'){const o=3-g.p;if(forms(g.v,g.t,o).includes(s))return {r:'reg',t:o==1?'tu':'usted'}}
 if(!R.length&&g.vs&&readAs(g.vs,s).length)return {r:'other',v:g.vs};
 if(R.length){const same=R.find(x=>x[1]==g.p&&x[0]!=g.t)||R.find(x=>x[0]!=g.t),pers=R.find(x=>x[0]==g.t);if(pers&&!same)return {r:'person',p:pers[1]};if(pers&&same&&same[1]!=g.p)return {r:'person',p:pers[1]};if(same)return {r:'tense',t:same[0],p:same[1]}}
 if(A.some(a=>flat(a)==flat(s)))return {r:'tilde'};
 if(!g.ans&&(asRegular(g.v,g.t,g.p).includes(s)||g.t=='pret'&&/^(trají|traió|dijieron|trajieron|condujieron|tradujieron)$/.test(s)))return {r:'regular'};
 const pro=lookup(s);if(pro?.v?.length&&pro.v[0].v!=g.v)return {r:'verb',v:pro.v[0].v};
 return {r:'form'}}
const say=(j,raw,g)=>{const q=`<b>${esc(tidy(raw))}</b>`,tn=t=>`${TN[t][0]} (“${TN[t][1]}”)`;return {
 tense:()=>`${q} is the ${tn(j.t)}. Another tense fits here.`,
 person:()=>`Right tense, but ${q} goes with ${PERS.filter((n,i)=>forms(g.v,j.pt||g.t,i).includes(tidy(raw))).join(' or ')||PERS[j.p]}. Here it is ${PERS[g.p]}.`,
 regular:()=>`Right tense, but ${g.v} is irregular here. ${q} is what a regular verb would do.`,
 reg:()=>`${q} is the ${j.t=='tu'?'tú':'usted'} form. Think about who is listening.`,
 other:()=>`${q} is a form of ${g.vs}. Ser says what something is; estar says where or how it is.`,
 pron:()=>g.t=='cmd'?`Good command. Now add the pronouns to the end: ${g.cl}.`:`Right form. Now put in the pronouns: ${g.cl}.`,
 verb:()=>`${q} comes from ${j.v}. You need ${g.v}.`,
 vos:()=>`${q} is the tú form. Here people say vos, so it changes.`,
 tilde:()=>`Only the accent is off: <b>${best(g)}</b>, not ${q}.`,
 form:()=>`${q} isn't a form of ${g.v}. Check the stem and the ending.`}[j.r]()};
/* Where the choice between two verbs is the question, both are shown. */
const vname=g=>g.vs?[g.v,g.vs].sort().join(' / '):g.v+(g.cl?' + '+g.cl:'');
const who=g=>g.rg?'tú or usted?':g.sk=='vos'?'vos':['ger','part','inf'].includes(g.t)?'':PERS[g.p];
const cap=(s,at)=>at?s[0].toUpperCase()+s.slice(1):s;
/* Does the gap begin a sentence? */
const starts=(line,i)=>{const b=own(line).split(/\{[^}]+\}/).slice(0,i+1).join('x');return /(^|[.?!…]\s+)[«"¡¿]*$/.test(b)||/[¡¿]$/.test(b)&&!/[,;:]\s*[¡¿]$/.test(b)};
const LET='áéíóúñü';
/* The answer box: the sentence with its gap, what it should mean, the verb, and the field. */
const line=(it,i,done)=>`<p class="sent" data-s="">${es(it.es,k=>k<i?`<b>${cap(done[k],starts(it.es,k))}</b>`:k==i?`<span class="gap" id="live">&nbsp;</span>`:`<span class="gap later">&nbsp;</span>`)}</p>${/[a-z]{2}/i.test(it.es.replace(/\{[^}]+\}/g,''))?enT(it.en,'want'):`<p class="want">${esc(it.en)}</p>`}`;
const box=(it,i,done,o={})=>{const g=it.g[i];return `${o.note||''}${o.split?'':line(it,i,done)}<div class="verb"><span class="chip">${vname(g)}</span><span class="mute">${who(g)}</span>${o.hint===false?'':'<button id="hint">Hint</button>'}</div>
 <form class="type" id="form"><input id="ans" lang="es" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${vname(g)}, ${who(g)}"><button aria-label="Send">${ico('send')}</button></form>
 <div class="keys">${[...LET].map(c=>`<button type="button" data-l="${c}">${c}</button>`).join('')}</div>`};
function wire(el,send,hint){const f=el.querySelector('#ans'),live=$('live');
 const show=()=>{live.textContent=f.value||'\u00a0'};f.oninput=show;
 el.querySelectorAll('[data-l]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{const a=f.selectionStart??f.value.length,z=f.selectionEnd??a;f.setRangeText(b.dataset.l,a,z,'end');show()}});
 el.querySelector('#form').onsubmit=e=>{e.preventDefault();if(!tidy(f.value))return f.focus();send(f.value)};
 const h=el.querySelector('#hint');if(h){h.onpointerdown=e=>e.preventDefault();h.onclick=()=>hint(h)}
 f.focus({preventScroll:true});return f}

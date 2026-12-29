/* ---------- what is kept between visits ---------- */
const KEY='mss1',MIN=6e4,DAY=864e5,STEP=[10*MIN,DAY,3*DAY,7*DAY,16*DAY,35*DAY,90*DAY];
const fresh=()=>({v:1,sk:{},cells:{},words:{},ep:{},days:{},phr:{},glue:{},wins:0,story:'t'});
/* anything that is not in the expected shape is left out, so that a damaged copy never keeps the app from opening */
const fit=x=>{const f=fresh(),o={...f,...(x&&typeof x=='object'&&!Array.isArray(x)?x:{})};for(const k in f)if(typeof o[k]!=typeof f[k]||o[k]===null)o[k]=f[k];return o};
const stored=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
/* mine: the progress as this window last read or wrote it. When something else is stored, another window (a tab beside the installed app) has saved
   in between, and both are merged. While a game is open it holds parts of G, so G itself takes over the merged state on the home screen. */
let G,mine=stored(),afterSave=null,noRoom=false;try{G=fit(JSON.parse(mine||'{}'))}catch{G=fit();try{localStorage.setItem(KEY+'broken',mine)}catch{}}
function save(){let t=JSON.stringify(G),x=stored(),out=t;if(x&&x!=mine)try{const y=mergeState(G,JSON.parse(x),JSON.parse(mine||'null'),{rules:RULES,newer:'here'});out=JSON.stringify(y);if(!deep){G=fit(y);t=out}}catch{}
 try{localStorage.setItem(KEY,out);mine=t;noRoom=false}catch{if(!noRoom){noRoom=true;toast('This device is out of storage, so progress is not being saved')}}afterSave?.()}
/* on the home screen: take over what another window saved */
const pull=()=>{const x=stored();if(x&&x!=mine)save()};
/* other progress takes the place of this one, unmerged */
const replaceG=x=>{G=fit(x);try{localStorage.setItem(KEY,mine=JSON.stringify(G))}catch{}};
const today=(off=0)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-off);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const streak=()=>{let n=0,o=G.days[today()]?0:1;for(;;o++){if(G.days[today(o)])n++;else if(!G.cov?.[today(o)])return n}};
/* one or two missed days are covered when there is something left to cover them with; every full week adds one, two at most */
const iceN=()=>G.ice??1;
const cover=()=>{const k=[1,2,3].findIndex(o=>G.days[today(o)]||G.cov?.[today(o)]);if(k<1||k>iceN())return;G.cov=G.cov||{};for(let o=1;o<=k;o++)G.cov[today(o)]=1;G.ice=iceN()-k;save()};
/* the last thirty first tries steer what comes next, so that about seventeen of twenty are right */
const tally=ok=>{const a=G.acc=G.acc||[];a.push(ok?1:0);if(a.length>30)a.shift()};
const pace=()=>{const a=G.acc||[];if(a.length<12)return 0;const m=a.reduce((x,y)=>x+y,0)/a.length;return m<.75?-1:m>.93?1:0};
const worked=()=>{G.days[today()]=(G.days[today()]||0)+1};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},pick=a=>a[Math.random()*a.length|0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ---- skills: the last eight tries of each ---- */
const SK=DATA.guide.map(g=>g.id),skName=Object.fromEntries(DATA.guide.map(g=>[g.id,g.t]));
const skill=id=>{const r=G.sk[id];return r?.length?r.reduce((a,b)=>a+b,0)/r.length:null};
const mark=(id,ok)=>{if(!id)return;const r=G.sk[id]=G.sk[id]||[];r.push(ok?1:0);if(r.length>8)r.shift()};
/* Which skills a gap asks for: choosing the tense, and knowing the form. */
const CHOICE={pret:'past',imp:'past',ps:'ps',psp:'ps',is:'is',isp:'isp',condp:'isp',plup:'plup',cmd:'cmd',perf:'perf'};
const choiceOf=g=>g.sk||CHOICE[g.t];
const odd=(v,t,p)=>!asRegular(v,t,p).includes(forms(v,t,p)[0]);
function formOf({v,t,p}){const x=VX[v]||{},y=VX[x.like]||x;
 if(t=='pret')return y.strong||y.pret&&!v.endsWith('reír')?'strong':odd(v,t,p)&&p%2==0&&p?'stem':null;
 if(t=='fut'||t=='cond')return y.fut&&v!='oír'?'fut':null;
 if(t=='pres')return p==0&&odd(v,t,p)?'pres':null;
 if(AUX[t])return odd(v,'part',0)?'plup':null;
 return {ps:'ps',is:'is',cmd:'cmd'}[t]||null}
/* ---- repetition: verb cells ("caber|pret") and words ---- */
const due=x=>x&&x.d<=Date.now();
const lapse=x=>{x.t=Date.now();x.b=0;x.d=Date.now()+STEP[0];x.n=(x.n||0)+1};
const rise=x=>{if(!due(x))return;x.t=Date.now();x.b=Math.min(x.b+1,STEP.length-1);x.d=Date.now()+STEP[x.b]*(.9+Math.random()*.2)};
const cellOf=g=>g.v+'|'+g.t;
function grade(g,ok,how){worked();tally(ok);const c=cellOf(g),ch=choiceOf(g),fo=formOf(g);
 if(ok){if(g.t!='pron'&&odd(g.v,g.t,g.p)){const k=`${g.v}|${g.t}|${g.p}`;G.met=G.met||{};if(!G.met[k]){G.met[k]=1;(G.fresh=G.fresh||[]).push('f:'+k)}}mark(ch,1);if(fo!=ch)mark(fo,1);if(G.cells[c])rise(G.cells[c])}
 else{if(how=='tense'||how=='hint'||how=='other'||how=='reg')mark(ch,0);else mark(fo||ch,0);lapse(G.cells[c]=G.cells[c]||{p:g.p});G.cells[c].p=g.p}
 save()}
const learnWord=(k,o={})=>{if(!G.words[k]){G.words[k]={b:0,t:Date.now(),d:Date.now()+STEP[0],...o};(G.fresh=G.fresh||[]).push('w:'+k);save()}};
/* progress from another device may name verbs that this version doesn't have yet */
const knownCell=k=>{const [v,t]=k.split('|');return DATA.verbs[v]&&TN[t]};
const dueCells=()=>Object.keys(G.cells).filter(k=>due(G.cells[k])&&knownCell(k)),knownWords=()=>Object.keys(G.words).filter(k=>VOC.has(k)||G.words[k].m),dueWords=()=>knownWords().filter(k=>due(G.words[k]));

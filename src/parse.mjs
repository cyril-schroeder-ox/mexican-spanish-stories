/* Reads the story and game texts into data, and checks them: every gap must have an answer, every reaction a tense, every word a meaning. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const SRC=path.dirname(fileURLToPath(import.meta.url)),rd=f=>fs.readFileSync(path.join(SRC,'data',f),'utf8').trim().split('\n');
export const V=new Function(fs.readFileSync(path.join(SRC,'js/01-verbs.js'),'utf8')+';return {conj,forms,form,readAs,TN,VX,SIMPLE,TWO}')();
const die=(f,n,m)=>{throw Error(`${f}:${n+1} ${m}`)},two=(s,f,n)=>{const p=s.split('||').map(x=>x.trim());if(p.length!=2||!p[1])die(f,n,'needs Spanish || English: '+s);return p};
const RE=/\{([^}]+)\}/g;
/* {verb.tense.person^other-verb.skill/also-right-tense=answer;answer:pronouns} */
function gaps(s,f,n){return [...s.matchAll(RE)].map(m=>{const g=m[1].match(/^([a-zñíé]+)\.(\w+)\.(\d)(?:\^([a-zñíé]+))?(?:\.(\w+))?(?:\/([\w/]+))?(?:=([^:]+))?(?::(.+))?$/);if(!g)die(f,n,'bad gap '+m[0]);
 const [,v,t,p,vs,sk,alt,ans,cl]=g;if(!V.TN[t]||!V.forms(v,t,+p)[0])die(f,n,'no such form '+m[0]);const o={v,t,p:+p};if(vs){o.vs=vs;o.sk='serestar'}if(sk)o.sk=sk;if(sk=='usted'){if(p!=1&&p!=2)die(f,n,'tú or usted needs person 1 or 2');o.rg=1}if(alt)o.alt=alt.split('/');if(ans)o.ans=ans.split(';');if(cl)o.cl=cl;return o})}
/* radio.txt: == a play; ? the line you write; * tense[,tense] [flag] | English | why; the lines that follow; . back to the play; ! flags | an ending */
function plays(f){const D=[];let d,t,to;rd(f).forEach((l,n)=>{let m;if(!l.trim())return;
 if(l.startsWith('== ')){const [id,r]=l.slice(3).split(' | '),[es,en]=two(r,f,n);D.push(d={id,es,en,S:[],ends:[]});to=d.S;return}
 if(l=='.'){to=d.S;return}
 if(m=l.match(/^! ?([\wáéíóúñ+]*) ?\| (.+)/)){const [es,en]=two(m[2],f,n);d.ends.push({es,en,...(m[1]?{if:m[1].split('+')}:{}),L:to=[]});return}
 if(m=l.match(/^\* ([\w,]+)(?: ([\wáéíóúñ]+))? \| (.+) \| (.+)$/)){const v=t.es.match(/\{([^}]+)\}/)[1].split('.'),T=m[1].split(',');t.b.push({t:T,g:T.map(x=>gaps(`{${v[0]}.${x}.${v[2]}}`,f,n)[0]),...(m[2]?{fl:m[2]}:{}),en:m[3],n:m[4],L:to=[]});return}
 if(m=l.match(/^(\? )?([A-ZÁÉÍÓÚÑÜ]+): (.+)$/)){const [es,en]=two(m[3],f,n);if(!m[1]){to.push({k:'line',w:m[2],es,en});return}const g=gaps(es,f,n);if(g.length!=1)die(f,n,'one gap');d.S.push(t={k:'turn',w:m[2],es,en,g,b:[]});return}
 die(f,n,'cannot read: '+l)});
 for(const x of D){const fl=x.S.flatMap(s=>(s.b||[]).map(b=>b.fl));for(const s of x.S)if(s.b){if(s.b.length<2)throw Error(`${f} ${x.id}: one way only in ${s.es}`);const A=s.b.map(b=>new Set(b.g.flatMap(g=>V.forms(g.v,g.t,g.p))));A.forEach((a,i)=>A.slice(i+1).forEach(b=>{for(const w of a)if(b.has(w))throw Error(`${f} ${x.id}: ${w} leads two ways`)}))}
  for(const e of x.ends)for(const q of e.if||[])if(!fl.includes(q))throw Error(`${f} ${x.id}: flag ${q} is never set`);if(x.ends.at(-1).if)throw Error(`${f} ${x.id}: no ending without conditions`)}
 return D}
/* A choice can matter in a later episode of the same story, so its flag stays known. */
const KNOWN={};
/* fonda.txt is a script as well. == menu and == servicio are the parts played on the chalkboard; under a line, ` *tag+2 | note` is a wish for today's menu
   (or *gente+10: more people), ` $caja-250` money that comes or goes with that line; an option may end in effects: => flag caja-60 fama+1.
   What the day itself decides is known as acierto1, fallo1, lleno1, sobra1, buena1, with the number of the day. */
const DAYFLAGS=['acierto','fallo','lleno','sobra','buena'],EFF=s=>(s||'').trim().split(/\s+/).filter(Boolean).map(x=>{const m=x.match(/^(caja|fama)([+-]\d+)$/);if(!m)throw Error('fonda.txt: effect '+x);return [m[1],+m[2]]});
/* In some episodes a tense is there for a reason of its own: dijo que venía, estaría dormido, no creo que haya sido. */
const BYEP={said:{plup:'said',cond:'said',imp:'said'},guess:{fut:'guess',cond:'guess'},doubt:{ps:'doubt',psp:'doubt'}};
function script(f){const E=[];let ep,beat,last;rd(f).forEach((l,n)=>{
 if(l.startsWith('@@')){const [id,es,en,sk]=l.slice(2).split('|').map(x=>x.trim());ep={id,es,en,sk,st:id[0],L:[]};E.push(ep);beat=1;return}
 if(!l.trim()){beat=1;return}
 if(l.startsWith('> ')){const m=l.match(/^> (?:@(\w+(?:\+\w+)*) )?(.+)$/),[es,en]=two(m[2],f,n);(ep.next??=[]).push([es,en,...(m[1]?[m[1]]:[])]);return}
 if(l.startsWith('== ')){ep.L.push({k:'do',what:l.slice(3),b:1});beat=1;return}
 if(/^ [*$]/.test(l)){const m=l.match(/^ \*(\w+)([+-]\d+) \| (.+)$/);if(m)(ep.want??=[]).push({t:m[1],n:+m[2],note:m[3],at:ep.L.length-1});else last.fx=EFF(l.slice(2));return}
 if(l.startsWith('= ')){ep.L.push({k:'scene',es:l.slice(2)});beat=1;return}
 let m;if(m=l.match(/^ why: (.+)/)){if(!last?.g)die(f,n,'why without a gap');(last.why??=[]).push(m[1]);return}
 if(m=l.match(/^ !(\w+) ([A-ZÁÉÍÓÚÑÜ]+): (.+?)(?: #(\w+))?$/)){if(!V.TN[m[1]]&&!(['tu','usted'].includes(m[1])&&last?.g?.some(g=>g.rg))&&!last?.g?.some(g=>g.vs==m[1]))die(f,n,'no tense '+m[1]);const [es,en]=two(m[3],f,n);(last.re??={})[m[1]]={w:m[2],es,en,...(m[4]?{flag:m[4]}:{})};return}
 if(l.startsWith('? ')){last={k:'ask',es:l.slice(2),o:[],b:1};ep.L.push(last);beat=1;return}
 if(l.startsWith('- ')){const [,t,fl,fx]=l.match(/^- (.+) => (\w+)((?: \w+[+-]\d+)*)$/)||die(f,n,'option');const [es,en]=two(t,f,n);last.o.push({es,en,flag:fl,...(fx?{fx:EFF(fx)}:{})});beat=1;return}
 if(m=l.match(/^(?:@(!?\w+(?:\+!?\w+)*) )?([A-ZÁÉÍÓÚÑÜ]+): (.+)$/)){const [es,en]=two(m[3],f,n),g=gaps(es,f,n);last={k:'line',w:m[2],es,en};if(m[1])last.if=m[1];if(g.length){for(const x of g)x.sk??=BYEP[ep.sk]?.[x.t];if(m[2]!='YO')die(f,n,'only the player fills gaps');last.g=g}if(beat)last.b=1;beat=0;ep.L.push(last);return}
 die(f,n,'cannot read: '+l)});
 for(const e of E)for(const l of e.L){if(l.g&&(!l.why||l.why.length!=l.g.length))throw Error(`${f} ${e.id}: why missing for ${l.es}`);
  const fl=new Set(e.L.flatMap(x=>[...(x.o||[]).map(o=>o.flag),...Object.values(x.re||{}).map(r=>r.flag),...(f=='fonda.txt'?DAYFLAGS.map(x=>x+e.id.slice(1)):[])]));for(const x of(l.if||'').replace(/!/g,'').split('+'))if(x&&!fl.has(x)&&!KNOWN[e.st]?.has(x))throw Error(`${e.id}: flag ${x} is never set`)
  for(const l of e.L)for(const o of l.o||[])(KNOWN[e.st]??=new Set()).add(o.flag)}
 for(const e of E)for(const l of e.L)for(const o of l.o||[])(KNOWN[e.st]??=new Set()).add(o.flag);return E}
export function load(){
 const eps=[...'tdrflms'].flatMap(s=>[1,2,3,4,5,6,7,8,9,10].filter(n=>fs.existsSync(path.join(SRC,'data',s+n+'.txt'))).flatMap(n=>script(s+n+'.txt'))),gossip=script('gossip.txt'),hoy=script('hoy.txt'),gato=script('gato.txt'),fonda=script('fonda.txt');
 /* the dishes: course | name | English | cost | what it is like || English | tags */
 const platos=rd('platos.txt').map((l,n)=>{const c=l.split(' | ').map(x=>x.trim());if(c.length!=6)die('platos.txt',n,'six parts');const [d,de]=two(c[4],'platos.txt',n);return {k:c[0],es:c[1],en:c[2],cost:+c[3],d,de,t:c[5].split(' ')}});
 {const T=new Set(platos.flatMap(p=>p.t));for(const e of fonda){if(!e.want||e.L.filter(l=>l.k=='do').length!=2)throw Error(e.id+': needs wishes, a menu and a service');for(const w of e.want)if(w.t!='gente'&&!T.has(w.t))throw Error(e.id+': no dish is '+w.t)}}
 const [whatif,said]=['whatif.txt','said.txt'].map(f=>rd(f).map((l,n)=>{const p=l.split('||').map(x=>x.trim());if(p.length!=3)die(f,n,'three parts');const g=gaps(p[1],f,n);if(f=='said.txt')for(const x of g)x.sk='said';return {fact:p[0],es:p[1],en:p[2],g}}));
 const phrases=rd('phrases.txt').map((l,n)=>{const p=l.split('||').map(x=>x.trim());if(p.length!=3)die('phrases.txt',n,'three parts');return {q:p[0],o:p[1].split('|').map(x=>x.trim()),n:p[2]}});
 const check=rd('check.txt').map((l,n)=>{const [sk,r]=l.split(' | '),[es,en]=two(r,'check.txt',n);return {sk,es,en,g:gaps(es,'check.txt',n)}});
 const react={};rd('react.txt').forEach((l,n)=>{const i=l.indexOf(' ');(react[l.slice(0,i)]??=[]).push(two(l.slice(i+1),'react.txt',n))});
 const guide=[];for(const l of rd('guide.txt')){const m=l.match(/^(\w+) \| (.+)$/);if(m)guide.push({id:m[1],t:m[2],p:[],x:[]});else if(l.startsWith('* '))guide.at(-1).x.push(two(l.slice(2),'guide.txt',0));else guide.at(-1).p.push(l)}
 /* Decks of families. An item is a sentence with a gap (*answer* || en | three others | note), a question
    (? Spanish or ?? English prompt || en | right | wrong; wrong | note), a word from the other country (ES: or MX: sentence with *word* || en | right | three others | note)
    LO: is the same from the country of the chapter, and LO!uy: may be asked on the map, where Uruguay counts too,
    or a sentence to say the Mexican way (> from Spain || en | with {gaps} | note). */
 const deck=file=>{const D=[],f=file+'.txt';rd(f).forEach((l,n)=>{if(!l.trim())return;if(l.startsWith('@ ')){const [id,t,en]=l.slice(2).split(' | ');D.push({id:file+'-'+id,t,en,p:[],x:[]});return}const F=D.at(-1),c=l.split(' | ').map(x=>x.trim()),list=s=>s.split(/[;,]/).map(x=>x.trim());
  if(/^\?\??\s/.test(l)){const [es,en]=two(c[0].replace(/^\?+ /,''),f,n);if(c.length!=4)die(f,n,'question needs four parts');F.x.push({k:l[1]=='?'?'Q':'?',es,en,a:c[1],o:c[2].split(';').map(x=>x.trim()),n:c[3]});return}
  if(l.startsWith('> ')){const [es,en]=two(c[0].slice(2),f,n);if(c.length!=3)die(f,n,'needs three parts');const g=gaps(c[1],f,n);if(!g.length)die(f,n,'no gap');F.x.push({k:'>',es,en,to:c[1],g,n:c[2]});return}
  let m;if(m=l.match(/^(ES|MX|LO)(?:!([\w,]*))?: /)){const [es,en]=two(c[0].slice(m[0].length),f,n);if(c.length!=4||!/\*.+\*/.test(es)||list(c[2]).length!=3)die(f,n,'needs *word*, answer, three others, note');F.x.push({k:m[1],es,en,a:c[1],o:list(c[2]),n:c[3],...(m[2]!=null?{at:m[2]?m[2].split(','):[]}:{})});return}
  /* a situation: # setting in English [|| WHO: es || en]; then + the good answer and - the others, each: es || en | WHO: es || en | note */
  const says=s=>{const m=s.match(/^([A-ZÁÉÍÓÚÑÜ]+): (.+)$/);if(!m)die(f,n,'needs WHO: Spanish || English');return [m[1],...two(m[2],f,n)]};
  if(l.startsWith('# ')){const [q,...r]=l.slice(2).split(' || ');F.x.push({k:'#',es:q,q,o:[],...(r.length?{say:says(r.join(' || '))}:{})});return}
  if(/^[+-] /.test(l)){const X=F.x.at(-1),[es,en]=two(c[0].slice(2),f,n);if(X?.k!='#'||c.length!=3)die(f,n,'an answer needs three parts');if(l[0]=='+'){if(X.a)die(f,n,'two good answers');X.a=es;X.en=en}X.o.push({es,en,re:says(c[1]),n:c[2]});return}
  /* a sentence to type: ~ setting | es with {gaps} || en | note */
  if(l.startsWith('~ ')){const [es,en]=two(c[1],f,n),g=gaps(es,f,n);if(!g.length||c.length!=3)die(f,n,'needs setting, sentence with a gap, note');F.x.push({q:c[0].slice(2),es,en,g,n:c[2]});return}
  /* an expression of the chapter: = it | meaning | strength 1 to 4 | with whom | milder | example || English */
  if(l.startsWith('= ')){if(c.length!=6||!/^[1-4]$/.test(c[2]))die(f,n,'an expression needs six parts');const [x,xe]=two(c[5],f,n);(F.w??=[]).push({es:c[0].slice(2),m:c[1],s:+c[2],who:c[3],mild:c[4],x,xe});return}
  if(!l.includes(' || ')){F.p.push(l);return}
  const [es,en]=two(c[0],f,n),s=es.match(/\*(.+?)\*/),o=list(c[1]);if(!s||o.length!=3||o.includes(s[1])||c.length!=3)die(f,n,'needs *answer* and three others');F.x.push({es,en,o,n:c[2]})});for(const F of D)for(const x of F.x)if(x.k=='#'&&(!x.a||x.o.length!=3))throw Error(`${f}: three answers, one of them good: ${x.q}`);return D};
 const decks=Object.fromEntries(['glue','spain','pairs','signs','trato','albur','refran','modales','mundo','groserias'].map(f=>[f,deck(f)]));
 const lies=[];rd('lies.txt').forEach((l,n)=>{if(!l.trim())return;if(l.startsWith('@ ')){const [t,en]=two(l.slice(2),'lies.txt',n);lies.push({t,en,f:[],s:[]});return}const L=lies.at(-1);if(l.startsWith('= ')){L.n=l.slice(2);return}
  const x=two(l.replace(/^[-!] /,''),'lies.txt',n);if(/^[-!] /.test(l)){if(l[0]=='!')L.a=L.s.length;L.s.push(x)}else L.f.push(x)});for(const L of lies)if(L.a==null||!L.n||L.s.length!=4)throw Error('lies.txt: '+L.t+' needs four statements, one false, and a note');
 const parts=(f,k,mk)=>rd(f).map((l,n)=>{const c=l.split(' | ').map(x=>x.trim());if(c.length!=k)die(f,n,'needs '+k+' parts');return mk(c,n)});
 const loteria=parts('loteria.txt',4,(c,n)=>{const [q,qe]=two(c[3],'loteria.txt',n);return {k:c[0],es:c[1],en:c[2],q,qe}});
 /* the market: @ id | thing | asking price | local price | who; then what the seller says, and three answers: - change[!] | answer | reply | note (! ends the talk) */
 const market=[];rd('market.txt').forEach((l,n)=>{const f='market.txt';if(l.startsWith('@ ')){const c=l.slice(2).split(' | '),[es,en]=two(c[1],f,n);market.push({id:c[0],es,en,from:+c[2],fair:+c[3],w:c[4],r:[]});return}const M=market.at(-1);
  if(l.startsWith('- ')){const c=l.slice(2).split(' | ');if(c.length!=4)die(f,n,'four parts');const [es,en]=two(c[1],f,n),[re,ren]=two(c[2],f,n);M.r.at(-1).o.push({d:parseInt(c[0]),...(c[0].endsWith('!')?{x:1}:{}),es,en,re,ren,n:c[3]})}else{const [es,en]=two(l,f,n);M.r.push({es,en,o:[]})}});
 for(const M of market){const low=M.from+M.r.reduce((a,r)=>a+Math.min(...r.o.map(o=>o.d)),0);if(M.r.some(r=>r.o.length!=3)||low!=M.fair)throw Error(`market.txt: ${M.id} can go down to ${low}, not ${M.fair}`)}
 /* a message with one wrong word: *wrong>{right}*; or = a message with nothing wrong */
 const fix=parts('fix.txt',2,([a,n],i)=>{const ok=a.startsWith('= '),[t,en]=two(ok?a.slice(2):a,'fix.txt',i);if(ok)return {es:t,en,n};const m=t.match(/\*(.+?)>(\{.+?\})\*/);if(!m)die('fix.txt',i,'needs *wrong>{right}*');const g=gaps(m[2],'fix.txt',i);return {es:t.replace(m[0],m[2]),bad:m[1],en,n,g}});
 const tabu=parts('tabu.txt',5,(c,n)=>({a:c[0],m:c[1],c:c.slice(2).map(x=>two(x,'tabu.txt',n))}));
 const triggers=parts('triggers.txt',3,(c,n)=>{const [es,en]=two(c[0],'triggers.txt',n);return {es,en,s:c[1]=='s'?1:0,n:c[2]}});
 let ep;const vocab=[];rd('vocab.txt').forEach((l,n)=>{if(l.startsWith('@ ')){ep=l.slice(2);return}const m=l.match(/^(.+?) \| (.+?) \| (.+?) \|\| (.+?) \| (.+)$/);if(!m||!/\*.+\*/.test(m[3]))die('vocab.txt',n,'cannot read');if(vocab.some(v=>v.k==m[1]))die('vocab.txt',n,'twice');vocab.push({k:m[1],m:m[2],x:m[3],xe:m[4],n:m[5],ep})});
 const verbs={},words={};for(const l of rd('verbs.txt')){const i=l.indexOf(' ');verbs[l.slice(0,i)]=l.slice(i+1)}
 for(const l of rd('words.txt')){const [k,m]=l.split('|');for(const w of k.split(','))words[w.trim()]=m.trim()}
/* a word with a card needs no second entry; a verb is found by its forms */
 for(const v of vocab)if(/^\p{L}+$/u.test(v.k)&&!verbs[v.k]&&!verbs[v.k.replace(/se$/,'')])words[v.k]??=v.m;
 const streets={};rd('streets.txt').forEach((l,n)=>{const [k,...r]=l.split(' | ');if(r.length!=3)die('streets.txt',n,'four parts');(streets[k]??=[]).push(r)});
 const G=new Set(guide.map(g=>g.id));for(const e of [...eps,...gossip,...hoy,...gato,...fonda])for(const k of [e.sk,...e.L.flatMap(l=>(l.g||[]).map(g=>g.sk))])if(k&&!G.has(k))throw Error(`${e.id}: no guide page for ${k}`);
 for(const e of eps)if(!e.next)throw Error(e.id+': needs a last line that starts with >');
 const taqueria=parts('taqueria.txt',3,(c,n)=>{const [es,en]=two(c[1],'taqueria.txt',n);return {k:c[0],es,en,n:c[2]}});
 const map=Object.fromEntries(rd('map.txt').map(l=>[l.slice(0,l.indexOf(' ')),l.slice(l.indexOf(' ')+1)]));
 return {hoy,gato,fonda,platos,map,taqueria,radio:plays('radio.txt'),eps,gossip,whatif,said,react,phrases,check,guide,decks,lies,streets,loteria,market,fix,tabu,triggers,vocab,verbs,words}}
/* All Spanish text a player can tap. */
export function texts(D){return [...[...D.eps,...D.gossip,...D.hoy,...D.gato,...D.fonda].flatMap(e=>[e.es,...(e.next||[]).map(x=>x[0]),...e.L.flatMap(l=>[l.es||'',...(l.o||[]).map(o=>o.es),...Object.values(l.re||{}).map(r=>r.es)])]),...[...D.whatif,...D.said].flatMap(w=>[w.fact,w.es]),...Object.values(D.react).flat().map(x=>x[0].replace('X','')),'una cuadra dos cuadras tres cuadras cuatro cinco',...Object.entries(D.streets).flatMap(([k,L])=>L.flatMap(r=>(k=='place'?[r[0]]:r.slice(0,2)).map(x=>x.replace(/\{.\}/,'')))),...D.lies.flatMap(l=>[l.t,...l.f.map(x=>x[0]),...l.s.map(x=>x[0])]),...D.check.map(c=>c.es),...D.loteria.flatMap(c=>[c.es,c.q]),...D.market.flatMap(m=>[m.es,...m.r.flatMap(r=>[r.es,...r.o.flatMap(o=>[o.es,o.re])])]).map(x=>x.replace(/\{p\}/g,'')),...D.fix.flatMap(f=>[f.es,f.bad&&!f.g?f.bad:'']),...D.tabu.flatMap(t=>[t.a,...t.c.map(c=>c[0])]),...D.triggers.map(t=>t.es),...D.radio.flatMap(d=>[d.es,...d.S.flatMap(s=>[s.es,...(s.b||[]).flatMap(b=>b.L.map(x=>x.es))]),...d.ends.flatMap(e=>[e.es,...e.L.map(x=>x.es)])]),...D.platos.flatMap(p=>[p.es,p.d]),...D.taqueria.map(t=>t.es.replace(/\{\w\}/g,'')),'ventas ingredientes sueldos renta y gas propinas otros total Doña Ofelia te prestó dinero. No lo va a mencionar. Diario. uno dos tres cuatro de pastor suadero bistec chorizo cebolla cilantro piña salsa un agua de jamaica horchata el señor la señora la niña don Chuy el ingeniero la maestra la novia el trailero Cuca el Oso el juez la enfermera',...D.vocab.map(v=>v.x.replace(/\*/g,'')),...Object.values(D.decks).flat().flatMap(g=>(g.w||[]).flatMap(w=>[w.es,w.x])),...Object.values(D.decks).flat().flatMap(g=>g.x.filter(x=>x.k!='Q').flatMap(x=>x.k=='#'?[x.say?.[1]||'',...x.o.flatMap(o=>[o.es,o.re[1]])]:[x.es.replace(/\*/g,''),...(x.to?[x.to]:[]),...(x.k||x.g?[]:x.o)])),...D.phrases.flatMap(p=>p.o),...D.guide.flatMap(g=>g.x.map(x=>x[0]))]}

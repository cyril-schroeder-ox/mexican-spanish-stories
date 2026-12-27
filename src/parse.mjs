/* Reads the story and game texts into data, and checks them: every gap must have an answer, every reaction a tense, every word a meaning. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const SRC=path.dirname(fileURLToPath(import.meta.url)),rd=f=>fs.readFileSync(path.join(SRC,'data',f),'utf8').trim().split('\n');
export const V=new Function(fs.readFileSync(path.join(SRC,'js/01-verbs.js'),'utf8')+';return {conj,forms,form,readAs,TN,VX,SIMPLE,TWO}')();
const die=(f,n,m)=>{throw Error(`${f}:${n+1} ${m}`)},two=(s,f,n)=>{const p=s.split('||').map(x=>x.trim());if(p.length!=2||!p[1])die(f,n,'needs Spanish || English: '+s);return p};
const RE=/\{([^}]+)\}/g;
/* {verb.tense.person.skill/also-right-tense=answer;answer:pronouns} */
function gaps(s,f,n){return [...s.matchAll(RE)].map(m=>{const g=m[1].match(/^([a-zñíé]+)\.(\w+)\.(\d)(?:\.(\w+))?(?:\/([\w/]+))?(?:=([^:]+))?(?::(.+))?$/);if(!g)die(f,n,'bad gap '+m[0]);
 const [,v,t,p,sk,alt,ans,cl]=g;if(!V.TN[t]||!V.forms(v,t,+p)[0])die(f,n,'no such form '+m[0]);const o={v,t,p:+p};if(sk)o.sk=sk;if(alt)o.alt=alt.split('/');if(ans)o.ans=ans.split(';');if(cl)o.cl=cl;return o})}
function script(f){const E=[];let ep,beat,last;rd(f).forEach((l,n)=>{
 if(l.startsWith('@@')){const [id,es,en,sk]=l.slice(2).split('|').map(x=>x.trim());ep={id,es,en,sk,L:[]};E.push(ep);beat=1;return}
 if(!l.trim()){beat=1;return}
 if(l.startsWith('= ')){ep.L.push({k:'scene',es:l.slice(2)});beat=1;return}
 let m;if(m=l.match(/^ why: (.+)/)){if(!last?.g)die(f,n,'why without a gap');(last.why??=[]).push(m[1]);return}
 if(m=l.match(/^ !(\w+) ([A-ZÁÉÍÓÚÑ]+): (.+?)(?: #(\w+))?$/)){if(!V.TN[m[1]])die(f,n,'no tense '+m[1]);const [es,en]=two(m[3],f,n);(last.re??={})[m[1]]={w:m[2],es,en,...(m[4]?{flag:m[4]}:{})};return}
 if(l.startsWith('? ')){last={k:'ask',es:l.slice(2),o:[],b:1};ep.L.push(last);beat=1;return}
 if(l.startsWith('- ')){const [,t,fl]=l.match(/^- (.+) => (\w+)$/)||die(f,n,'option');const [es,en]=two(t,f,n);last.o.push({es,en,flag:fl});beat=1;return}
 if(m=l.match(/^(?:@(\w+) )?([A-ZÁÉÍÓÚÑ]+): (.+)$/)){const [es,en]=two(m[3],f,n),g=gaps(es,f,n);last={k:'line',w:m[2],es,en};if(m[1])last.if=m[1];if(g.length){if(m[2]!='YO')die(f,n,'only the player fills gaps');last.g=g}if(beat)last.b=1;beat=0;ep.L.push(last);return}
 die(f,n,'cannot read: '+l)});
 for(const e of E)for(const l of e.L){if(l.g&&(!l.why||l.why.length!=l.g.length))throw Error(`${f} ${e.id}: why missing for ${l.es}`);
  const fl=new Set(e.L.flatMap(x=>[...(x.o||[]).map(o=>o.flag),...Object.values(x.re||{}).map(r=>r.flag)]));if(l.if&&!fl.has(l.if))throw Error(`${e.id}: flag ${l.if} is never set`)}
 return E}
export function load(){
 const eps=['t1','t2','t3'].flatMap(x=>script(x+'.txt')),gossip=script('gossip.txt');
 const whatif=rd('whatif.txt').map((l,n)=>{const p=l.split('||').map(x=>x.trim());if(p.length!=3)die('whatif.txt',n,'three parts');return {fact:p[0],es:p[1],en:p[2],g:gaps(p[1],'whatif.txt',n)}});
 const phrases=rd('phrases.txt').map((l,n)=>{const p=l.split('||').map(x=>x.trim());if(p.length!=3)die('phrases.txt',n,'three parts');return {q:p[0],o:p[1].split('|').map(x=>x.trim()),n:p[2]}});
 const check=rd('check.txt').map((l,n)=>{const [sk,r]=l.split(' | '),[es,en]=two(r,'check.txt',n);return {sk,es,en,g:gaps(es,'check.txt',n)}});
 const guide=[];for(const l of rd('guide.txt')){const m=l.match(/^(\w+) \| (.+)$/);if(m)guide.push({id:m[1],t:m[2],p:[],x:[]});else if(l.startsWith('* '))guide.at(-1).x.push(two(l.slice(2),'guide.txt',0));else guide.at(-1).p.push(l)}
 const glue=[];rd('glue.txt').forEach((l,n)=>{if(l.startsWith('@ ')){const [id,t,en]=l.slice(2).split(' | ');glue.push({id,t,en,p:[],x:[]});return}const m=l.match(/^(.+?) \|\| (.+?) \| (.+?) \| (.+)$/);if(!m){glue.at(-1).p.push(l);return}const s=m[1].match(/\*(.+?)\*/),o=m[3].split(',').map(x=>x.trim());if(!s||o.length!=3||o.includes(s[1]))die('glue.txt',n,'needs *answer* and three others');glue.at(-1).x.push({es:m[1],en:m[2],o,n:m[4]})});
 let ep;const vocab=[];rd('vocab.txt').forEach((l,n)=>{if(l.startsWith('@ ')){ep=l.slice(2);return}const m=l.match(/^(.+?) \| (.+?) \| (.+?) \|\| (.+?) \| (.+)$/);if(!m||!/\*.+\*/.test(m[3]))die('vocab.txt',n,'cannot read');vocab.push({k:m[1],m:m[2],x:m[3],xe:m[4],n:m[5],ep})});
 const verbs={},words={};for(const l of rd('verbs.txt')){const i=l.indexOf(' ');verbs[l.slice(0,i)]=l.slice(i+1)}
 for(const l of rd('words.txt')){const [k,m]=l.split('|');for(const w of k.split(','))words[w.trim()]=m.trim()}
 return {eps,gossip,whatif,phrases,check,guide,glue,vocab,verbs,words}}
/* All Spanish text a player can tap. */
export function texts(D){return [...[...D.eps,...D.gossip].flatMap(e=>[...e.L.flatMap(l=>[l.es,...(l.o||[]).map(o=>o.es),...Object.values(l.re||{}).map(r=>r.es)])]),...D.whatif.flatMap(w=>[w.fact,w.es]),...D.check.map(c=>c.es),...D.vocab.map(v=>v.x.replace(/\*/g,'')),...D.glue.flatMap(g=>g.x.flatMap(x=>[x.es.replace(/\*/g,''),...x.o])),...D.phrases.flatMap(p=>p.o),...D.guide.flatMap(g=>g.x.map(x=>x[0]))]}

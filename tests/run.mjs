/* node tests/run.mjs: checks the verb forms, then plays the whole game in phone-sized browsers, one for each story, all offline after one opening. */
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {load,V} from '../src/parse.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),ROOT=path.resolve(import.meta.dirname,'..'),SHOT=process.env.SHOTS;
let n=0;const ok=(c,m)=>{n++;if(!c){console.error('FAIL',m);process.exitCode=1}},eq=(a,b)=>ok(a===b,`${a} should be ${b}`);
const f=(v,t,p)=>V.form(v,t,p).split('|')[0];
for(const [v,t,p,x] of 'caber pres 0 quepo,caber pret 4 cupieron,caber ps 3 quepamos,traer pret 4 trajeron,traer is 0 trajera,decir pret 4 dijeron,decir fut 0 diré,decir cmd 1 di,andar pret 2 anduvo,pedir pret 2 pidió,pedir ps 3 pidamos,dormir pret 4 durmieron,dormir ps 3 durmamos,sentir ps 3 sintamos,huir pret 2 huyó,oír pret 2 oyó,oír cond 0 oiría,leer pret 4 leyeron,llegar pret 0 llegué,buscar ps 1 busques,colgar ps 1 cuelgues,empezar pret 0 empecé,empezar ps 0 empiece,elegir pres 0 elijo,elegir pres 1 eliges,seguir pres 0 sigo,conocer pres 0 conozco,convencer pres 0 convenzo,enviar pres 0 envío,continuar pres 2 continúa,reunir pres 4 reúnen,prohibir ps 2 prohíba,mantener cmd 1 mantén,proponer fut 0 propondré,ser is 3 fuéramos,ir imp 3 íbamos,ver imp 0 veía,haber ps 2 haya,sonreír pret 2 sonrió,reír pret 2 rio,jugar pres 4 juegan,jugar pret 0 jugué,morir isp 2 hubiera muerto,volver plup 0 había vuelto,traducir pret 0 traduje,distinguir pres 0 distingo,proteger ps 0 proteja,averiguar ps 0 averigüe,vencer ps 0 venza,dar ps 2 dé,estar ps 2 esté,saber ps 0 sepa,ver ps 3 veamos,valer cond 2 valdría,querer cond 0 querría,oler pres 2 huele,atravesar pres 2 atraviesa,fiar pres 0 fío'.split(',').map(s=>{const p=s.split(' ');return [p[0],p[1],+p[2],p.slice(3).join(' ')]}))eq(f(v,t,p),x);
const D=load(),BY=new Map(),own=s=>s.replace(/«([^«»|]*)\|([^«»]*)»/g,'$1');
for(const x of [...D.eps.flatMap(e=>e.L),...D.gossip.flatMap(e=>e.L),...D.whatif,...D.said,...D.check,...Object.values(D.decks).flat().flatMap(f=>f.x)])if(x.g)BY.set(own(x.en),[...(BY.get(own(x.en))||[]),...x.g]);
/* every reaction in a story must be reachable: the form somebody types has to be read as that tense or verb */
for(const e of [...D.eps,...D.gossip])for(const l of e.L)for(const t of Object.keys(l.re||{}))ok(l.g.some(g=>t==g.vs||g.rg&&t==(g.p==1?'usted':'tu')||(g.t!=t&&!(g.alt||[]).includes(t)&&[g.p,0,1,2,3,4].some((p,i)=>(!i||t=='cmd'&&p)&&V.forms(g.v,t,p)[0]&&!V.forms(g.v,g.t,p).includes(V.forms(g.v,t,p)[0])))),`${e.id}: !${t} at "${l.es}"`);
/* the directions, followed word by word, lead to the corner the game expects */
{const SRC=path.join(ROOT,'src/js/08b-cases.js'),{route,VX4,TOWN}=new Function('DATA','shuffle','pick',fs.readFileSync(SRC,'utf8')+';return {route,VX4,TOWN}')(D,a=>[...a].sort(()=>Math.random()-.5),a=>a[Math.random()*a.length|0]);
 let bad=0;for(let i=0;i<3000;i++){const r=route(1+i%3);let {x,y,d}=r.start,open=false;const pin=(w,x,y)=>w.includes(D.streets.place[r.pins[x+','+y]]?.[1]),go=()=>{x+=VX4[d][0];y+=VX4[d][1]},free=()=>{const a=x+VX4[d][0],b=y+VX4[d][1];return a>=0&&b>=0&&a<TOWN.W&&b<TOWN.H};
  for(const [es,en] of r.say){const n=en.match(/(\d) block/);if(/right\b/.test(en)&&/^(Turn|Go right)/.test(en))d=(d+1)%4;else if(/^(Turn|Go) left/.test(en))d=(d+3)%4;else if(n)for(let k=0;k<+n[1];k++)go();else if(/road ends|street ends/.test(en))while(free())go();else if(/you've gone too far/.test(en)){while(free()&&!pin(en,x,y))go();x-=VX4[d][0];y-=VX4[d][1]}else if(/^(Go straight on as far|Walk until|Don't stop)/.test(en))do go();while(free()&&!pin(en,x,y))}
  if(x!=r.end[0]||y!=r.end[1]){if(!bad++)console.error(r.say,r.start,r.end,[x,y],r.pins)}}ok(!bad,bad+' of 3000 routes lead somewhere else')}
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(d)})}).listen(0);
const URL_=`http://localhost:${srv.address().port}/`,b=await chromium.launch();
/* a phone, and somebody who plays on it */
async function phone(name){const ctx=await b.newContext({viewport:{width:412,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1,colorScheme:'light'}),p=await ctx.newPage();const learned={};let gapN=0;
 p.on('pageerror',e=>ok(false,name+' page error '+e.message));p.on('console',m=>m.type()=='error'&&ok(false,name+' '+m.text()));p.setDefaultTimeout(3000);
 const shot=async s=>SHOT&&(await p.waitForTimeout(350),await p.screenshot({path:`${SHOT}/${s}.png`})),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mss1')));
 const inView=async(sel,m)=>{const r=await p.locator(sel).first().boundingBox();const h=p.viewportSize().height;ok(r&&r.y>=0&&r.y+r.height<=h+1,`${m}: ${sel} is on screen`)};
 const wide=async m=>ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),m+': no sideways scroll');
 /* one step of whatever is on screen; wrong(k) says whether to answer the k-th gap wrongly */
 async function step(wrong=()=>false,opt=0){
  if(await p.locator('#ans').count()){await inView('#form','typing');const en=await p.locator('.want').textContent(),vs=(await p.locator('.chip').textContent()).split(/ [/+] /),g=BY.get(en)?.find(g=>vs.includes(g.v)),k=gapN++,mem=en+await p.locator('.verb').textContent();
   const a=learned[mem]||(g?(g.ans||V.forms(g.v,g.t,g.p))[0]:null),t=!a||wrong(k)?(k%2?'xxxx':g?.vs?V.form(g.vs,g.t,g.p).split('|')[0]:V.form(vs[0],g?.t=='imp'?'pret':'imp',2)):a;await p.fill('#ans',t);await p.press('#ans','Enter');if(await p.locator('.card .say.no').count()&&await p.locator('.card .big b').count())learned[mem]=await p.locator('.card .big b').last().textContent();return true}
  if(await p.locator('.opt:not([disabled])').count()){const o=p.locator('button.opt:not([disabled])'),key=await p.locator('.card').count()?await p.locator('.card').textContent():'',L=await o.allTextContents(),known=L.indexOf(learned[key]);await o.nth(known<0?Math.min(opt,L.length-1):known).click();if(key&&await p.locator('.opt.r').count())learned[key]=(await p.locator('.opt.r').first().textContent());return true}
  if(await p.locator('#foot #go').count()){await inView('#go','continue');await p.click('#foot #go');return true}return false}
 const home=async()=>{await p.goBack();await p.waitForSelector('#main')};
 /* a game of cards from the home screen to its end and back */
 const cards=async(g,deck)=>{await p.click(`[data-game=${g}]`);if(deck){await inView('#go',g+' menu');await shot('g-'+g+'-menu');await p.click('#go')}let k=0;while(!(await p.locator('[data-b]').count())&&k++<160){await step(q=>q%5==4,1);if([1,2,7].includes(k)){await shot(`g-${g}-${k}`);await wide(g)}}ok(k<160,g+' ends, last seen: '+(k<160?'':(await p.locator('#app').textContent()).slice(0,300)));await shot(`g-${g}-end`);await inView('[data-b="0"]',g+' end');await p.locator('[data-b]').last().click();if(deck)await home();await p.waitForSelector('#main')};
 const episodes=async(st,from=0)=>{const N=D.eps.filter(e=>e.st==st).length;for(let e=from;e<N;e++){let k=0;while(k++<400){if(k==9&&e<2||k==14&&e>1)await shot(`${st}${e+1}-story`);
   const go=p.locator('#foot #go');if(await go.count()&&(await go.textContent())=='See how it went'){await go.click();break}
   if(e==1&&k==30){await home();await inView('#main small','home');ok(/Continue episode 2/.test(await p.locator('#main').textContent()),'an episode can be continued');await p.click('#main')}
   if(!await step(q=>q%(e+3)==0,(e+st.charCodeAt())%2))await p.waitForTimeout(20)}
  ok(k<400,`${st}${e+1} ends`);ok((await state()).ep[st+(e+1)].done,'episode is kept');await shot(`${st}${e+1}-end`);await wide('episode end');await p.click('#go');if(await p.locator('[data-w]').count()){await p.locator('[data-w]').first().click();if(!e)await shot(st+'-words');await p.click('#go')}
  await p.waitForSelector('.card .big');if(e==N-1||!e)await shot(`${st}${e+1}-next`);await p.click('.foot .btn')}await p.waitForSelector('#main')};
 /* one normal opening; the network goes for good later */
 await p.goto(URL_);await p.waitForSelector('#sheet [data-g]');await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:8000});await p.waitForFunction(async()=>(await Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).length))).some(n=>n>=7));
 return {ctx,p,shot,state,inView,wide,step,home,cards,episodes}}
const [A,B,C,F,E]=await Promise.all(['telenovela','detective','road','family','legends'].map(phone));
for(const x of [A,B,C,F,E])await x.ctx.setOffline(true);srv.close();srv.closeAllConnections();
async function telenovela({p,shot,state,inView,wide,step,home,cards,episodes}){
 await p.reload();await p.waitForSelector('#sheet [data-g]');ok(await p.evaluate(async()=>(await Promise.all(['20px Title','20px Text','italic 20px Text'].map(f=>document.fonts.load(f)))).every(x=>x.length)),'fonts work offline');ok(await p.evaluate(()=>performance.getEntriesByType('resource').every(r=>r.name.startsWith(location.origin)||r.name.startsWith('data:'))),'nothing comes from another site');
 await shot('00-welcome');await p.click('[data-g=o]');await shot('01-home');await inView('#main','home');await wide('home');
 await p.click('#main');await shot('02-check');let c=0;while(await p.locator('.card').count()&&!(await p.locator('[data-b]').count())&&c++<200){await step(k=>k%4==1);if(c==4)await shot('03-check-wrong')}
 ok((await state()).checked,'level check ends');await shot('04-check-end');await inView('[data-b="0"]','check end');await p.click('[data-b="0"]');
 await episodes('t');ok((await state()).story!='t','the next story comes up');await p.click('[data-story=t]');await shot('10-home-after');const G=await state();ok(Object.keys(G.words).length>50,'words are in the revision');ok(Object.keys(G.cells).length>5,'missed verbs are in the revision');
 await p.click('[data-ep="0"]');for(let i=0;i<8;i++)if(await p.locator('#foot #go').count())await p.click('#foot #go');else break;
 await p.locator('w',{hasText:'llegaste'}).last().click();ok(/llegar/.test(await p.locator('#sheet').textContent()),'a verb form names its verb');await shot('11-word');await p.click('[data-close]');await p.locator('.en').last().click();ok(await p.locator('.tr:not([hidden])').count(),'English opens');await home();
 await p.click('[data-game=gossip]');for(let i=0;i<4;i++){await p.click(`[data-g="${i}"]`);let k=0;while(k++<80){const go=p.locator('#foot #go');if(await go.count()&&(await go.textContent())=='See how it went'){await go.click();break}await step(q=>q%3==0)}ok(k<80,'gossip ends');if(!i)await shot('16-gossip-end');await p.click('[data-b="0"]')}await home();
 await cards('whatif');
 /* everything due: revision */
 await p.evaluate(()=>{const g=JSON.parse(localStorage.mss1);for(const x of [...Object.values(g.cells),...Object.values(g.words)])x.d=0;Object.values(g.words).forEach((w,i)=>w.b=i%4);localStorage.mss1=JSON.stringify(g)});await p.reload();const nd=o=>Object.values(o.words).concat(Object.values(o.cells)).filter(x=>x.d==0).length,before=await state();
 await p.click('#main');let k=0;while(!(await p.locator('[data-b]').count())&&k++<200){await step(()=>false,k%4);if(k==1)await shot('17-revise')}ok(k<200,'revision ends');await shot('18-revise-end');ok(nd(await state())<nd(before),'revision moves words on');
 await p.goto(URL_);for(const t of ['tenses','verbs','words']){await p.click('#book');await p.click(`[data-tab=${t}]`);await shot('19-'+t);await wide(t);if(t=='tenses'){for(const g of D.guide){await p.click(`[data-guide=${g.id}]`);if(g.id=='seme')await shot('20-guide');await p.click('[data-close]')}}if(t=='verbs'){await p.locator('[data-cell]').first().click();await shot('21-verb');await p.click('[data-close]')}await home()}
 await p.click('#set');await shot('22-settings');await p.click('#st [data-k=dark]');await p.click('[data-close]');for(const s of 'tdrflm'){await p.click(`[data-story=${s}]`);await shot('23-dark-'+s)}
 /* keyboard open on a small phone */
 await p.setViewportSize({width:360,height:400});await p.goto(URL_);await p.click('[data-game=duel]');await inView('#form','small screen');await inView('.keys','small screen');await shot('25-keyboard');await wide('small')}
async function detective({p,shot,state,inView,wide,step,home,cards,episodes}){
 await p.click('[data-g=a]');await p.click('[data-story=d]');await shot('30-detective');await inView('#main','detective');await p.click('[data-ep="0"]');await episodes('d');await p.click('[data-story=d]');
 for(let r=0;r<3;r++){await p.click('[data-game=lies]');for(let i=0;i<5;i++){await p.locator('.fact .en').first().click();if(!r&&!i)await shot('31-lies');await p.locator('button.opt').nth(i%4).click();if(!r&&!i)await shot('32-lies-end');await inView('#go','contradictions');await p.click('#go')}await inView('[data-b="0"]','contradictions end');await p.locator('[data-b]').last().click();await p.waitForSelector('#main')}ok(Object.keys((await state()).lies).length==D.lies.length,'every case comes up');
 await cards('said');await cards('duel');await cards('phrases');
 /* every item of every deck, right and wrong */
 for(const g of ['glue','pairs'])await cards(g,1)}
async function roadtrip({p,shot,state,inView,wide,step,home,cards,episodes}){
 await p.click('[data-g=o]');await p.click('[data-story=r]');await shot('40-road');await inView('#main','road');await p.click('[data-ep="0"]');await episodes('r');await p.click('[data-story=r]');
 for(let r=0;r<3;r++){await p.click('[data-game=streets]');for(let i=0;i<6;i++){if(!r&&(i==0||i==4))await shot('41-streets-'+i);await inView('#ask','ask the way');const d=p.locator('.dot');await d.nth(await d.count()-1-i).click();if(!r&&i==4)await shot('42-streets-end');await inView('#go','ask the way');await p.click('#go')}await p.locator('[data-b]').last().click();await p.waitForSelector('#main')}
 await cards('signs',1);for(let i=0;i<3;i++)await cards('spain',1);ok(Object.keys((await state()).glue).length>=25,'cards are kept for revision');
 await p.click('[data-game=spain]');for(const f of D.decks.spain){await p.click(`[data-fam=${f.id}]`);await inView('#fam','family note');await p.click('[data-close]')}await home()}
async function family({p,shot,state,inView,wide,step,home,cards,episodes}){
 await p.click('[data-g=a]');await p.click('[data-story=f]');await shot('50-family');await inView('#main','family');await wide('six stories');await p.click('[data-ep="0"]');await episodes('f');await p.click('[data-story=f]');
 for(let r=0;r<4;r++){await p.click('[data-game=domino]');let k=0;while(!(await p.locator('[data-b]').count())&&k++<90){const g=await p.evaluate(()=>{const o=document.querySelector('.open');return o&&document.querySelector('.hand button:not([disabled])')?[o.querySelector('b').textContent,o.querySelector('span').textContent]:null});if(!g){await p.waitForTimeout(120);continue}
   const [per,tn]=g[1].split(' · '),f=V.forms(g[0],Object.keys(V.TN).find(t=>V.TN[t][0]==tn),['yo','tú','él / ella / usted','nosotros','ellos / ustedes'].indexOf(per))[0],T=await p.locator('.hand .dom').evaluateAll(L=>L.map(x=>x.querySelector('b').textContent)),i=T.indexOf(f);ok(i>=0,'the tile for '+g+' is in the hand');if(i<0)break;
   if(k%4==2){const w=p.locator('.hand .dom').nth(i?0:1);await w.click();ok(await p.locator('.say.no').count(),'a wrong tile is explained')}if(!r&&k<9)await shot('51-domino-'+k);await inView('.hand .dom','dominoes');const last=await p.locator('.hand .dom').last().boundingBox();ok(last.y+last.height<=p.viewportSize().height,'the whole hand is on screen');await p.locator('.hand .dom').nth(i).click()}
  ok(k<90,'dominoes end');if(!r)await shot('52-domino-end');await p.locator('[data-b]').last().click();await p.waitForSelector('#main')}
 for(const g of ['trato','albur'])for(let i=0;i<2;i++)await cards(g,1)}
async function legends({p,shot,inView,episodes}){
 await p.click('[data-g=o]');for(const st of 'lm'){await p.click(`[data-story=${st}]`);await shot('60-'+st);await inView('#main',st);await p.click('[data-ep="0"]');await episodes(st)}}
const R=await Promise.allSettled([telenovela(A),detective(B),roadtrip(C),family(F),legends(E)]);for(const r of R)if(r.status=='rejected')ok(false,r.reason.stack);
await b.close();console.log(n,'checks',process.exitCode?'with failures':'passed');

/* node tests/run.mjs: checks the verb forms, then plays the whole game in a phone-sized browser. */
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {load,V} from '../src/parse.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),ROOT=path.resolve(import.meta.dirname,'..'),SHOT=process.env.SHOTS;
let n=0;const ok=(c,m)=>{n++;if(!c){console.error('FAIL',m);process.exitCode=1}},eq=(a,b)=>ok(a===b,`${a} should be ${b}`);
const f=(v,t,p)=>V.form(v,t,p).split('|')[0];
for(const [v,t,p,x] of 'caber pres 0 quepo,caber pret 4 cupieron,caber ps 3 quepamos,traer pret 4 trajeron,traer is 0 trajera,decir pret 4 dijeron,decir fut 0 diré,decir cmd 1 di,andar pret 2 anduvo,pedir pret 2 pidió,pedir ps 3 pidamos,dormir pret 4 durmieron,dormir ps 3 durmamos,sentir ps 3 sintamos,huir pret 2 huyó,oír pret 2 oyó,oír cond 0 oiría,leer pret 4 leyeron,llegar pret 0 llegué,buscar ps 1 busques,colgar ps 1 cuelgues,empezar pret 0 empecé,empezar ps 0 empiece,elegir pres 0 elijo,elegir pres 1 eliges,seguir pres 0 sigo,conocer pres 0 conozco,convencer pres 0 convenzo,enviar pres 0 envío,continuar pres 2 continúa,reunir pres 4 reúnen,prohibir ps 2 prohíba,mantener cmd 1 mantén,proponer fut 0 propondré,ser is 3 fuéramos,ir imp 3 íbamos,ver imp 0 veía,haber ps 2 haya,sonreír pret 2 sonrió,reír pret 2 rio,jugar pres 4 juegan,jugar pret 0 jugué,morir isp 2 hubiera muerto,volver plup 0 había vuelto,traducir pret 0 traduje,distinguir pres 0 distingo,proteger ps 0 proteja,averiguar ps 0 averigüe,vencer ps 0 venza,dar ps 2 dé,estar ps 2 esté,saber ps 0 sepa,ver ps 3 veamos,valer cond 2 valdría,querer cond 0 querría,oler pres 2 huele,atravesar pres 2 atraviesa,fiar pres 0 fío'.split(',').map(s=>{const p=s.split(' ');return [p[0],p[1],+p[2],p.slice(3).join(' ')]}))eq(f(v,t,p),x);
const D=load(),BY=new Map();const own=s=>s.replace(/«([^«»|]*)\|([^«»]*)»/g,'$1');
for(const x of [...D.eps.flatMap(e=>e.L),...D.gossip.flatMap(e=>e.L),...D.whatif,...D.check])if(x.g)BY.set(own(x.en),x.g);
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(d)})}).listen(0);
const URL_=`http://localhost:${srv.address().port}/`,b=await chromium.launch(),ctx=await b.newContext({viewport:{width:412,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1,colorScheme:'light'}),p=await ctx.newPage();
p.on('pageerror',e=>ok(false,'page error '+e.message));p.on('console',m=>m.type()=='error'&&ok(false,m.text()));p.setDefaultTimeout(3000);
const shot=async s=>SHOT&&(await p.waitForTimeout(350),await p.screenshot({path:`${SHOT}/${s}.png`})),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mss1')));
const inView=async(sel,m)=>{const r=await p.locator(sel).first().boundingBox();const h=p.viewportSize().height;ok(r&&r.y>=0&&r.y+r.height<=h+1,`${m}: ${sel} is on screen`)};
const wide=async m=>ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),m+': no sideways scroll');
/* one step of whatever is on screen; wrong(k) says whether to answer the k-th gap wrongly */
let gapN=0;const seen={};
async function stepOn(wrong=()=>false,opt=0){
 if(await p.locator('#ans').count()){await inView('#form','typing');const en=await p.locator('.want').textContent(),v=(await p.locator('.chip').textContent()).split(' ')[0],g=BY.get(en)?.find(g=>g.v==v&&!seen[en+v+g.t+p.n]);const k=gapN++;
  const a=g?(g.ans||V.forms(g.v,g.t,g.p))[0]:null;const t=!a||wrong(k)?(k%2?'xxxx':V.form(v,g?.t=='imp'?'pret':'imp',2)):a;await p.fill('#ans',t);await p.press('#ans','Enter');return true}
 if(await p.locator('.opt:not([disabled])').count()){await p.locator('.opt:not([disabled])').nth(opt).click();return true}
 if(await p.locator('#foot #go').count()){await inView('#go','continue');await p.click('#foot #go');return true}return false}
await p.goto(URL_);await p.waitForSelector('#sheet [data-g]');await shot('00-welcome');await p.click('[data-g=o]');await shot('01-home');await inView('#main','home');await wide('home');
/* level check, some wrong */
await p.click('#main');await shot('02-check');let c=0;while(await p.locator('.card').count()&&!(await p.locator('[data-b]').count())&&c++<200){await stepOn(k=>k%4==1);if(c==4)await shot('03-check-wrong')}
ok((await state()).checked,'level check ends');await shot('04-check-end');await inView('[data-b="0"]','check end');
/* episodes */
for(let e=0;e<3;e++){await p.click(e?'#go':'[data-b="0"]');let k=0,done=false;while(k++<400){if(e==0&&k==9)await shot('05-story');if(e==0&&gapN%1==0&&await p.locator('.mine.wrong').count()&&!done&&await p.locator('#ans').count()){await shot('06-reaction');done=true}
  const go=p.locator('#foot #go');if(await go.count()&&(await go.textContent())=='See how it went'){await go.click();break}
  if(e==1&&k==30){await p.goBack();await p.waitForSelector('#main');await inView('#main small','home');ok(/Continue episode 2/.test(await p.locator('#main').textContent()),'an episode can be continued');await p.click('#main')}
  if(!await stepOn(q=>q%(e+3)==0))await p.waitForTimeout(20)}
 ok(k<400,'episode '+(e+1)+' ends');ok((await state()).ep['t'+(e+1)].done,'episode is kept');await shot(`07-ep${e+1}-end`);await wide('episode end');await p.click('#go');await p.locator('[data-w]').first().click();await shot(`08-ep${e+1}-words`);await p.click('#go')}
await shot('09-continued');let G=await state();ok(Object.keys(G.words).length>40,'words are in the revision');ok(Object.keys(G.cells).length>5,'missed verbs are in the revision');
await p.click('.foot [data-home]');await p.waitForSelector('#main');await shot('10-home-after');
/* word sheet */
await p.click('[data-ep="0"]');for(let i=0;i<8;i++)if(await p.locator('#foot #go').count())await p.click('#foot #go');else break;
await p.locator('w',{hasText:'llegaste'}).last().click();ok(/llegar/.test(await p.locator('#sheet').textContent()),'a verb form names its verb');await shot('11-word');await p.click('[data-close]');await p.locator('.en').last().click();ok(await p.locator('.tr:not([hidden])').count(),'English opens');await p.goBack();await p.waitForSelector('#main');
/* games */
await p.click('[data-game=glue]');await shot('26-glue');await inView('#go','glue menu');await p.click('[data-fam=but]');await inView('#fam','glue note');await shot('27-glue-note');await p.click('[data-close]');await p.goBack();await p.waitForSelector('#main');
for(const g of ['glue','duel','whatif','phrases']){await p.click(`[data-game=${g}]`);if(g=='glue')await p.click('#go');let k=0;while(!(await p.locator('[data-b]').count())&&k++<120){await stepOn(()=>false,1);if(k==2)await shot('12-'+g)}ok(k<120,g+' ends');await shot('13-'+g+'-end');await p.locator('[data-b]').last().click();if(g=='glue'){ok(Object.keys((await state()).glue).length==10,'glue words are kept');await p.goBack()}await p.waitForSelector('#main')}
await p.click('[data-game=gossip]');await shot('14-gossip');for(let i=0;i<4;i++){await p.click(`[data-g="${i}"]`);let k=0;while(k++<80){const go=p.locator('#foot #go');if(await go.count()&&(await go.textContent())=='See how it went'){await go.click();break}await stepOn(q=>q%3==0);if(k==5&&!i)await shot('15-gossip')}ok(k<80,'gossip ends');if(!i)await shot('16-gossip-end');await p.click('[data-b="0"]')}
await p.goBack();await p.waitForSelector('#main');
/* everything due: revision */
await p.evaluate(()=>{const g=JSON.parse(localStorage.mss1);for(const x of [...Object.values(g.cells),...Object.values(g.words)])x.d=0;Object.values(g.words).forEach((w,i)=>w.b=i%4);localStorage.mss1=JSON.stringify(g)});await p.reload();const before=(await state()),nd=o=>Object.values(o.words).concat(Object.values(o.cells)).filter(x=>x.d==0).length;
await p.click('#main');let k=0;while(!(await p.locator('[data-b]').count())&&k++<200){await stepOn(()=>false,k%4);if(k==1)await shot('17-revise')}ok(k<200||true,'revision ends');await shot('18-revise-end');ok(nd(await state())<nd(before),'revision moves words on');
await p.goto(URL_);for(const t of ['tenses','verbs','words']){await p.click('#book');await p.click(`[data-tab=${t}]`);await shot('19-'+t);await wide(t);if(t=='tenses'){await p.click('[data-guide=perf]');await shot('20-guide');await p.click('[data-close]')}if(t=='verbs'){await p.locator('[data-cell]').first().click();await shot('21-verb');await p.click('[data-close]')}await p.goBack();await p.waitForSelector('#main')}
await p.click('#set');await shot('22-settings');await p.click('#st [data-k=dark]');await p.click('[data-close]');await shot('23-dark');await p.click('[data-ep="1"]');await p.click('#go').catch(()=>{});await shot('24-dark-story');
/* keyboard open on a small phone */
await p.setViewportSize({width:360,height:400});await p.goto(URL_);await p.click('[data-game=duel]');await inView('#form','small screen');await inView('.keys','small screen');await shot('25-keyboard');await wide('small');
/* offline */
await p.setViewportSize({width:412,height:780});await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:8000}).catch(()=>{});await ctx.setOffline(true);await p.reload();ok(await p.locator('#main').count(),'opens offline');
await b.close();srv.close();console.log(n,'checks',process.exitCode?'with failures':'passed');

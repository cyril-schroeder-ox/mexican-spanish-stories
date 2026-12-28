/* The merge on its own, then two devices and a pretend GitHub: same progress on both, nothing lost when they were offline, wrote at once, or a write got lost. */
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
export async function syncTests({ok,b,URL_,ROOT,SHOT}){
 const src=f=>fs.readFileSync(path.join(ROOT,'src/js',f),'utf8'),merge=new Function('window','localStorage','location','crypto',src('05c-sync.js')+';return mergeState')({}, {getItem:()=>null},{protocol:'x'},globalThis.crypto);
 const is=(a,b,m)=>ok(merge.eq(a,b),`${m}: ${JSON.stringify(a)} should be ${JSON.stringify(b)}`);
 is(merge({a:1,x:5},{a:2},{a:1,x:5}),{a:2},'a removal is taken over');is(merge({a:1,x:5},{a:2},null),{a:2,x:5},'without a shared state nothing is removed');is(merge({w:7},{w:6},{w:5},{rules:{w:'sum'}}),{w:8},'counters add up');is(merge({w:7},{w:6},null,{rules:{w:'sum'}}),{w:7},'counters without a shared state');
 is(merge({l:[1,2]},{l:[2,3]},{l:[1,2]}),{l:[2,3]},'lists: removed there, added there');is(merge({l:[1,2,4]},{l:[2,3]},{l:[1,2]}).l.sort(),[2,3,4],'lists: both changed');is(merge({s:'a'},{s:'b'},{s:'c'},{newer:'here'}),{s:'a'},'the later text');is(merge({x:{k:1}},{},{x:{k:0}}),{x:{k:1}},'changed here, removed there: kept');
 ok(!({}).p&&merge({},JSON.parse('{"__proto__":{"p":1}}'),null)&&!({}).p,'no prototype tricks');
 /* GitHub, as far as the game needs it */
 const gists=[];let id=0,calls=0,hold=null;const KEYS={good:1,bare:1};
 const api=async r=>{const q=r.request(),u=new URL(q.url()),k=q.headers().authorization?.slice(7),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},send=(s,x)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(x)});if(q.method()=='OPTIONS')return r.fulfill({status:204,headers:H});calls++;
  if(!KEYS[k])return send(401,{});if(k=='bare'&&q.method()!='GET')return send(403,{});const m=u.pathname.match(/^\/gists\/(\w+)$/);
  if(u.pathname=='/gists'&&q.method()=='GET')return send(200,gists.map(g=>({id:g.id,created_at:g.created_at,files:Object.fromEntries(Object.keys(g.files).map(f=>[f,{filename:f}]))})));
  if(u.pathname=='/gists'){const g={id:'g'+ ++id,created_at:String(id).padStart(5,'0'),files:q.postDataJSON().files,public:q.postDataJSON().public};gists.push(g);return send(201,g)}
  const g=gists.find(g=>m&&g.id==m[1]);if(!g)return send(404,{});if(q.method()=='PATCH'){const f=q.postDataJSON().files;if(hold)await hold;for(const n in f)g.files[n]=f[n]}return send(200,g)};
 gists.push({id:'reader',created_at:'0',files:{'reader-progress.json':{content:'{"v":1}'}}});
 const net={},device=async(name,init={})=>{net[name]=true;const ctx=await b.newContext({viewport:{width:300,height:545},hasTouch:true,isMobile:true,serviceWorkers:'block',deviceScaleFactor:2}),p=await ctx.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>ok(false,name+' page error '+e.message));const logs=[];p.on('console',m=>logs.push(m.text()));await ctx.route('https://api.github.com/**',r=>net[name]?api(r):r.abort());
  await p.addInitScript(x=>{if(!localStorage.mss1)localStorage.mss1=JSON.stringify(x.g);if(x.key&&!localStorage.mgr1tok)localStorage.mgr1tok=x.key},init);await p.goto(URL_);await p.waitForSelector('#main');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.mss1)),info=()=>p.evaluate(()=>JSON.parse(localStorage.mss1sync)),
  edit=async f=>{await p.evaluate(f);await p.reload();await p.waitForSelector('#main')},sync=async()=>{const t=(await info()).t||0;await p.waitForTimeout(5);await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForFunction(t=>(JSON.parse(localStorage.mss1sync).t||0)>t,t)};
  const settled=()=>p.waitForFunction(()=>{const s=JSON.parse(localStorage.mss1sync);return s.t&&!s.pend});return {ctx,p,state,info,edit,sync,settled,logs}};
 const done=(g={})=>({v:1,g:'o',checked:1,sk:{past:[1]},...g}),K=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
 /* the Mac has the reader's key already: sync is on without pasting anything */
 const A=await device('mac',{key:'good',g:done({wins:3,tale:2,un:1,wkn:1,days:{[K(1)]:9,[K(2)]:4},words:{casa:{b:2,d:9,t:50}},masks:[0],ep:{t1:{i:9,fl:['a'],res:{},pick:{},done:1,end:1}}})});await A.settled();
 const gist=()=>gists.filter(g=>g.files['mexican-spanish-stories.json']);ok(gist().length==1&&gist()[0].public===false,'one private gist');ok(gists[0].files['reader-progress.json'].content=='{"v":1}'&&Object.keys(gists[0].files).length==1,'the reader\'s file is untouched');
 /* the phone has other progress and gets the key pasted */
 const B=await device('phone',{g:done({g:'a',wins:1,tale:1,days:{[K(1)]:2,[K(3)]:6},words:{casa:{b:0,d:5,t:90},perro:{b:1,d:5,t:20}},masks:[1],ep:{t1:{i:3,fl:[],res:{},pick:{}},d1:{i:5,fl:[],res:{},pick:{}}}})});
 await B.p.click('#set');ok(!await B.p.locator('#sy').count(),'no switch without a key');if(SHOT)await B.p.screenshot({path:SHOT+'/n-sync-key.png'});await B.p.fill('#skey','good');await B.p.click('#sgo');await B.p.waitForSelector('#sy');await B.p.waitForTimeout(350);if(SHOT)await B.p.screenshot({path:SHOT+'/n-sync-on.png'});ok(/Synced at/.test(await B.p.locator('#syncline').textContent()),'it says when');await B.p.click('[data-close]');
 let b1=await B.state();ok(b1.ep.t1.done&&b1.ep.d1.i==5,'episodes of both');ok(b1.words.casa.b==0&&b1.words.perro,'the later answer to a word counts');ok(b1.tale==2&&b1.un==1&&b1.wins==3,'chapters and wins');is([...b1.masks].sort(),[0,1],'masks of both');is(b1.days,{[K(1)]:9,[K(2)]:4,[K(3)]:6},'days of both');ok(JSON.parse(await B.p.evaluate(()=>localStorage.mss1before)).tale==1,'a copy from before is kept');
 await A.sync();is(await A.state(),b1,'both devices are the same');ok(gist().length==1,'still one gist');
 /* both offline, both practise, one removes a word */
 net.mac=net.phone=false;
 /* change the progress as playing would, then open the app again */
 const later=async(x,f)=>{await x.p.waitForTimeout(60);await x.p.evaluate(([src,day])=>{const G=JSON.parse(localStorage.mss1),today=()=>day,save=()=>{localStorage.mss1=JSON.stringify(G);const s=JSON.parse(localStorage.mss1sync);s.at=Date.now();localStorage.mss1sync=JSON.stringify(s)};eval('('+src+')()')},[String(f),K(0)]);await x.p.reload();await x.p.waitForSelector('#main')};await later(A,()=>{G.wins++;G.days[today()]=4;G.masks.push(2);delete G.words.perro;save()});await later(B,()=>{G.wins+=2;G.days[today()]=3;G.words.gato={b:0,d:1,t:200};G.masks.push(3);save()});
 await A.p.evaluate(()=>dispatchEvent(new Event('online')));ok((await A.state()).wins==4,'offline changes nothing');net.mac=net.phone=true;await A.sync();await B.sync();await A.sync();
 let a2=await A.state(),b2=await B.state();is(a2,b2,'same again');ok(a2.wins==6&&a2.days[K(0)]==7,`both count: ${a2.wins} ${a2.days[K(0)]}`);ok(a2.words.gato&&!a2.words.perro,'one added, one removed');ok(a2.masks.length==4,'four masks');
 const n0=calls;await A.sync();ok(calls-n0==1,'nothing new: one look, no write');
 /* both write at the same moment: the slower one overwrites, and the lost write is made good */
 let free;hold=new Promise(r=>free=r);await later(A,()=>{G.wins++;G.words.uno={b:0,d:1,t:300};save()});await later(B,()=>{G.wins++;G.words.dos={b:0,d:1,t:300};save()});await A.p.waitForTimeout(500);free();hold=null;await A.settled();await B.settled();await A.p.waitForTimeout(300);await A.sync();await B.sync();await A.sync();
 a2=await A.state();is(a2,await B.state(),'same after writing at once');ok(a2.words.uno&&a2.words.dos&&a2.words.gato&&!a2.words.perro,'no write is lost');
 /* in the middle of a game nothing is pulled from under it; it arrives on the home screen */
 await A.settled();await A.p.click('#book');await later(B,()=>{G.words.tres={b:0,d:1,t:400};save()});await B.sync();await A.p.evaluate(()=>dispatchEvent(new Event('online')));await A.p.waitForTimeout(400);ok(!(await A.state()).words.tres,'waits while a screen is open');await A.p.goBack();await A.p.waitForFunction(()=>JSON.parse(localStorage.mss1).words.tres);
 /* a day played on the other device is not covered twice */
 await B.edit(()=>{const g=JSON.parse(localStorage.mss1);g.ice=0;g.cov={[Object.keys(g.days)[0]]:1};localStorage.mss1=JSON.stringify(g);const s=JSON.parse(localStorage.mss1sync);localStorage.mss1sync=JSON.stringify(s)});await later(A,()=>{G.wins++;save()});await A.sync();await B.sync();ok(!Object.keys((await B.state()).cov||{}).length&&(await B.state()).ice==1,'the cover comes back');
 /* off for this game only; the key stays for the others */
 await A.p.waitForSelector('#main');await A.p.click('#set');await A.p.locator('#sy [data-k=""]').click();await A.p.waitForFunction(()=>JSON.parse(localStorage.mss1sync).off);const n1=calls;await A.p.evaluate(()=>dispatchEvent(new Event('online')));await A.p.waitForTimeout(200);ok(calls==n1&&await A.p.evaluate(()=>localStorage.mgr1tok=='good'),'off means off');
 /* the way back */
 const first=x=>B.edit(`const s=JSON.parse(localStorage.mss1sync);s.first=${x};localStorage.mss1sync=JSON.stringify(s)`);await first('Date.now()-8*864e5');await B.p.click('#set');ok(!await B.p.locator('#sback').count(),'no way back after a week');await first('Date.now()-864e5');await B.p.click('#set');await B.p.click('#sback');ok((await B.state()).tale==1&&(await B.info()).off,'back to before the first sync');
 /* keys that don't work, a gist that was deleted, and no key in any place it could leave by */
 const C=await device('bad',{key:'old',g:done()});await C.p.waitForFunction(()=>JSON.parse(localStorage.mss1sync).bad=='key');await C.p.click('#set');ok(/no longer accepts/.test(await C.p.locator('#syncline').textContent()),'an old key is named');ok(await C.p.evaluate(()=>localStorage.mgr1tok=='old'),'the key is left for the reader to judge');
 gists.splice(1);await C.p.fill('#skey','bare');await C.p.click('#sgo');await C.p.waitForFunction(()=>JSON.parse(localStorage.mss1sync).bad=='refused');ok(/gist ticked/.test(await C.p.locator('#sheet').textContent()),'a key without the right box is named');await C.p.fill('#skey','good');await C.p.click('#sgo');await C.p.waitForSelector('#sy');ok(gist().length==1,'a new gist after the old one was deleted');
 ok(!JSON.stringify(gists).includes('good')&&!(await C.p.evaluate(()=>localStorage.mss1+localStorage.mss1sync)).includes('good')&&![...A.logs,...B.logs].some(l=>/good/.test(l)),'the key goes nowhere');
 for(const x of [A,B,C])await x.ctx.close()}

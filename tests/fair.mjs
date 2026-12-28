/* Can somebody who has to read win? Every game on a small phone: what can be tapped is big enough and not covered;
   and the games against the clock at the speed of a learner who reads one thing at a time, in real time. */
import {taqBot} from './taqueria-bot.mjs';
const SMALL={cross:20,streets:34};/* the crossword takes the cell nearest to the finger; every corner of the town answers to its whole block */
const small=min=>{const out=[];for(const e of document.querySelectorAll('button,[role=button],input,[data-x]')){if(e.disabled||e.closest('[hidden],.keys')||e.matches('.en,.pin')||!e.getClientRects().length)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(y<60||y>innerHeight-4)continue;
  const t=document.elementFromPoint(x,y),mine=t&&(t==e||e.contains(t));if(mine?Math.min(r.width,r.height)<min:!e.closest('.scroll,.card,.home'))out.push(`${(e.getAttribute('aria-label')||e.textContent||e.dataset.x).trim().slice(0,20)} ${Math.round(r.width)}x${Math.round(r.height)}${mine?'':' covered'}`)}return out};
export async function fairTests({ok,b,URL_,D}){
 const phone=async(name,f)=>{const c=await b.newContext({viewport:{width:300,height:545},hasTouch:true,isMobile:true}),p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>ok(false,'fair '+name+' '+e.message));
  await p.addInitScript(()=>{localStorage.mss1||(localStorage.mss1=JSON.stringify({v:1,g:'o',checked:1,sk:{past:[1]},masks:[0,1,2,3,4]}))});await p.goto(URL_);
  const open=async g=>{for(const st of 'tdrflms'){if(await p.locator(`[data-game=${g}]`).count())break;await p.click(`[data-story=${st}]`)}await p.click(`[data-game=${g}]`)};
  await f(p,open).catch(e=>ok(false,'fair '+name+': '+e.message));await c.close()};
 const all='fonda gossip whatif lies said streets signs spain glue pairs trato albur domino loteria market refran fix tabu cross race lucha taqueria radio phrases modales mundo'.split(' ');
 const taps=n=>phone('taps',async(p,open)=>{for(let i=n;i<all.length;i+=3){const g=all[i];await open(g);for(let k=0;k<3;k++){await p.waitForTimeout(150);const L=await p.evaluate(small,SMALL[g]||(g=='fix'?34:28));ok(!L.length,`${g}: too small or covered: ${L.slice(0,4).join('; ')}`);if(!await p.evaluate(()=>{const e=document.querySelector('[data-g="0"],.foot #go:not([disabled]),.opt:not([disabled])');e?.click();return !!e}))break}await p.goto(URL_)}});
 const T=Object.fromEntries(D.triggers.map(t=>[t.es,t.s]));
 await Promise.all([0,1,2].map(taps).concat([
  phone('piñatas',async(p,open)=>{await open('pinatas');const seen=[],t0=Date.now();while(Date.now()-t0<42000&&!await p.locator('#go').count()){
    /* the lowest one not read yet; nearly three seconds to read it and make up your mind */
    const s=await p.evaluate(S=>{const e=[...document.querySelectorAll('.pin:not(.safe)')].filter(e=>!e.dataset.read&&e.getBoundingClientRect().top>70).sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0];if(!e)return null;e.dataset.read=1;return e.textContent.trim()},seen);
    if(!s){await p.waitForTimeout(100);continue}await p.waitForTimeout(2700);seen.push(s);if(T[s]){const r=await p.evaluate(s=>{const e=[...document.querySelectorAll('.pin')].find(e=>e.textContent.trim()==s),r=e?.getBoundingClientRect();return r&&[r.x+r.width/2,r.y+r.height/2]},s);if(r)await p.touchscreen.tap(...r)}}
   ok(seen.length>4&&await p.locator('.lives .off').count()==0,`piñatas at reading speed: ${seen.length} read, ${await p.locator('.lives .off').count()} lives lost`)}),
  phone('race',async(p,open)=>{await open('race');const t0=Date.now();let n=0;while(Date.now()-t0<42000&&!await p.locator('#go').count()){const i=await p.evaluate(()=>{const g=document.querySelector('.gate:last-child');if(g.dataset.read)return -1;g.dataset.read=1;return [...g.children].findIndex(e=>e.dataset.r=='1')});if(i<0){await p.waitForTimeout(100);continue}
    await p.waitForTimeout(6000);const r=await p.locator('#field').boundingBox();await p.touchscreen.tap(r.x+r.width*(i*2+1)/6,r.y+r.height/2);n++}ok(n>1&&!await p.locator('.lives .off').count(),`the race at reading speed: ${n} signs`)}),
  phone('taquería',async(p,open)=>{await open('taqueria');for(let k=0;k<2;k++){await p.waitForTimeout(17000);const o=taqBot(await p.locator('#order .bub').textContent(),null,taqBot.last);taqBot.last=o;
    /* a taco too many can be taken off again */
    const w=Object.keys(o.t)[0];for(let i=0;i<5;i++)await p.click(`[data-k=${w}]`);for(const [m,c] of Object.entries(o.t))for(let i=0;i<c;i++)await p.click(`[data-k=${m}]`);for(const x of o.tops)await p.click(`[data-k="${x}"]`);if(o.go)await p.click('[data-k=llevar]');if(o.drink)await p.click(`[data-k=${o.drink}]`);await p.click('#serve');ok(await p.locator('.say.ok').count(),'the taquería at reading speed');await p.click('#go')}}),
  phone('lucha',async(p,open)=>{await open('lucha');await p.click('#go');await p.waitForTimeout(12000);await p.locator('.hold').first().click();await p.waitForTimeout(17000);ok(await p.locator('#hpme').evaluate(e=>e.style.width)=='100%','the last opponent leaves half a minute for a hold');
   await p.fill('#ans','xxxx');await p.press('#ans','Enter');await p.click('#go');ok(await p.locator('.hold').count()==3,'a wrong hold is not the end')})]));
}

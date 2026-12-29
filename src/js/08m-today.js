/* ---- today: a few reviews, one game, and a chapter that stops at the exciting part ----
   Replaces the button for daily revision. Every seventh day in a row opens a chapter of the cat's story, and what is open stays open.
   G.day {d,i,g} where today's round stands · G.tale chapters read · G.un chapters of the cat's story opened, G.wkn weeks of this run already rewarded
   G.ice days that can still be covered, G.cov the days that were */
let TURN=null;
const TALE='El departamento 302',CAT='Las siete vidas de Timbre';
const DGAMES={lucha:()=>fight(Math.max(0,RUDOS.findIndex((r,i)=>!(G.masks||[]).includes(i)))),whatif:()=>whatIf(),pinatas:()=>pinatas(),phrases:()=>phrases(),race:()=>race(),said:()=>heSaid(),lies:()=>lies(),fix:()=>fixit()},DG=Object.keys(DGAMES);
const dayDone=()=>G.day?.d==today()&&G.day.i>2;
/* the day's chapter: the serial first, then the next piece of a story not finished yet */
const chapter=()=>{const n=G.tale||0;if(n<DATA.hoy.length)return {ep:DATA.hoy[n],serial:n};for(const k of [G.story,...Object.keys(STORIES)]){const ep=epsOf(k).find(e=>!G.ep[e.id]?.done);if(ep)return {ep}}return null};
function dayGo(){if(G.day?.d!=today()){G.day={d:today(),i:0,g:DG[(G.dayn=(G.dayn??Math.random()*DG.length|0)+1)%DG.length]};save()}
 dayStep()}
/* a round begun before midnight is played to its end */
function dayStep(){const on=i=>{G.day.i=i;save();dayStep()};
 if(G.day.i==0){TURN=()=>on(1);return revise(6)}
 if(G.day.i==1){TURN=()=>on(2);return DGAMES[G.day.g]()}
 TURN=null;const c=chapter();if(!c)return dayEnd(null);
 play(c.ep,{part:c.serial==null?12:0,over:S=>{if(c.serial!=null)G.tale=c.serial+1;recapDue()?recap(()=>dayEnd(c,S)):dayEnd(c,S)}})}
/* a week in a row opens the next chapter; after the last one the cat begins again, and other choices are possible */
function award(){const s=streak(),w=s/7|0;if(w<(G.wkn||0))G.wkn=w;const n=w-(G.wkn||0);if(n<1)return null;for(let i=0;i<n;i++){const k=(G.un||0)%DATA.gato.length;if((G.un||0)>=DATA.gato.length)delete G.ep[DATA.gato[k].id];G.un=(G.un||0)+1}G.wkn=w;G.ice=Math.min(2,iceN()+1);return (G.un-1)%DATA.gato.length}
const weekDots=s=>{const n=s?(s-1)%7+1:0;return `<div class="week" role="img" aria-label="${n} of 7 days">${[0,1,2,3,4,5,6].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`};
const leftDays=s=>7-s%7;
function dayEnd(c,S){G.day.i=3;worked();const u=award(),s=streak();save();const h=c&&(c.serial!=null||S)?ending(c.ep,S):null,more=c&&c.serial==null&&!S,last=c&&(c.serial==null?epsOf(c.ep.st).at(-1)==c.ep:c.serial==DATA.hoy.length-1);
 screen(`${head(u==null?'Done for today':`${s} days in a row`)}<main class="card">${h?`<p class="big hook">${es(h[0])}</p>${enT(h[1])}<p class="mute">${last?'The end.':'To be continued tomorrow.'}</p>`:more?`<p class="big hook">${es(c.ep.es)}</p><p class="mute">To be continued.</p>`:'<p class="big hook">Hasta mañana.</p>'}
  ${weekDots(s)}<p>${u==null?`${s>1?`${s} days in a row. `:''}${leftDays(s)==1?'Tomorrow opens':`${leftDays(s)} more open`} chapter ${(G.un||0)%DATA.gato.length+1} of <i>${CAT}</i>.`:`Chapter ${u+1} of <i>${CAT}</i> is open.`}</p></main><footer class="foot">${u==null?'<button class="btn" id="go">Done</button>':`<button class="btn" id="go">Read ${DATA.gato[u].es}</button><button class="btn sec" data-home style="margin-top:8px">Later</button>`}</footer>`);
 $('go').onclick=u==null?goHome:()=>catPlay(u)}
const catPlay=k=>play(DATA.gato[k],{over:()=>{const e=DATA.gato[k].next[0],more=k+1<Math.min(G.un,DATA.gato.length);screen(`${head(DATA.gato[k].es)}<main class="card"><p class="big hook">${es(e[0])}</p>${enT(e[1])}</main><footer class="foot"><button class="btn" id="go">${more?'Next chapter':'Done'}</button></footer>`);$('go').onclick=more?()=>catPlay(k+1):goHome}});
function catBook(){enter();const n=Math.min(G.un||0,DATA.gato.length),s=streak();screen(`${head(CAT)}<main class="scroll">${DATA.gato.slice(0,n).map((e,i)=>`<button class="row" data-c="${i}"><span><b>${i+1}. ${e.es}</b></span><em>${G.ep[e.id]?.done?'':'New'}</em></button>`).join('')}${n<DATA.gato.length?`<p class="mute" style="padding:14px 0">Chapter ${n+1} opens ${leftDays(s)==1?'after one more day':`after ${leftDays(s)} more days in a row`}.</p>`:''}</main>`);
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>catPlay(+b.dataset.c))}

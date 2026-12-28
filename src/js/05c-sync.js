/* ---- the same progress on several devices ----
   Shared by the games. Progress goes to a private GitHub gist of the player's own, one gist and one file for each game, and comes back merged.
   The key is the one the reader keeps (all apps live at one address), so it is pasted once for each device. It is only ever sent to api.github.com.

     makeSync({name:'mss1',             prefix of what is kept here: mss1sync, mss1before
               file:'mexican-spanish-stories.json', title:'Mexican Spanish Stories progress',
               get:()=>G, set:x=>{…},   the progress as plain data, and how to put merged progress in its place and store it
               busy:()=>deep,           true while a game holds parts of the progress: merging waits, sending does not
               rules:{'days.*':'sum'},  how to merge what both devices changed, see below
               fix:x=>{…},              puts merged progress in order, if needed
               show:changed=>{…}})      after every attempt; changed is true when the progress on this device is new

   Merging compares both sides with the last state they shared. What only one side changed is taken from that side, removals too.
   What both changed: objects key by key, lists as sets, numbers the larger one, anything else from the side that changed last, unless a rule for
   the path (* stands for any key) says 'sum', 'max', 'newer', 'local' or is a function (here,there,before). Without a shared state nothing is removed.
   The file counts the times each device wrote it. When a write of this device was overwritten by another one, that shows, and the shared state is not trusted. */
const mergeState=(()=>{const obj=x=>x&&typeof x=='object'&&!Array.isArray(x);
 const eq=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!='object'||typeof b!='object'||Array.isArray(a)!=Array.isArray(b))return false;const A=Object.keys(a).filter(k=>a[k]!==undefined),B=Object.keys(b).filter(k=>b[k]!==undefined);return A.length==B.length&&A.every(k=>eq(a[k],b[k]))};
 const merge=(here,there,before,{rules={},newer='there'}={})=>{const has=before!=null,R=Object.entries(rules).map(([k,v])=>[k.split('.'),v]);
  const go=(l,r,b,path)=>{if(eq(l,r))return l;if(has){if(eq(l,b))return r;if(eq(r,b))return l}if(l===undefined)return r;if(r===undefined)return l;
   const rule=R.find(([p])=>p.length==path.length&&p.every((x,i)=>x=='*'||x==path[i]))?.[1];
   if(typeof rule=='function')return rule(l,r,b);if(rule=='local')return l;if(rule=='newer')return newer=='here'?l:r;
   if(typeof l=='number'&&typeof r=='number')return rule=='sum'&&has?Math.max(l,r,l+r-(+b||0)):Math.max(l,r);
   if(obj(l)&&obj(r)){const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){if(k=='__proto__')continue;const v=go(l[k],r[k],obj(b)?b[k]:undefined,[...path,k]);if(v!==undefined)o[k]=v}return o}
   if(Array.isArray(l)&&Array.isArray(r)){const J=x=>JSON.stringify(x),L=new Set(l.map(J)),N=new Set(r.map(J)),B=new Set((Array.isArray(b)?b:[]).map(J));return [...new Set([...L,...N])].filter(x=>L.has(x)&&N.has(x)||!B.has(x)).map(x=>JSON.parse(x))}
   return newer=='here'?l:r};
  return go(here,there,has?before:undefined,[])};
 return Object.assign(merge,{eq})})();
const SYNCKEY='mgr1tok';
function makeSync(o){const API='https://api.github.com',SK=o.name+'sync',copy=x=>JSON.parse(JSON.stringify(x));let st={},busy=false,again=false,timer=0;
 try{st=JSON.parse(localStorage.getItem(SK)||'{}')}catch{}
 const keep=()=>{try{localStorage.setItem(SK,JSON.stringify(st));return true}catch{return false}},key=()=>{try{return localStorage.getItem(SYNCKEY)||''}catch{return ''}};
 const can=!window.claude&&/^http/.test(location.protocol),on=()=>can&&!!key()&&!st.off;
 if(st.seen&&!st.first){st.first=Date.now();keep()}
 if(!st.dev){st.dev=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(36)).join('');keep()}
 const call=async(path,opt={})=>{const r=await fetch(API+path,{cache:'no-store',...opt,headers:{Authorization:'Bearer '+key(),Accept:'application/vnd.github+json',...(opt.body?{'Content-Type':'application/json'}:{})}});if(!r.ok)throw {status:r.status};return r.json()};
 /* the oldest gist with this file, so that two devices that both made one end up in the same place */
 const find=async()=>{let F=[];for(let p=1;p<=10;p++){const a=await call(`/gists?per_page=100&page=${p}`);F.push(...a.filter(g=>g.files&&g.files[o.file]));if(a.length<100)break}return F.sort((a,b)=>a.created_at<b.created_at?-1:1)[0]?.id};
 const pack=(s,v)=>JSON.stringify({app:o.name,v,at:st.at||Date.now(),s});
 /* one window at a time; what another window of this browser has shared since is read first */
 const run=()=>navigator.locks?navigator.locks.request(SK,once):once();
 async function once(){if(!on())return;if(navigator.onLine===false)return done('offline');if(busy){again=true;return}busy=true;try{st={...JSON.parse(localStorage.getItem(SK)||JSON.stringify(st)),at:st.at}}catch{}clearTimeout(timer);timer=0;let changed=false,res='ok';
  try{if(!st.gist)st.gist=await find();
   if(!st.gist){await call('/gists',{method:'POST',body:JSON.stringify({description:o.title,public:false,files:{[o.file]:{content:JSON.stringify({app:o.name,v:{},at:0,s:null})}}})});st.gist=await find();if(!st.gist)throw {status:0}}
   let g;try{g=await call('/gists/'+st.gist)}catch(e){if(e.status==404){delete st.gist;keep();if(!run.retry){run.retry=true;again=true}}throw e}run.retry=false;
   const f=g.files?.[o.file];let txt=f?.content||'';if(f?.truncated)txt=await(await fetch(f.raw_url,{cache:'no-store'})).text();
   let R=null;try{R=JSON.parse(txt)}catch{}if(R&&(R.app!=o.name||typeof R.v!='object'))R=null;const v={...(R?.v||{})},mine=v[st.dev]||0;
   if(st.pend){if(mine==st.pend.n){st.base=st.pend.s;st.n=st.pend.n}delete st.pend}
   const base=st.base&&mine>=(st.n||0)?st.base:null,there=R?.s||null,here=copy(o.get()),same=mergeState.eq;
   let out=here;
   if(there){const merged=mergeState(here,there,base,{rules:o.rules,newer:base&&(st.at||0)>(R.at||0)?'here':'there'});if(o.fix)o.fix(merged);changed=!same(here,merged);
    if(changed){if(o.busy?.()){const only=base&&same(base,there);if(!only){changed=false;st.wait=1;throw {status:-1}}changed=false}
     else{if(!st.seen){st.first=Date.now();try{localStorage.setItem(o.name+'before',JSON.stringify(here))}catch{throw {status:-2}}}o.set(copy(merged));out=merged}}}
   st.seen=1;delete st.wait;
   if(!there||!same(there,out)){const n=(st.n||0)>mine?st.n+1:mine+1;v[st.dev]=n;st.pend={n,s:out};keep();await call('/gists/'+st.gist,{method:'PATCH',body:JSON.stringify({files:{[o.file]:{content:pack(out,v)}}})});st.n=n;delete st.pend}else st.n=mine;
   st.base=out;st.t=Date.now();delete st.bad}
  catch(e){const s=e?.status;res=s==401?'key':s==403||s==404&&!st.gist?'refused':s==-1?'later':s==-2?'full':'offline';if(res=='key'||res=='refused')st.bad=res}
  busy=false;keep();done(res,changed);if(again){again=false;timer=setTimeout(run,1500)}}
 const done=(res,changed)=>{api.last=res;o.show?.(!!changed)};
 const api={last:'',run,can,on,key:()=>!!key(),bad:()=>st.bad||'',time:()=>st.t||0,off:()=>!!st.off,
  /* call after every change of the progress: it is sent a little later, several changes at once */
  touch(){st.at=Date.now();if(on()&&!timer)timer=setTimeout(()=>{timer=0;run()},20000)},
  use(k){try{localStorage.setItem(SYNCKEY,k.trim())}catch{}delete st.bad;delete st.gist;delete st.off;keep();return run()},
  turn(x){if(x)delete st.off;else st.off=1;keep();return x?run():undefined},
  /* progress was replaced by hand: compare with nothing, so that no other device loses anything */
  forget(){delete st.base;delete st.pend;keep()},
  /* the copy from before the first merge, for a week: later it would only throw away what came since */
  before(){try{if(!(Date.now()-st.first<6048e5))return null;return JSON.parse(localStorage.getItem(o.name+'before')||'null')}catch{return null}},
  start(){if(!can)return;addEventListener('online',run);document.addEventListener('visibilitychange',()=>run());setInterval(run,3e5);run()}};
 return api}

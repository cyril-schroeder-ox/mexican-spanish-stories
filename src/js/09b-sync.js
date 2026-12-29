/* ---- how this game's progress is merged, and the switch in the settings; the helper is 05c-sync.js ---- */
const cardRule=(l,r)=>(l.t||0)!=(r.t||0)?(l.t||0)>(r.t||0)?l:r:l.b>=r.b?l:r;
const RULES={'cells.*':cardRule,'words.*':cardRule,'glue.*':cardRule,'days.*':'sum',wins:'sum','sk.*':'newer',acc:'newer','gos.*':'newer','phr.*':'newer',cross:'newer',story:'local',rude:'newer',note2:'local',
  /* an episode: the copy that got further */
  'ep.*':(l,r)=>{const far=x=>(x.end?1e6:0)+(x.i||0),a=far(l)>=far(r)?l:r;return {...a,...(l.done||r.done?{done:1}:{})}},
  /* a fonda is one piece: the one that got further */
  fonda:(l,r)=>{const far=x=>[x.run,x.d,Object.values(x.ep||{}).reduce((a,e)=>a+(e.i||0),0)],[a,b]=[far(l),far(r)],i=a.findIndex((x,k)=>x!=b[k]);return i<0||a[i]>b[i]?l:r},
  day:(l,r)=>l.d!=r.d?l.d>r.d?l:r:l.i>=r.i?l:r,
  notes:(l,r)=>{const k=({ok,...x})=>JSON.stringify(x),M=new Map();for(const x of [...l,...r]){const y=M.get(k(x));M.set(k(x),y?{...y,...(y.ok||x.ok?{ok:1}:{})}:x)}return [...M.values()].slice(0,60)}};
const SYNC=makeSync({name:'mss1',file:'mexican-spanish-stories.json',title:'Mexican Spanish Stories progress',get:()=>{if(!deep)pull();try{return JSON.parse(stored())||G}catch{return G}},set:replaceG,busy:()=>deep,
 rules:RULES,
 /* a day practised on the other device needs no cover */
 fix:x=>{for(const d of Object.keys(x.cov||{}))if(x.days?.[d]){delete x.cov[d];x.ice=Math.min(2,(x.ice??1)+1)}},
 show:changed=>{if(changed&&!deep){if($('sheet').querySelector('[data-g]')&&G.g)closeSheet();home()}const e=$('syncline');if(e)e.textContent=syncText()}});
afterSave=SYNC.touch;
const syncText=()=>{const t=SYNC.time(),d=new Date(t),b=SYNC.bad();if(b=='key')return 'GitHub no longer accepts this key. Paste a new one.';if(b)return 'This key may not store progress. Make one with the box gist ticked.';if(SYNC.last=='full')return 'This device is out of storage, so nothing was merged.';if(!t)return navigator.onLine===false?'Starts when you are online.':'Connecting…';
 return `Synced ${d.toDateString()==new Date().toDateString()?'at '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([],{day:'numeric',month:'long'})}.`};
const syncBox=()=>{if(!SYNC.can)return '';const need=!SYNC.key()||SYNC.bad();
 return `<p>Same progress on your other devices</p>${need?`<p class="mute">${SYNC.key()?`<span id="syncline">${syncText()}</span>`:'Make a GitHub key with the box gist ticked and paste it here, once on each device.'} <a href="https://github.com/settings/tokens/new?scopes=gist&description=Language%20games" target="_blank" rel="noopener">Get a key</a></p><input class="line" id="skey" type="password" autocomplete="off" placeholder="GitHub key" aria-label="GitHub key"><button class="btn sec" id="sgo">Connect</button>`:
  `<div class="seg" id="sy"><button data-k="1" aria-pressed="${!SYNC.off()}">On</button><button data-k="" aria-pressed="${SYNC.off()}">Off</button></div>${SYNC.off()?'':`<p class="mute" id="syncline">${syncText()}</p>`}`}${SYNC.before()?'<button class="btn sec" id="sback">Undo the first sync</button>':''}`};
const syncWire=()=>{const seen=p=>Promise.resolve(p).then(()=>$('skey')||$('sy')?settings():0);
 if($('sgo'))$('sgo').onclick=()=>{const k=$('skey').value.trim();if(!k)return $('skey').focus();$('skey').value='';$('sgo').textContent='Connecting…';seen(SYNC.use(k))};
 if($('sy'))$('sy').onclick=e=>{const k=e.target.dataset.k;if(k!=null)seen(SYNC.turn(!!k))};
 if($('sback'))$('sback').onclick=()=>{const x=SYNC.before();SYNC.turn(false);SYNC.forget();replaceG(x);closeSheet();home();toast('This device is back to its own progress. Sync is off')}};

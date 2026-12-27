/* node src/build.mjs: checks the texts, then writes the app to the repository root (GitHub Pages) and dist/claude/ (Claude artifact). */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {load,texts} from './parse.mjs';
const SRC=path.dirname(fileURLToPath(import.meta.url)),OUT=path.dirname(SRC),rd=p=>fs.readFileSync(path.join(SRC,p),'utf8');
const D=load(),mods=fs.readdirSync(path.join(SRC,'js')).sort();
/* every word a player can tap needs a meaning, every marked phrase a card */
const {lookup}=new Function('DATA',rd('js/01-verbs.js')+rd('js/02-lookup.js')+';return {lookup}')(structuredClone(D)),miss=new Set(),keys=new Set(D.vocab.map(v=>v.k));
for(const t of [...texts(D),...rd('js/08-drill.js').match(/const DUEL='([^']+)'/)[1].split(';').map(x=>x.split(':')[1]),'Ayer anoche siempre otra vida mañana ojalá si todo sería distinto para entonces ya no estaríamos aquí ¡A ver, otra vez, despacito! Carretera a Oaxaca. Cinco en un vocho.']){for(const m of t.matchAll(/\[([^\]|]+)(?:\|([^\]]+))?\]/g))if(!keys.has(m[2]||m[1].toLowerCase()))miss.add('card: '+(m[2]||m[1]));
 for(const i of [1,2])for(const w of t.replace(/«([^«»|]*)\|([^«»]*)»/g,'$'+i).replace(/\[([^\]|]+)(\|[^\]]+)?\]/g,'$1').replace(/\{[^}]+\}/g,' ').match(/\p{L}+/gu)||[])if(!lookup(w))miss.add(w)}
if(miss.size){console.error('No meaning for:',[...miss].join(', '));process.exit(1)}
const b64=f=>'data:font/woff2;base64,'+fs.readFileSync(path.join(SRC,'assets',f)).toString('base64');
const html=rd('index.src.html').replace('@@include style.css',()=>rd('style.css')).replace('__TITLE__',b64('title.woff2')).replace('__TEXT__',b64('text.woff2')).replace('__ITALIC__',b64('italic.woff2')).replace('__DATA__',()=>JSON.stringify(D).replace(/</g,'\\u003c')).replace('@@js',()=>mods.map(m=>rd('js/'+m)).join('\n'));
fs.mkdirSync(path.join(OUT,'dist/claude'),{recursive:true});fs.writeFileSync(path.join(OUT,'dist/claude/index.html'),html);
const head='<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#4b0f45">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="mask-192.png">\n<meta name="mobile-web-app-capable" content="yes">\n';
/* Updates as in the sibling apps: look on open and on return; reload at once when just opened or hidden, otherwise on the next return. */
const sw=`<script>if("serviceWorker" in navigator){const sw=navigator.serviceWorker,t0=Date.now(),had=!!sw.controller;let pend=false;const go=()=>{const l=+(sessionStorage.mssup||0);if(Date.now()-l<15000)return;sessionStorage.mssup=Date.now();location.reload()};
sw.register("sw.js",{updateViaCache:"none"}).then(r=>{const up=()=>r.update().catch(()=>{});setInterval(up,18e5);document.addEventListener("visibilitychange",()=>{if(document.visibilityState!="visible")return;if(pend)go();else up()})}).catch(()=>{});
sw.addEventListener("controllerchange",()=>{if(!had)return;if(Date.now()-t0<20000||document.visibilityState!="visible")go();else pend=true})}</script>\n</body>`;
fs.writeFileSync(path.join(OUT,'index.html'),html.replace('<title>',()=>head+'<title>').replace('</body>',()=>sw));
const icons=['icon-192.png','icon-512.png','mask-192.png','mask-512.png'];for(const f of icons)fs.copyFileSync(path.join(SRC,'assets',f),path.join(OUT,f));
fs.writeFileSync(path.join(OUT,'manifest.webmanifest'),JSON.stringify({id:'/mexican-spanish-stories/',name:'Mexican Spanish Stories',short_name:'Mexican Spanish',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#4b0f45',theme_color:'#4b0f45',icons:icons.map(f=>({src:f,sizes:f.match(/\d+/)[0]+'x'+f.match(/\d+/)[0],type:'image/png',purpose:f[0]=='m'?'maskable':'any'}))}));
const files=['index.html','manifest.webmanifest',...icons],h=crypto.createHash('sha1');for(const f of files)h.update(fs.readFileSync(path.join(OUT,f)));const V='mss-'+h.digest('hex').slice(0,10);
fs.writeFileSync(path.join(OUT,'sw.js'),`const V='${V}',CORE=${JSON.stringify(['./',...files])};
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mss-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
`);
console.log('built',V,(html.length/1024|0)+' KB',D.eps.length+' episodes');

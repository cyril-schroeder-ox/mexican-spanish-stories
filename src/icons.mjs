/* node src/icons.mjs: draws the app icons (needs playwright). */
import {createRequire} from 'node:module';import path from 'node:path';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright'),A=path.join(path.dirname(fileURLToPath(import.meta.url)),'assets');
const b=await chromium.launch(),p=await b.newPage(),font=fs.readFileSync(path.join(A,'title.woff2')).toString('base64');
const flag=(x,c)=>`<path d="M${x} 0h30v23l-5 5-5-5-5 5-5-5-5 5-5-5z" fill="${c}"/>`;
const svg=m=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#5a1660"/><stop offset=".6" stop-color="#d4306f"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient><clipPath id="c"><rect width="100" height="100" rx="${m?0:22}"/></clipPath></defs><g clip-path="url(#c)"><path d="M0 0h100v100H0z" fill="url(#g)"/><g transform="translate(0 ${m?6:0})">${flag(-14,'#27b4a4')}${flag(19,'#ffb81c')}${flag(52,'#fff3f8')}${flag(85,'#27b4a4')}</g><text x="50" y="82" font-size="${m?56:66}" text-anchor="middle" font-family="T" fill="#fff">ñ</text></g></svg>`;
for(const [n,m] of [['icon',0],['mask',1]])for(const s of [192,512]){await p.setViewportSize({width:s,height:s});await p.setContent(`<style>@font-face{font-family:T;src:url(data:font/woff2;base64,${font})}*{margin:0}svg{display:block}</style>${svg(m)}`);await p.evaluate(()=>document.fonts.load('20px T'));await p.screenshot({path:path.join(A,`${n}-${s}.png`),omitBackground:true})}
await b.close();

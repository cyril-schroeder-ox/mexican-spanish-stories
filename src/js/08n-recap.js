/* ---- recap: after a dozen new words and verb forms, a pause to see and recall them. Only between two activities, never inside one ----
   G.fresh what is new since the last pause: "w:palabra" or "f:verb|tense|person" · G.met every irregular form got right so far */
const RECAP=12,metN=()=>Object.keys(G.met||{}).length,sum2=()=>{const w=Object.keys(G.words).length,f=metN();return `${w} ${w==1?'word':'words'} and ${f} verb ${f==1?'form':'forms'}`};
const showNew=k=>{const [,t,r]=k.match(/^(.):(.+)$/);if(t=='w')return r;const [v,x,p]=r.split('|');return forms(v,x,+p)[0]};
const recapDue=()=>(G.fresh||[]).length>=RECAP;
const newItem=k=>{const [,t,r]=k.match(/^(.):(.+)$/);if(t=='w')return VOC.has(r)||G.words[r]?.m?{...wordItem(r),word:null}:null;
 const [v,x,p]=r.split('|'),a=forms(v,x,+p)[0],O=[...new Set([asRegular(v,x,+p)[0],...[0,1,2,3,4].map(q=>forms(v,x,q)[0]),...['pres','pret','imp','ps'].map(y=>forms(v,y,+p)[0])])].filter(f=>f&&!answers({v,t:x,p:+p}).includes(f)).slice(0,12);
 return {lead:`${v}, ${TN[x][0]}`,q:PERS[+p],o:[a,...shuffle(O).slice(0,3)],right:a,note:`<b>${a}</b>`,bare:1}};
function recap(then=home){const K=G.fresh||[],n=K.length;G.fresh=[];save();
 sheet(`<h2>${n} new things</h2><p>That makes ${sum2()} so far.</p><div class="tiles new">${K.map(k=>`<span>${esc(showNew(k))}</span>`).join('')}</div><div class="stick"><button class="btn" id="recall">Quick recall</button><button class="btn sec" id="skiprecap" style="margin-top:8px">Skip</button></div>`);
 $('skiprecap').onclick=()=>{closeSheet();if(then!=home)then()};
 $('recall').onclick=()=>{closeSheet();const L=shuffle(K).map(newItem).filter(Boolean).slice(0,6);if(!L.length)return then();TURN=null;drill(L,{title:'Quick recall',end:({ok,n})=>{if(then!=home)TURN=then;result('Quick recall',`${ok} of ${n}`,`You have collected ${sum2()}.`,'',[['Done',goHome]])}})}}

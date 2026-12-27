/* ---------- what a tapped word means ----------
   First the word list, then its plural and feminine, then verb forms, also with pronouns on the end (siéntate, contártelo). */
const NAMES=new Set('alex beto humberto rosario chayo lucha damián ferrer ximena xime julián ramiro remedios remeditos olvera cruz chucho cárdenas lyon madrid oaxaca narvarte petén puebla méxico mérida viaducto irma quiroga jacinto fabiola néstor gael evaristo socorro ramiro toño itzel marisol rodrigo chuy tuercas mazunte pochutla tehuacán coyoacán orizaba roma josé pacífico beatles popo popocatépetl rubén lola pepe inés pilar marta raúl canelo iván carla omar alba berta celia tomás sofi graciela arturo rulo raúl mendoza meche emi tacho pilar satélite valle bravo monterrey chicago cruz ruiz alejandría ana fabián lupe barrera porfirio montes mateo eugenia manuel noriega maría nieves berlín francisco sosa tlalpan dalia eloy juchitán ventosa tehuantepec istmo tlacotalpan veracruz vancouver canadá sandunga na pedro michoacán lagunilla atlixco carlos remigia chema leo guanajuato aurora juárez eulalia córdoba ulúa juan nahual nacho cuca perla güicho espiga lupita melchor versalles lourdes hidalgo francia diego guadalupe judas laura pablo'.split(' '));
const VIDX=new Map();
for(const v in DATA.verbs){const c=conj(v),add=(f,t,p)=>{if(!f)return;for(const s of f.split('|')){if(!VIDX.has(s))VIDX.set(s,[]);const L=VIDX.get(s);if(!L.some(x=>x.v==v&&x.t==t&&x.p==p))L.push({v,t,p})}};
 for(const t of SIMPLE)c[t].forEach((f,p)=>add(f,t,p));add(c.ger,'ger',-1);add(v,'inf',-1);for(const e of ['o','a','os','as'])add(c.part.slice(0,-1)+e,'part',-1)}
const noun=w=>{const D=DATA.words,t=s=>D[s]?{k:s,m:D[s]}:null,uns=w.endsWith('ces')?w.slice(0,-3)+'z':null,o=s=>s.endsWith('a')?t(s.slice(0,-1)+'o')||t(s.slice(0,-1)):null;
 return t(w)||(uns&&t(uns))||(w.endsWith('s')&&(t(w.slice(0,-1))||o(w.slice(0,-1))))||(w.endsWith('es')&&(t(w.slice(0,-2))||t(w.slice(0,-3)+(ACUTE[w.at(-3)]||w.at(-3)))||t(w.slice(0,-2).replace(/([aeiou])([ns])$/,(m,a,b)=>ACUTE[a]+b))))||o(w)};
const PRO=/(me|te|se|nos|lo|la|los|las|le|les)$/;
/* The host form of a command, infinitive or gerund without its pronouns. The accent may only be there because of them. */
function unhook(w){let s=w;const pro=[];while(PRO.test(s)&&pro.length<3){const p=s.match(PRO)[0];s=s.slice(0,-p.length);pro.unshift(p);
  for(const c of [s,flat(s)]){const h=(VIDX.get(c)||VIDX.get(c+'s')||[]).filter(x=>['cmd','inf','ger'].includes(x.t));if(h.length&&(VIDX.has(c)||p=='nos'))return {f:c,h,pro}}}return null}
function lookup(w){w=w.toLowerCase();if(NAMES.has(w))return {name:1,k:w,m:'a name'};
 const n=noun(w),v=VIDX.get(w);if(n||v)return {...(n||{}),...(v?{v}:{})};const u=unhook(w);return u?{v:u.h,pro:u.pro,f:u.f}:null}

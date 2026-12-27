/* Reads a taquería order the way a person would, without looking at the game's own answer. */
const N={uno:1,dos:2,tres:3,cuatro:4},M=['pastor','suadero','bistec','chorizo'],T=['cebolla','cilantro','piña','salsa'];
const tacos=s=>Object.fromEntries([...s.toLowerCase().matchAll(/(uno|dos|tres|cuatro) de (pastor|suadero|bistec|chorizo)/g)].map(m=>[m[2],N[m[1]]]));
const tops=s=>{s=s.toLowerCase();const f=T.filter(t=>s.includes(t));if(/con verdura y salsa/.test(s))return ['cebolla','cilantro','salsa'];if(/con verdura/.test(s))return ['cebolla','cilantro'];if(/nada más con|solo con/.test(s))return f;if(/sin nada|solitos/.test(s))return [];return T.filter(t=>!f.includes(t))};
export function taqBot(es,gone,last){const o={go:/para llevar/i.test(es),drink:/jamaica/.test(es)?'jamaica':/horchata/.test(es)?'horchata':null,tops:tops(es.replace(/agua de.*/,''))};
 if(/^Lo mismo/.test(es))return {...o,t:last.t,go:last.go,drink:last.drink};
 if(/^Si todavía/.test(es))return {...o,t:tacos(es.includes(`hay ${gone}`)?es.split('Si no')[1]:es.split('Si no')[0])};
 if(/^Uno de cada/.test(es))return {...o,t:Object.fromEntries(M.filter(m=>m!=gone).map(m=>[m,1]))};
 const c=es.match(/(Ay, no, mejor|Perdón, que sean?)(.*)/);return {...o,t:tacos(c?c[2]:es)}}

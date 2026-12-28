/* ---------- conjugation ----------
   Persons: 0 yo, 1 tú, 2 él/ella/usted, 3 nosotros, 4 ellos/ustedes. No vosotros: the game is Mexican.
   VX holds what a verb does differently: ch stem change, y the yo form, pret strong preterite stem, fut future stem,
   part participle, cmd the tú command, acc stressed í/ú (envío), like + pre a verb built on another. */
const PERS=['yo','tú','él / ella / usted','nosotros','ellos / ustedes'];
const VX={
 ser:{pres:'soy eres es somos son',pret:'fui fuiste fue fuimos fueron',imp:'era eras era éramos eran',ps:'sea',cmd:'sé'},
 ir:{pres:'voy vas va vamos van',pret:'fui fuiste fue fuimos fueron',imp:'iba ibas iba íbamos iban',ps:'vaya',cmd:'ve',ger:'yendo',part:'ido'},
 haber:{pres:'he has ha hemos han',strong:'hub',fut:'habr',ps:'haya'},
 estar:{pres:'estoy estás está estamos están',strong:'estuv',ps:'esté estés esté estemos estén'},
 dar:{y:'doy',pret:'di diste dio dimos dieron',ps:'dé des dé demos den'},
 ver:{y:'veo',pret:'vi viste vio vimos vieron',imp:'veía veías veía veíamos veían',part:'visto'},
 saber:{y:'sé',strong:'sup',fut:'sabr',ps:'sepa'},
 caber:{y:'quepo',strong:'cup',fut:'cabr'},
 tener:{y:'tengo',ch:'ie',strong:'tuv',fut:'tendr',cmd:'ten'},
 venir:{y:'vengo',ch:'ie/i',strong:'vin',fut:'vendr',cmd:'ven'},
 poner:{y:'pongo',strong:'pus',fut:'pondr',part:'puesto',cmd:'pon'},
 salir:{y:'salgo',fut:'saldr',cmd:'sal'},
 valer:{y:'valgo',fut:'valdr'},
 hacer:{y:'hago',strong:'hic',fut:'har',part:'hecho',cmd:'haz'},
 decir:{y:'digo',ch:'i',strong:'dij',fut:'dir',part:'dicho',cmd:'di'},
 traer:{y:'traigo',strong:'traj'},
 caer:{y:'caigo'},aullar:{pres:'aúllo aúllas aúlla aullamos aúllan',ps:'aúlle aúlles aúlle aullemos aúllen'},maldecir:{y:'maldigo',ch:'i',strong:'maldij'},cocer:{ch:'ue',y:'cuezo',ps:'cueza cuezas cueza cozamos cuezan'},
 oír:{pres:'oigo oyes oye oímos oyen',ps:'oiga',fut:'oir',cmd:'oye'},
 poder:{ch:'ue',strong:'pud',fut:'podr',ger:'pudiendo'},
 querer:{ch:'ie',strong:'quis',fut:'querr'},
 andar:{strong:'anduv'},
 reír:{pres:'río ríes ríe reímos ríen',pret:'reí reíste rio reímos rieron',ps:'ría rías ría riamos rían',fut:'reir',part:'reído',ger:'riendo'},
 conducir:{strong:'conduj'},traducir:{strong:'traduj'},producir:{strong:'produj'},reducir:{strong:'reduj'},
 abrir:{part:'abierto'},cubrir:{part:'cubierto'},escribir:{part:'escrito'},romper:{part:'roto'},morir:{ch:'ue/u',part:'muerto'},
 volver:{ch:'ue',part:'vuelto'},resolver:{ch:'ue',part:'resuelto'},
 mantener:{like:'tener',pre:'man'},detener:{like:'tener',pre:'de'},obtener:{like:'tener',pre:'ob'},descomponer:{like:'poner',pre:'descom'},retener:{like:'tener',pre:'re'},contener:{like:'tener',pre:'con'},sostener:{like:'tener',pre:'sos'},entretener:{like:'tener',pre:'entre'},
 convenir:{like:'venir',pre:'con'},proponer:{like:'poner',pre:'pro'},suponer:{like:'poner',pre:'su'},oponer:{like:'poner',pre:'o'},componer:{like:'poner',pre:'com'},
 deshacer:{like:'hacer',pre:'des'},distraer:{like:'traer',pre:'dis'},atraer:{like:'traer',pre:'a'},devolver:{like:'volver',pre:'de'},envolver:{like:'volver',pre:'en'},descubrir:{like:'cubrir',pre:'des'},describir:{like:'escribir',pre:'d'},sonreír:{like:'reír',pre:'son',pret:'sonreí sonreíste sonrió sonreímos sonrieron'},
 enviar:{acc:1},fiar:{acc:1},espiar:{acc:1},enfriar:{acc:1},oler:{pres:'huelo hueles huele olemos huelen',ps:'huela huelas huela olamos huelan'},confiar:{acc:1},desconfiar:{acc:1},guiar:{acc:1},variar:{acc:1},continuar:{acc:1},actuar:{acc:1},prohibir:{acc:1},reunir:{acc:1}};
for(const [ch,L] of [['ie','pensar sembrar cerrar empezar comenzar sentar despertar entender perder defender encender encerrar quebrar negar regar calentar confesar atravesar aventar recomendar tropezar temblar apretar enterrar heredar0'],['ue','contar encontrar recordar acordar mostrar costar probar soñar volar colgar almorzar rogar mover doler llover resolver volver jugar sonar acostar apostar soltar demostrar rodar moler morder tronar colar cocer aprobar consolar'],['ie/i','sentir mentir preferir sugerir divertir advertir arrepentir convertir referir herir hervir asentir'],['ue/u','dormir morir'],['i','pedir servir seguir repetir elegir vestir despedir conseguir perseguir corregir medir impedir derretir']])
 for(const v of L.split(' '))if(!v.endsWith('0'))VX[v]={...VX[v],ch};
const ACUTE={a:'á',e:'é',i:'í',o:'ó',u:'ú'},flat=s=>s.normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const lastSub=(s,f,t)=>{const i=s.lastIndexOf(f);return i<0?s:s.slice(0,i)+t+s.slice(i+f.length)};
const CONJ={};
function conj(inf){if(CONJ[inf])return CONJ[inf];
 const x=VX[inf]||{},six=s=>s.split(' ');
 if(x.like){const b=conj(x.like),r={};for(const t in b)r[t]=Array.isArray(b[t])?b[t].map(f=>f?f.split('|').map(g=>x.pre+g).join('|'):f):x.pre+b[t];
  const fix={ten:'tén',ven:'vén',pon:'pón'}[b.cmd[1]];if(fix)r.cmd[1]=x.pre+fix;if(x.pret)r.pret=six(x.pret);return CONJ[inf]=r}
 const e=flat(inf).slice(-2),st=inf.slice(0,-2),ar=e=='ar',ir=e=='ir',[big,small]=(x.ch||'').split('/'),from=big=='ue'?inf=='jugar'?'u':'o':'e',weak=big=='i'?'i':small||'',
  uir=/[^gq]uir$/.test(inf),vow=/[aeo]$/.test(st)&&!ar,str=big?lastSub(st,from,big):x.acc?lastSub(st,...(/reun$/.test(st)?['u','ú']:st.endsWith('u')?['u','ú']:['i','í'])):uir?st+'y':st;
 /* the last consonant is written differently before e/i and before a/o */
 const soft=s=>ar?s.replace(/gu$/,'gü').replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c'):s,hard=s=>ar?s:s.replace(/gu$/,'g').replace(/g$/,m=>/guir$/.test(inf)?'g':'j').replace(/([aeiou])c$/,'$1zc').replace(/([nr])c$/,'$1z');
 const r={};
 r.pres=x.pres?six(x.pres):[x.y||hard(str)+'o',...(ar?['as','a','amos','an']:['es','e',ir?'imos':'emos','en']).map((d,i)=>(i==2?st:str)+d)];
 if(x.strong){const s=x.strong;r.pret=[s+'e',s+'iste',(s=='hic'?'hiz':s)+'o',s+'imos',s+(s.endsWith('j')?'eron':'ieron')]}
 else if(x.pret)r.pret=six(x.pret);
 else if(ar)r.pret=[soft(st)+'é',st+'aste',st+'ó',st+'amos',st+'aron'];
 else if(vow)r.pret=[st+'í',st+'íste',st+'yó',st+'ímos',st+'yeron'];
 else{const w=weak?lastSub(st,from,weak):st;r.pret=[st+'í',st+'iste',uir?st+'yó':w+'ió',st+'imos',uir?st+'yeron':w+'ieron']}
 r.imp=x.imp?six(x.imp):ar?['aba','abas','aba','ábamos','aban'].map(d=>st+d):['ía','ías','ía','íamos','ían'].map(d=>st+d);
 const fs=x.fut||inf;r.fut=['é','ás','á','emos','án'].map(d=>fs+d);r.cond=['ía','ías','ía','íamos','ían'].map(d=>fs+d);
 const v=ar?'e':'a',psp=s=>[s+v,s+v+'s',s+v,s+v+'mos',s+v+'n'];
 if(x.ps){const p=six(x.ps);r.ps=p.length>1?p:[p[0],p[0]+'s',p[0],p[0]+'mos',p[0]+'n']}
 else if(x.y)r.ps=psp(x.y.slice(0,-1));
 else{const A=psp(soft(hard(str))),N=uir?str:weak?lastSub(st,from,weak):st;A[3]=soft(hard(N))+v+'mos';r.ps=A}
 const b=r.pret[4].slice(0,-3),bn=b.slice(0,-1)+ACUTE[b.slice(-1)],isf=k=>[b+k+'a',b+k+'as',b+k+'a',bn+k+'amos',b+k+'an'];
 const ra=isf('r'),se=['se','ses','se','semos','sen'].map((d,i)=>(i==3?bn:b)+d);r.is=ra.map((f,i)=>f+'|'+se[i]);
 r.cmd=['',x.cmd||r.pres[2],r.ps[2],r.ps[3],r.ps[4]];
 r.part=x.part||(ar?st+'ado':st+(vow?'ído':'ido'));
 r.ger=x.ger||(ar?st+'ando':vow||uir?st+'yendo':(weak?lastSub(st,from,weak):st)+'iendo');
 return CONJ[inf]=r}
/* Two-word tenses: haber and the participle. */
const AUX={perf:'pres',plup:'imp',futp:'fut',condp:'cond',psp:'ps',isp:'is'};
function form(inf,t,p){const c=conj(inf);if(t=='inf')return inf;if(t=='ger'||t=='part')return c[t];if(t=='near')return `${conj('ir').pres[p]} a ${inf}`;if(AUX[t])return conj('haber')[AUX[t]][p].split('|').map(h=>h+' '+c.part).join('|');return c[t][p]}
const forms=(inf,t,p)=>form(inf,t,p).split('|');
/* What each tense is called, and what it does, in a few words. */
const TN={pres:['presente','I do'],pret:['pretérito','I did, and it was over'],imp:['imperfecto','I used to do, I was doing'],fut:['futuro','I will do'],cond:['condicional','I would do'],ps:['presente de subjuntivo','(that) I do'],is:['imperfecto de subjuntivo','(if) I did'],cmd:['imperativo','do!'],perf:['pretérito perfecto','I have done'],plup:['pluscuamperfecto','I had done'],futp:['futuro perfecto','I will have done'],condp:['condicional perfecto','I would have done'],psp:['perfecto de subjuntivo','(that) I have done'],isp:['pluscuamperfecto de subjuntivo','(if) I had done'],ger:['gerundio','doing'],part:['participio','done'],inf:['infinitivo','to do'],near:['ir a + infinitivo','I am going to do']};
const SIMPLE=['pres','pret','imp','fut','cond','ps','is','cmd'],TWO=['perf','plup','condp','isp','psp','futp'];
/* Every way a string can be read as a form of this verb: [tense, person]. */
function readAs(inf,s){const o=[];for(const t of [...SIMPLE,...TWO,'near'])for(let p=0;p<5;p++)if(!(t=='cmd'&&p==0)&&forms(inf,t,p).includes(s))o.push([t,p]);for(const t of ['ger','part','inf'])if(form(inf,t)==s)o.push([t,-1]);return o}
/* What somebody would write who treats the verb as regular: trají, andé, cabo, hací. */
function asRegular(inf,t,p){const save=VX[inf],had=CONJ[inf];delete VX[inf];delete CONJ[inf];let f;try{f=forms(inf,t,p)}finally{if(save)VX[inf]=save;delete CONJ[inf];if(had)CONJ[inf]=had}return f}

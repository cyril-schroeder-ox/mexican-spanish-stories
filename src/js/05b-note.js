/* ---- partner notes, format 1 ----
   The same code in Mexican Spanish Stories, 人生 and Lebenslauf: a note made in one game opens in another. No server, no address, plain text only.

     note-es1-<payload>-<check>

   es, de or zh   the language of the note, so the game that opens it. 1 is the version of the format.
   payload        JSON in UTF-8, in base64 with = for / and no padding. Only letters, digits, + and =, which WhatsApp leaves alone.
   check          four characters of a FNV-1a sum over "es1-<payload>": a code cut short or changed is noticed.
   The JSON:      {k, t, f?, a?, m?}
     k  n  a note: read t
        g  a gap: t has one {answer} in braces, to be typed or picked
        o  words in order: t is the finished sentence, its words separated by spaces (Chinese too)
        q  a question: t asks, a is [right, wrong, wrong?, wrong?]
     f  who sends it (20 characters), a  answers (60 each), t  the text (300), m  a line shown once it is solved (300)
   Whatever arrives is cut to those lengths, freed of control characters, and must be escaped before it is shown. A kind this version doesn't know is read as a note. */
const NOTE=(()=>{const RX=/note-(es|de|zh)(\d+)-([A-Za-z0-9+=]{4,6000})-([0-9a-z]{4})(?![0-9a-z])/;
 const sum=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return (h>>>0).toString(36).padStart(7,'0').slice(-4)};
 const clean=(s,n)=>[...String(s??'').normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')].slice(0,n).join('').trim();
 const tidyNote=x=>{const o={k:['n','g','o','q'].includes(x.k)?x.k:'n',t:clean(x.t,300)};const f=clean(x.f,20).replace(/\n/g,' '),m=clean(x.m,300),a=Array.isArray(x.a)?x.a.slice(0,4).map(s=>clean(s,60)).filter(Boolean):[];
  if(f)o.f=f;if(m)o.m=m;if(o.k=='q')a.length>1&&new Set(a).size==a.length?o.a=a:o.k='n';
  if(o.k=='g'&&!/^[^{}]*\{[^{}\n]+\}[^{}]*$/.test(o.t)){o.k='n';o.t=o.t.replace(/[{}]/g,'')}
  if(o.k=='o'&&o.t.split(/\s+/).length<3)o.k='n';return o};
 /* make('es',{k:'n',t:'Te extraño'}) gives the code; from(text) finds one anywhere in a message:
    {lang,note} · {error:'none'} no code · {error:'broken'} cut short or changed · {error:'newer'} made by a later version */
 const make=(lang,x)=>{const b=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(tidyNote(x))))).replace(/=+$/,'').replace(/\//g,'='),h=`${lang}1-${b}`;return `note-${h}-${sum(h)}`};
 const from=text=>{const s=String(text??''),m=s.match(RX);if(!m)return {error:/note-(es|de|zh)\d/.test(s)?'broken':'none'};const [,lang,v,b,c]=m;if(sum(`${lang}${v}-${b}`)!=c)return {error:'broken'};if(v!='1')return {error:'newer',lang};
  try{const x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(b.replace(/=/g,'/')),q=>q.charCodeAt(0))));if(!x||typeof x!='object')throw 0;const note=tidyNote(x);return note.t?{lang,note}:{error:'broken'}}catch{return {error:'broken'}}};
 return {make,from}})();

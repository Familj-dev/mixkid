// Matteresan – motor: färdigheter, uppgifter och progression. Ingen DOM här, så allt går att testa i Node.
// Nivå (lvl) = halvår: 0–1 förskoleklass, 2–3 åk 1, 4–5 åk 2 … 12–13 åk 6.
(function(root){
'use strict';
let R=Math.random;
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[ri(0,a.length-1)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const rnd=x=>Math.round(x*1e6)/1e6;
function fmt(n){n=rnd(n);const neg=n<0;let[s,d]=String(Math.abs(n)).split('.');s=s.replace(/\B(?=(\d{3})+$)/g,'\u00a0');return(neg?'−':'')+s+(d?','+d:'');}
function parse(s){s=String(s).replace(/[\s\u00a0]/g,'').replace('−','-').replace(',','.');return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN;}
const B='☐';
const num=(e,ans,o)=>Object.assign({e,ans:rnd(ans)},o);
const cho=(p,opts,ans,o)=>Object.assign({p,opts,ans},o);
const cmp=(a,b)=>a<b?'<':a>b?'>':'=';

/* ---------- Förklaringar ---------- */
function hAdd(a,b){
  const s=a+b;
  if(s<=10){const[x,y]=a>=b?[a,b]:[b,a];return `Börja på ${x} och räkna ${y} steg uppåt. Du hamnar på ${s}.`;}
  if(a<10&&b<10){const[x,y]=a>=b?[a,b]:[b,a],k=10-x;return `Fyll på till 10 först. ${x} + ${k} = 10. Då är det ${y-k} kvar. 10 + ${y-k} = ${s}.`;}
  if(a<100&&b<100){const t=Math.floor(b/10)*10,o=b%10;return t&&o?`Dela upp ${b} i ${t} och ${o}. ${a} + ${t} = ${a+t}. ${a+t} + ${o} = ${s}.`:`Räkna tiotal för sig och ental för sig. ${a} + ${b} = ${s}.`;}
  return `Ställ upp talen med ental under ental. Börja längst till höger och kom ihåg minnessiffran. Svaret är ${fmt(s)}.`;
}
function hSub(a,b){
  const d=a-b;
  if(a<=10)return `Börja på ${a} och räkna ${b} steg neråt. Du hamnar på ${d}.`;
  if(a<20&&b<10&&a%10<b){const k=a-10;return `Gå ner till 10 först. ${a} − ${k} = 10. Då är det ${b-k} kvar att ta bort. 10 − ${b-k} = ${d}.`;}
  if(a<=100){const t=Math.floor(b/10)*10,o=b%10;return t&&o?`Ta bort ${b} i två steg. ${a} − ${t} = ${a-t}. ${a-t} − ${o} = ${d}.`:`${a} − ${b} = ${d}. Kontrollera baklänges: ${d} + ${b} = ${a}.`;}
  return `Ställ upp talen med ental under ental. Räcker inte siffran, växla från nästa kolumn. Svaret är ${fmt(d)}. Kontrollera: ${fmt(d)} + ${fmt(b)} = ${fmt(a)}.`;
}
function hMul(a,b){
  const s=a*b;
  if(a===10||b===10){const x=a===10?b:a;return `Gånger 10 flyttar siffrorna ett steg åt vänster. ${x} blir ${s}.`;}
  if(b===9&&a>2)return `Ta ${a} · 10 = ${a*10} och ta bort en ${a}:a. ${a*10} − ${a} = ${s}.`;
  if(a===9&&b>2)return `Ta ${b} · 10 = ${b*10} och ta bort en ${b}:a. ${b*10} − ${b} = ${s}.`;
  if(b>5&&a>2)return `Dela upp ${b} i 5 och ${b-5}. ${a} · 5 = ${a*5} och ${a} · ${b-5} = ${a*(b-5)}. Tillsammans ${s}.`;
  return `${a} grupper med ${b} i varje. ${Array(a).fill(b).join(' + ')} = ${s}.`;
}
const hDiv=(a,b)=>`Tänk gånger baklänges: vad ska du ta gånger ${b} för att få ${fmt(a)}? ${fmt(a/b)} · ${b} = ${fmt(a)}, så svaret är ${fmt(a/b)}.`;

function add(a,b,o){return num(`${fmt(a)} + ${fmt(b)} = ${B}`,a+b,Object.assign({help:hAdd(a,b)},o));}
function sub(a,b,o){return num(`${fmt(a)} − ${fmt(b)} = ${B}`,a-b,Object.assign({help:hSub(a,b)},o));}
function mul(a,b,o){return num(`${a} · ${b} = ${B}`,a*b,Object.assign({help:hMul(a,b),sup:{t:'array',r:a,c:b}},o));}
function div(a,b,o){return num(`${fmt(a)} / ${b} = ${B}`,a/b,Object.assign({help:hDiv(a,b)},o));}
const POS=['ental','tiotal','hundratal','tusental','tiotusental'];

/* ---------- Färdigheter ----------
   id får aldrig ändras (framsteg sparas på id). auto = ska sitta snabbt.
   k = extra knappar på knappsatsen: ',' eller '−'.
   lgr = område i Lgr22, ny = ungefärlig plats i förslaget till kursplan 2028. */
const S=[
// --- Tal ---
{id:'t0',a:'tal',lvl:0,n:'Räkna prickar',lgr:'Naturliga tal, antal',ny:'åk 1',g(){const n=ri(1,10);return num('',n,{p:'Hur många prickar?',vis:{t:'dots',n},help:`Peka på en prick i taget och räkna. Det är ${n}.`});}},
{id:'t1',a:'tal',lvl:1,n:'Vilket tal är störst?',lgr:'Naturliga tal, ordning',ny:'åk 1',g(){if(R()<.5){let a=ri(0,10),b;do b=ri(0,10);while(b===a);const m=Math.max(a,b);return cho('Vilket tal är störst?',[a,b],m,{sup:{t:'line',min:0,max:10,step:1,mark:m},help:`${m} kommer längre fram när man räknar, så ${m} är störst.`});}
  const n=ri(0,9);return num(`${n}, ${B}`,n+1,{p:'Vilket tal kommer sedan?',sup:{t:'line',min:0,max:10,step:1,mark:n},help:`Räkna ett steg till: ${n}, ${n+1}.`});}},
{id:'t2',a:'tal',lvl:2,n:'Tal till 20',lgr:'Naturliga tal, ordning',ny:'åk 1',g(){const n=ri(9,18);return pick([()=>num(`${n-1}, ${B}, ${n+1}`,n,{p:'Vilket tal saknas?'}),()=>num(`${B}, ${n}, ${n+1}`,n-1,{p:'Vilket tal kommer före?'}),()=>num(`${n-1}, ${n}, ${B}`,n+1,{p:'Vilket tal kommer sedan?'})])();},fix(q){q.help=`Räkna högt från 8: 8, 9, 10, 11 … Talet är ${q.ans}.`;q.sup={t:'line',min:5,max:20,step:1};}},
{id:'t3',a:'tal',lvl:3,n:'Udda, jämna och uppdelning',lgr:'Naturliga tals egenskaper',ny:'åk 1–2',g(){if(R()<.5){const n=ri(2,20),j=n%2===0;return cho(`Är ${n} udda eller jämnt?`,['udda','jämnt'],j?'jämnt':'udda',{sup:{t:'pairs',n},help:j?`${n} går att dela i par utan att någon blir över. Då är talet jämnt.`:`När man delar ${n} i par blir en över. Då är talet udda.`});}
  const n=ri(11,19);return num(`${n} = 10 + ${B}`,n-10,{sup:{t:'blocks',n},help:`${n} är ett tiotal och ${n-10} ental.`});}},
{id:'t4',a:'tal',lvl:4,n:'Tiotal och ental',lgr:'Positionssystemet',ny:'åk 2',g(){const t=ri(2,9),o=ri(1,9),n=t*10+o,help=`${n} är ${t} tiotal och ${o} ental, alltså ${t*10} + ${o}.`,sup={t:'blocks',n};return pick([()=>num('',n,{p:'Vilket tal visar klossarna?',vis:sup,help}),()=>num(`${n} = ${B} + ${o}`,t*10,{sup,help}),()=>num('',n,{p:`${t} tiotal och ${o} ental. Vilket tal är det?`,sup,help})])();}},
{id:'t5',a:'tal',lvl:5,n:'Tallinjen till 100',lgr:'Naturliga tal på tallinje',ny:'åk 2',g(){if(R()<.6){const m=ri(1,19)*5;return num('',m,{p:'Vilket tal pekar pilen på?',vis:{t:'line',min:0,max:100,step:5,lab:20,mark:m,hide:1},help:`Varje litet streck är 5 steg. Räkna från närmaste skrivna tal. Pilen pekar på ${m}.`});}
  const a=ri(10,199);let b=R()<.5?ri(10,199):Number(String(a).split('').reverse().join(''));return cho('Vilket tecken ska stå mellan talen?',['<','=','>'],cmp(a,b),{e:`${a} ${B} ${b}`,help:`Jämför hundratal först, sedan tiotal och sist ental. Den öppna sidan vänds mot det största talet: ${a} ${cmp(a,b)} ${b}.`});}},
{id:'t6',a:'tal',lvl:6,n:'Hundratal, tiotal och ental',lgr:'Positionssystemet',ny:'åk 2–4',g(){const d=[ri(1,9),ri(1,9),ri(1,9)],n=d[0]*100+d[1]*10+d[2],i=ri(0,2),v=[100,10,1][i];return pick([()=>num('',d[i]*v,{p:`Hur mycket är siffran ${d[i]} på ${POS[2-i]}splatsen värd i talet ${n}?`,sup:{t:'blocks',n},help:`${n} = ${d[0]*100} + ${d[1]*10} + ${d[2]}. ${d[i]} ${POS[2-i]} är värt ${d[i]*v}.`}),()=>num(`${d[0]*100} + ${d[1]*10} + ${d[2]} = ${B}`,n,{sup:{t:'blocks',n},help:`${d[0]} hundratal, ${d[1]} tiotal och ${d[2]} ental skrivs ${n}.`}),()=>{const z=d[0]*100+d[2];return num('',z,{p:`${d[0]} hundratal och ${d[2]} ental. Vilket tal är det?`,sup:{t:'blocks',n:z},help:`Det finns inga tiotal, så det blir en nolla i mitten: ${z}.`});}])();}},
{id:'t7',a:'tal',lvl:7,n:'Avrunda',lgr:'Överslag och rimlighet',ny:'åk 3–4',g(){const h=R()<.5,s=h?100:10;let n;do n=ri(h?101:11,h?989:489);while(n%s===0);const lo=Math.floor(n/s)*s,x=Math.round(n/s)*s;return num('',x,{p:`Avrunda ${n} till närmaste ${h?'hundratal':'tiotal'}.`,sup:{t:'line',min:lo,max:lo+s,step:s/10,lab:s,mark:n},help:`${n} ligger mellan ${lo} och ${lo+s}. Närmast är ${x}. Mitt emellan avrundas uppåt.`});}},
{id:'t8',a:'tal',lvl:8,n:'Tal över 1 000',lgr:'Positionssystemet',ny:'åk 3–4',g(){const n=ri(1001,99899);return pick([()=>{const s=pick([10,100,1000]);return num(`${fmt(n)} + ${fmt(s)} = ${B}`,n+s,{help:`Lägg till 1 på ${POS[String(s).length-1]}splatsen. Svaret är ${fmt(n+s)}.`});},()=>{const i=ri(0,String(n).length-1),v=10**i,d=Math.floor(n/v)%10;return num('',d,{p:`Vilken siffra står på ${POS[i]}splatsen i ${fmt(n)}?`,help:`Räkna platserna från höger: ental, tiotal, hundratal, tusental, tiotusental. Siffran är ${d}.`});},()=>{const b=n+pick([-1000,-100,-10,10,100,1000]);return cho('Vilket tecken ska stå mellan talen?',['<','=','>'],cmp(n,b),{e:`${fmt(n)} ${B} ${fmt(b)}`,help:`Jämför siffra för siffra från vänster. ${fmt(n)} ${cmp(n,b)} ${fmt(b)}.`});}])();}},
{id:'t9',a:'tal',lvl:9,n:'Tiondelar',lgr:'Tal i decimalform',ny:'åk 3–4',k:',',g(){const w=ri(0,8),d=ri(1,9),x=w+d/10;return pick([()=>num('',x,{p:'Vilket tal pekar pilen på?',vis:{t:'line',min:w,max:w+1,step:.1,lab:1,mark:x,hide:1},help:`Mellan ${w} och ${w+1} finns tio lika delar. Varje del är 0,1. Pilen pekar på ${fmt(x)}.`}),()=>num('',x,{p:`Skriv ${w} hela och ${d} tiondelar som decimaltal.`,help:`Tiondelarna står direkt efter kommat: ${fmt(x)}.`}),()=>num(`${fmt(x)} + 0,1 = ${B}`,x+.1,{help:`En tiondel till. Tio tiondelar blir en hel. Svaret är ${fmt(x+.1)}.`})])();}},
{id:'t10',a:'tal',lvl:10,n:'Hundradelar',lgr:'Tal i decimalform',ny:'åk 5–7',k:',',g(){const w=ri(0,9),t=ri(1,9),h=ri(1,9);return pick([()=>{const a=w+t/10,b=w+(t-1)/10+h/100;const f=R()<.5;const[x,y]=f?[a,b]:[b,a];return cho('Vilket tal är störst?',[fmt(x),fmt(y)],fmt(a),{help:`Skriv lika många decimaler: ${fmt(a)}0 och ${fmt(b)}. Jämför tiondelarna först. ${fmt(a)} är störst.`});},()=>num('',w+h/100,{p:`Skriv ${w} hela och ${h} hundradelar som decimaltal.`,help:`Hundradelar står på andra platsen efter kommat. Tiondelarna är 0: ${fmt(w+h/100)}.`}),()=>num(`${fmt(w+t/10+.09)} + 0,01 = ${B}`,w+t/10+.1,{help:`Nio hundradelar och en till blir en tiondel. Svaret är ${fmt(w+t/10+.1)}.`})])();}},
{id:'t11',a:'tal',lvl:11,n:'Negativa tal',lgr:'Negativa tal',ny:'åk 5–7',k:'−',g(){const a=-ri(1,9),b=-ri(1,9);return pick([()=>num('',a,{p:'Vilket tal pekar pilen på?',vis:{t:'line',min:-10,max:10,step:1,lab:5,mark:a,hide:1},help:`Till vänster om 0 är talen negativa. Räkna stegen från 0: ${fmt(a)}.`}),()=>{const c=b===a?a-1:b,m=Math.max(a,c);return cho('Vilket tal är störst?',[fmt(a),fmt(c)],fmt(m),{sup:{t:'line',min:-10,max:0,step:1,lab:5,mark:m},help:`Störst är talet längst till höger på tallinjen: ${fmt(m)}.`});},()=>{const u=ri(2,12);return num('',a+u,{p:`Det är ${fmt(a)} grader. Det blir ${u} grader varmare. Hur många grader är det då?`,sup:{t:'line',min:-10,max:12,step:1,lab:2,mark:a},help:`Gå ${u} steg åt höger från ${fmt(a)}. Du hamnar på ${fmt(a+u)}.`});}])();}},
{id:'t12',a:'tal',lvl:12,n:'Avrunda och flytta decimaler',lgr:'Positionssystemet, decimalform',ny:'åk 5–7',k:',',g(){return pick([()=>{const n=ri(101,999),x=n/100;if(n%10===0)return num('',x,{p:`Avrunda ${fmt(x)}1 till tiondelar.`,help:`Hundradelen är 0, så tiondelen ändras inte: ${fmt(x)}.`});const y=Math.round(n/10)/10;return num('',y,{p:`Avrunda ${fmt(x)} till tiondelar.`,help:`Titta på hundradelen. 5 eller mer avrundas uppåt. Svaret är ${fmt(y)}.`});},()=>{const n=ri(11,999)/100,m=pick([10,100]);return num(`${fmt(n)} · ${m} = ${B}`,n*m,{help:`Gånger ${m} flyttar siffrorna ${m===10?'ett steg':'två steg'} åt vänster. Svaret är ${fmt(n*m)}.`});},()=>{const n=ri(11,999),m=pick([10,100]);return num(`${n} / ${m} = ${B}`,n/m,{help:`Delat med ${m} flyttar siffrorna ${m===10?'ett steg':'två steg'} åt höger. Svaret är ${fmt(n/m)}.`});}])();}},
{id:'t13',a:'tal',lvl:13,n:'Procent, bråk och decimaltal',lgr:'Procentform, bråk- och decimalform',ny:'åk 5–7',k:',',g(){const F=[['1/2',.5],['1/4',.25],['3/4',.75],['1/5',.2],['2/5',.4],['3/5',.6],['4/5',.8],['1/10',.1],['3/10',.3],['7/10',.7],['9/10',.9]];const[f,v]=pick(F),pc=Math.round(v*100);return pick([()=>num(`${f} = ${B} %`,pc,{help:`Hela är 100 %. ${f} av 100 är ${pc}, alltså ${pc} %.`}),()=>{const p=ri(1,99);return num(`${p} % = ${B}`,p/100,{p:'Skriv som decimaltal.',help:`Procent betyder hundradelar. ${p} % = ${p}/100 = ${fmt(p/100)}.`});},()=>num(`${f} = ${B}`,v,{p:'Skriv som decimaltal.',help:`${f} betyder ${f.replace('/',' delat med ')}. Det är ${fmt(v)}.`})])();}},

// --- Plus och minus ---
{id:'p0',a:'pm',lvl:0,n:'Lägga ihop',lgr:'Addition',ny:'åk 1',g(){const a=ri(1,4),b=ri(1,5-a);return add(a,b,{vis:{t:'two',a,b}});}},
{id:'p1',a:'pm',lvl:1,n:'Ta bort',lgr:'Subtraktion',ny:'åk 1',g(){const a=ri(2,7),b=ri(1,a-1);return sub(a,b,{vis:{t:'dots',n:a,x:b}});}},
{id:'p2',a:'pm',lvl:2,n:'Plus till 10',lgr:'Huvudräkning 0–10',ny:'åk 1',auto:1,g(){const a=ri(0,9),b=ri(1,10-a);return add(a,b,{sup:{t:'two',a,b}});}},
{id:'p3',a:'pm',lvl:2,n:'Minus till 10',lgr:'Huvudräkning 0–10',ny:'åk 1',auto:1,g(){const a=ri(3,10),b=ri(1,a);return sub(a,b,{sup:{t:'dots',n:a,x:b}});}},
{id:'p4',a:'pm',lvl:3,n:'Femkamrater och tiokamrater',lgr:'Dela upp tal, obekanta tal',ny:'åk 1–2',auto:1,g(){const s=R()<.25?5:10,a=ri(0,s);return R()<.5?num(`${a} + ${B} = ${s}`,s-a,{sup:{t:'two',a,b:s-a,ghost:1},help:`${a} och ${s-a} är kamrater. Tillsammans blir de ${s}.`}):num(`${s} − ${a} = ${B}`,s-a,{sup:{t:'dots',n:s,x:a},help:`${a} och ${s-a} är ${s===10?'tio':'fem'}kamrater. Tar du bort ${a} från ${s} blir ${s-a} kvar.`});}},
{id:'p5',a:'pm',lvl:4,n:'Plus till 20',lgr:'Huvudräkning 0–20',ny:'åk 2',auto:1,g(){const a=ri(3,9),b=ri(Math.max(2,10-a),9);return add(a,b,{sup:{t:'ten',a,b}});}},
{id:'p6',a:'pm',lvl:4,n:'Minus till 20',lgr:'Huvudräkning 0–20',ny:'åk 2',auto:1,g(){const a=ri(11,18),b=ri(a-9,9);return sub(a,b,{sup:{t:'line',min:0,max:20,step:1,lab:5,mark:a}});}},
{id:'p7',a:'pm',lvl:5,n:'Plus och minus till 100, lätta',lgr:'Huvudräkning',ny:'åk 3–4',g(){const t1=ri(2,8),o1=ri(1,8);if(R()<.5){const t2=ri(1,9-t1),o2=ri(0,9-o1),a=t1*10+o1,b=t2*10+o2;return add(a,b,{sup:{t:'blocks',n:a,m:b}});}const a=t1*10+o1,b=ri(1,t1)*10+ri(0,o1);return b>=a?sub(a,o1,{sup:{t:'blocks',n:a}}):sub(a,b,{sup:{t:'blocks',n:a}});}},
{id:'p8',a:'pm',lvl:6,n:'Plus till 100 med övergång',lgr:'Huvudräkning och skriftliga metoder',ny:'åk 3–4',g(){let a,b;do{a=ri(15,79);b=ri(6,99-a);}while((a%10)+(b%10)<10);return add(a,b,{sup:{t:'blocks',n:a,m:b}});}},
{id:'p9',a:'pm',lvl:6,n:'Minus till 100 med övergång',lgr:'Huvudräkning och skriftliga metoder',ny:'åk 3–4',g(){let a,b;do{a=ri(21,98);b=ri(6,a-3);}while(a%10>=b%10);return sub(a,b,{sup:{t:'blocks',n:a}});}},
{id:'p10',a:'pm',lvl:7,n:'Uppställning, tresiffriga tal',lgr:'Skriftliga metoder',ny:'åk 3–4',g(){if(R()<.5){const a=ri(125,699),b=ri(115,899-a>115?899-a:200);return add(a,b,{sup:{t:'col',a,b,op:'+'}});}const a=ri(311,999),b=ri(105,a-50);return sub(a,b,{sup:{t:'col',a,b,op:'−'}});}},
{id:'p11',a:'pm',lvl:8,n:'Överslag',lgr:'Överslagsräkning, rimlighet',ny:'åk 3–4',g(){const a=ri(2,8)*100+pick([-1,1])*ri(2,14),b=ri(1,a>550?3:5)*100+pick([-1,1])*ri(2,14),pl=R()<.5||b>=a-80,ex=pl?Math.round(a/100)*100+Math.round(b/100)*100:Math.round(a/100)*100-Math.round(b/100)*100;const o=shuffle([ex,ex+100,ex>=200?ex-100:ex+200,ex+300]).sort((x,y)=>x-y);return cho('Vilket är närmast? Räkna i hundratal.',o,ex,{e:`${a} ${pl?'+':'−'} ${b}`,help:`Avrunda först: ${a} ≈ ${Math.round(a/100)*100} och ${b} ≈ ${Math.round(b/100)*100}. Då blir svaret ungefär ${ex}.`});}},
{id:'p12',a:'pm',lvl:8,n:'Uppställning, stora tal',lgr:'Skriftliga metoder',ny:'åk 3–4',g(){const a=ri(2100,8999),b=ri(1050,a-300>1050?Math.min(a-300,6000):1500);return R()<.5?add(a,b,{sup:{t:'col',a,b,op:'+'}}):sub(a,Math.min(a-1,b),{sup:{t:'col',a,b:Math.min(a-1,b),op:'−'}});}},
{id:'p13',a:'pm',lvl:9,n:'Plus och minus med tiondelar',lgr:'Beräkningar i decimalform',ny:'åk 5–7',k:',',g(){let a=ri(11,95),b=ri(2,60);if(R()<.5)return num(`${fmt(a/10)} + ${fmt(b/10)} = ${B}`,(a+b)/10,{help:`Räkna i tiondelar: ${a} tiondelar + ${b} tiondelar = ${a+b} tiondelar. Det är ${fmt((a+b)/10)}.`});if(b>a)[a,b]=[b,a];return num(`${fmt(a/10)} − ${fmt(b/10)} = ${B}`,(a-b)/10,{help:`Räkna i tiondelar: ${a} tiondelar − ${b} tiondelar = ${a-b} tiondelar. Det är ${fmt((a-b)/10)}.`});}},
{id:'p14',a:'pm',lvl:10,n:'Plus och minus med hundradelar',lgr:'Beräkningar i decimalform',ny:'åk 5–7',k:',',g(){let a=ri(105,950),b=ri(1,60)*pick([1,10]);if(b>=a)b=ri(2,99);const pl=R()<.5,r=pl?a+b:a-b;return num(`${fmt(a/100)} ${pl?'+':'−'} ${fmt(b/100)} = ${B}`,r/100,{help:`Skriv kommatecken under kommatecken och fyll ut med nollor. ${(a/100).toFixed(2).replace('.',',')} ${pl?'+':'−'} ${(b/100).toFixed(2).replace('.',',')} = ${fmt(r/100)}.`});}},
{id:'p15',a:'pm',lvl:11,n:'Räkna under noll',lgr:'Negativa tal',ny:'åk 5–7',k:'−',g(){if(R()<.5){const a=ri(0,8),b=ri(a+1,a+8);return num(`${a} − ${b} = ${B}`,a-b,{sup:{t:'line',min:-10,max:10,step:1,lab:5,mark:a},help:`Gå ner till 0 först. Det är ${a} steg. Sedan ${b-a} steg till: ${fmt(a-b)}.`});}const a=-ri(1,9),b=ri(1,14);return num(`${fmt(a)} + ${b} = ${B}`,a+b,{sup:{t:'line',min:-10,max:10,step:1,lab:5,mark:a},help:`Börja på ${fmt(a)} och gå ${b} steg åt höger. Du hamnar på ${fmt(a+b)}.`});}},
{id:'p16',a:'pm',lvl:12,n:'Obekanta tal',lgr:'Enkla ekvationer',ny:'åk 5–7',g(){const x=ri(12,180),b=ri(15,190);return pick([()=>num('',x,{p:`x + ${b} = ${x+b}. Vad är x?`,help:`Ta bort ${b} från båda sidor: x = ${x+b} − ${b} = ${x}.`}),()=>num('',x,{p:`x − ${b} = ${fmt(x)}. Vad är x?`,ans:x+b,help:`Lägg till ${b} på båda sidor: x = ${x} + ${b} = ${x+b}.`}),()=>num('',x,{p:`${x+b} − x = ${b}. Vad är x?`,help:`Skillnaden mellan ${x+b} och ${b} är x = ${x}.`})])();}},
{id:'p17',a:'pm',lvl:13,n:'Blandade steg med decimaler',lgr:'Beräkningar i flera steg',ny:'åk 5–7',k:',',g(){const a=ri(21,99),b=ri(11,60),c=ri(5,Math.min(a+b-5,70));const r=(a+b-c)/10;if(R()<.5)return num(`${fmt(a/10)} + ${fmt(b/10)} − ${fmt(c/10)} = ${B}`,r,{help:`Ta ett steg i taget: ${fmt(a/10)} + ${fmt(b/10)} = ${fmt((a+b)/10)}. Sedan ${fmt((a+b)/10)} − ${fmt(c/10)} = ${fmt(r)}.`});const k1=ri(15,60),k2=ri(12,35);return num('',100-(k1+k2)/1-.5,{p:`Du har 100 kr och köper för ${k1},50 kr och ${k2} kr. Hur mycket har du kvar?`,help:`Lägg ihop först: ${k1},50 + ${k2} = ${k1+k2},50. Sedan 100 − ${k1+k2},50 = ${fmt(100-k1-k2-.5)} kr.`});}},

// --- Gånger och delat ---
{id:'g0',a:'gd',lvl:1,n:'Dela lika',lgr:'Division',ny:'åk 2',g(){const k=ri(2,3),q=ri(1,5);return num('',q,{p:`${k*q} äpplen ska delas lika på ${k} barn. Hur många får varje barn?`,vis:{t:'dots',n:k*q},help:`Dela ut ett äpple i taget. Varje barn får ${q}.`,supAns:{t:'groups',g:k,n:q}});}},
{id:'g1',a:'gd',lvl:2,n:'Dubbelt',lgr:'Proportionella samband',ny:'åk 1',auto:1,g(){const n=ri(1,10);return num('',2*n,{p:`Vad är dubbelt så mycket som ${n}?`,sup:{t:'groups',g:2,n},help:`Dubbelt är lika mycket en gång till: ${n} + ${n} = ${2*n}.`});}},
{id:'g2',a:'gd',lvl:3,n:'Hälften',lgr:'Proportionella samband',ny:'åk 1',auto:1,g(){const n=ri(1,10);return num('',n,{p:`Vad är hälften av ${2*n}?`,sup:{t:'dots',n:2*n},help:`Dela ${2*n} i två lika stora delar: ${n} + ${n} = ${2*n}. Hälften är ${n}.`});}},
{id:'g3',a:'gd',lvl:4,n:'Lika stora grupper',lgr:'Multiplikation',ny:'åk 2',g(){const g=ri(2,5),n=ri(2,5);return R()<.5?mul(g,n,{vis:{t:'groups',g,n},sup:null}):num('',g*n,{p:`${g} rader med ${n} i varje. Hur många är det?`,vis:{t:'array',r:g,c:n},help:hMul(g,n)});}},
{id:'g4',a:'gd',lvl:5,n:'Tabell 2, 5 och 10',lgr:'Multiplikation',ny:'åk 3–4',auto:1,g(){const t=pick([2,5,10]),n=ri(1,10);return R()<.5?mul(t,n):mul(n,t);}},
{id:'g5',a:'gd',lvl:6,n:'Dela med 2, 5 och 10',lgr:'Division, samband',ny:'åk 3–4',auto:1,g(){const t=pick([2,5,10]),n=ri(1,10);return div(t*n,t,{sup:{t:'array',r:n,c:t}});}},
{id:'g6',a:'gd',lvl:6,n:'Tabell 3 och 4',lgr:'Multiplikation',ny:'åk 3–4',auto:1,g(){const t=pick([3,4]),n=ri(2,10);return R()<.5?mul(t,n):mul(n,t);}},
{id:'g7',a:'gd',lvl:7,n:'Tabell 6, 7, 8 och 9',lgr:'Multiplikation',ny:'åk 3–4',auto:1,g(){const t=ri(6,9),n=ri(3,10);return R()<.5?mul(t,n):mul(n,t);}},
{id:'g8',a:'gd',lvl:7,n:'Alla divisioner i tabellen',lgr:'Division, samband',ny:'åk 3–4',auto:1,g(){const t=ri(3,9),n=ri(2,10);return R()<.7?div(t*n,t):num(`${t} · ${B} = ${t*n}`,n,{help:hDiv(t*n,t)});}},
{id:'g9',a:'gd',lvl:8,n:'Gånger 10, 100 och hela tiotal',lgr:'Huvudräkning',ny:'åk 3–4',g(){return pick([()=>{const a=ri(12,99),m=pick([10,100]);return num(`${a} · ${m} = ${B}`,a*m,{help:`Siffrorna flyttar ${m===10?'ett':'två'} steg åt vänster: ${fmt(a*m)}.`});},()=>{const a=ri(2,9),b=ri(2,9)*10;return num(`${a} · ${b} = ${B}`,a*b,{help:`Ta ${a} · ${b/10} = ${a*b/10} först. Sedan gånger 10: ${fmt(a*b)}.`});},()=>{const a=ri(2,9),b=ri(2,9);return num(`${a*b*10} / ${a} = ${B}`,b*10,{help:`Ta ${a*b} / ${a} = ${b} först. Sedan gånger 10: ${b*10}.`});}])();}},
{id:'g10',a:'gd',lvl:9,n:'Tvåsiffrigt gånger ensiffrigt',lgr:'Skriftliga metoder',ny:'åk 3–4',g(){const a=ri(13,89),b=ri(3,9),t=Math.floor(a/10)*10,o=a%10;return num(`${a} · ${b} = ${B}`,a*b,{help:o?`Dela upp ${a} i ${t} och ${o}. ${t} · ${b} = ${t*b} och ${o} · ${b} = ${o*b}. Tillsammans ${a*b}.`:`Ta ${a/10} · ${b} = ${a/10*b} och sedan gånger 10: ${a*b}.`});}},
{id:'g11',a:'gd',lvl:9,n:'Kort division',lgr:'Skriftliga metoder',ny:'åk 3–4',g(){const b=ri(2,9),q=ri(12,Math.floor(400/b)),a=b*q,t=Math.floor(q/10)*10,o=q%10;return div(a,b,{help:o?`Dela upp ${a} i ${t*b} och ${o*b}. ${t*b} / ${b} = ${t} och ${o*b} / ${b} = ${o}. Tillsammans ${q}.`:hDiv(a,b)});}},
{id:'g12',a:'gd',lvl:10,n:'Tresiffrigt gånger och delat',lgr:'Skriftliga metoder',ny:'åk 5–7',g(){const b=ri(3,9);if(R()<.5){const a=ri(112,899),h=Math.floor(a/100)*100,r=a-h;return num(`${a} · ${b} = ${B}`,a*b,{help:r?`Dela upp: ${h} · ${b} = ${fmt(h*b)} och ${r} · ${b} = ${r*b}. Tillsammans ${fmt(a*b)}.`:`${h} · ${b} = ${fmt(h*b)}.`});}const q=ri(102,299);return div(q*b,b,{help:`Dela en siffra i taget från vänster och ta med resten till nästa. ${fmt(q*b)} / ${b} = ${q}. Kontrollera: ${q} · ${b} = ${fmt(q*b)}.`});}},
{id:'g13',a:'gd',lvl:11,n:'Tvåsiffrigt gånger tvåsiffrigt',lgr:'Skriftliga metoder',ny:'åk 5–7',g(){const a=ri(12,59),b=ri(12,49),t=Math.floor(b/10)*10,o=b%10;return num(`${a} · ${b} = ${B}`,a*b,{help:o?`Dela upp ${b} i ${t} och ${o}. ${a} · ${t} = ${fmt(a*t)} och ${a} · ${o} = ${a*o}. Tillsammans ${fmt(a*b)}.`:`Ta ${a} · ${t/10} = ${a*t/10} och sedan gånger 10: ${fmt(a*b)}.`});}},
{id:'g14',a:'gd',lvl:11,n:'Räkneordning',lgr:'Räknesätten och regler för dem',ny:'åk 5–7',g(){const a=ri(2,20),b=ri(2,9),c=ri(2,9);return pick([()=>num(`${a} + ${b} · ${c} = ${B}`,a+b*c,{help:`Gånger före plus: ${b} · ${c} = ${b*c}. Sedan ${a} + ${b*c} = ${a+b*c}.`}),()=>num(`(${a} + ${b}) · ${c} = ${B}`,(a+b)*c,{help:`Parentesen först: ${a} + ${b} = ${a+b}. Sedan ${a+b} · ${c} = ${(a+b)*c}.`}),()=>num(`${b*c+a} − ${b*c} / ${c} = ${B}`,b*c+a-b,{help:`Delat före minus: ${b*c} / ${c} = ${b}. Sedan ${b*c+a} − ${b} = ${b*c+a-b}.`})])();}},
{id:'g15',a:'gd',lvl:12,n:'Gånger och delat med decimaltal',lgr:'Beräkningar i decimalform',ny:'åk 5–7',k:',',g(){const a=ri(11,89),b=ri(2,9);if(R()<.5)return num(`${fmt(a/10)} · ${b} = ${B}`,a*b/10,{help:`Räkna i tiondelar: ${a} · ${b} = ${a*b} tiondelar. Det är ${fmt(a*b/10)}.`});return num(`${fmt(a*b/10)} / ${b} = ${B}`,a/10,{help:`Räkna i tiondelar: ${a*b} / ${b} = ${a} tiondelar. Det är ${fmt(a/10)}.`});}},
{id:'g16',a:'gd',lvl:13,n:'Procent av ett antal',lgr:'Proportionalitet i procentform',ny:'åk 5–7',g(){const p=pick([5,10,20,25,30,40,50,60,75,80,90]),u=p%25===0?4:p%10===0?10:20,n=ri(2,20)*u;return num('',n*p/100,{p:`Vad är ${p} % av ${n}?`,help:p===50?`50 % är hälften: ${n} / 2 = ${n/2}.`:p%25===0?`25 % är en fjärdedel: ${n} / 4 = ${n/4}.${p===75?` Tre fjärdedelar är 3 · ${n/4} = ${n*3/4}.`:''}`:`10 % är ${fmt(n/10)}. ${p} % är ${fmt(p/10)} gånger så mycket: ${fmt(n*p/100)}.`});}}
];
const AREAS=[{id:'tal',n:'Tal'},{id:'pm',n:'Plus och minus'},{id:'gd',n:'Gånger och delat'}];
const byId={};S.forEach(s=>byId[s.id]=s);
const list=a=>S.filter(s=>s.a===a);
const levels=a=>[...new Set(list(a).map(s=>s.lvl))];

function gen(id){const s=byId[id],q=s.g();if(s.fix)s.fix(q);q.id=id;q.k=s.k||'';q.key=(q.p||'')+'|'+(q.e||'')+'|'+JSON.stringify(q.vis||'')+q.ans;return q;}
function check(q,v){return q.opts?String(v)===String(q.ans):Math.abs(parse(v)-q.ans)<1e-9;}
function speech(q){let t=(q.p?q.p+' ':'')+(q.p&&q.opts&&q.e&&/tecken/.test(q.p)?'':(q.e||''));
  return t.replace(/\u00a0/g,'').replace(/(\d) \/ (\d)/g,'$1 delat med $2').replace(/·/g,' gånger ').replace(/−\s?(?=\d)/g,m=>m.length>1?' minus ':' minus ').replace(/\+/g,' plus ').replace(/=/g,' är lika med ').replace(/☐/g,' vad ').replace(/%/g,' procent').replace(/\s+/g,' ').trim();}

/* ---------- Klurigt: fördjupning på ungefär samma nivå ---------- */
const K=[
 [()=>{const a=ri(1,7),b=ri(1,3);return num('',a,{p:`Jag tänker på ett tal. Jag lägger till ${b} och får ${a+b}. Vilket tal tänkte jag på?`,help:`Gå baklänges: ${a+b} − ${b} = ${a}.`});},
  ()=>{const a=ri(1,6);return num('',a,{p:`Två lika stora tal blir ${2*a} tillsammans. Vilket är talet?`,help:`${a} + ${a} = ${2*a}.`});},
  ()=>{const s=ri(1,3),d=ri(1,2),x=[0,1,2,3].map(i=>s+i*d);return num(`${x.slice(0,3).join(', ')}, ${B}`,x[3],{p:'Hitta mönstret. Vad kommer sedan?',help:`Talen ökar med ${d} varje gång. ${x[2]} + ${d} = ${x[3]}.`});},
  ()=>{const a=ri(2,4),b=ri(1,3);return num('',a+b+b,{p:`Ali har ${a+b} kulor. Mia har ${b} fler än Ali. Hur många har Mia?`,help:`${a+b} + ${b} = ${a+2*b}.`});}],
 [()=>{const x=ri(5,20),d=ri(1,6);return num('',x+d,{p:`Två tal har summan ${2*x+d} och skillnaden ${d}. Vilket är det större talet?`,help:`Ta bort skillnaden: ${2*x+d} − ${d} = ${2*x}. Hälften är ${x}. Det större är ${x} + ${d} = ${x+d}.`});},
  ()=>{const x=ri(2,10),m=ri(2,5),b=ri(1,9);return num('',x,{p:`Jag tänker på ett tal. Jag tar det gånger ${m} och lägger till ${b}. Då får jag ${x*m+b}. Vilket är talet?`,help:`Gå baklänges: ${x*m+b} − ${b} = ${x*m}. Sedan ${x*m} / ${m} = ${x}.`});},
  ()=>{const s=ri(1,5),x=[s,2*s,4*s,8*s,16*s];return num(`${x.slice(0,4).join(', ')}, ${B}`,x[4],{p:'Hitta mönstret. Vad kommer sedan?',help:`Varje tal är dubbelt så stort som det förra. ${x[3]} · 2 = ${x[4]}.`});},
  ()=>{const k=ri(1,5),h=ri(1,6);return num('',k,{p:`På gården finns kor och höns. De har ${k+h} huvuden och ${4*k+2*h} ben. Hur många kor finns det?`,help:`Om alla vore höns skulle det vara ${2*(k+h)} ben. Det finns ${2*k} ben för mycket, och varje ko har 2 extra. ${2*k} / 2 = ${k} kor.`});}],
 [()=>{const n=ri(9,60);return num('',n-1,{p:`Tre tal i rad har summan ${3*n}. Vilket är det minsta talet?`,help:`Talet i mitten är ${3*n} / 3 = ${n}. Det minsta är ${n-1}.`});},
  ()=>{const a=pick([3,4,6]),b=pick([5,7]),m=a*b;return num('',Math.floor(100/m),{p:`Hur många av talen 1 till 100 går att dela jämnt med både ${a} och ${b}?`,help:`Talen måste gå att dela med ${m}. ${[...Array(Math.floor(100/m))].map((_,i)=>m*(i+1)).join(', ')} är ${Math.floor(100/m)} stycken.`});},
  ()=>{const n=ri(4,9);return num(`1, 4, 9, 16, … Vilket är tal nummer ${n}?`,n*n,{p:'Hitta mönstret.',help:`Tal nummer ${n} är ${n} · ${n} = ${n*n}.`});},
  ()=>{const p=pick([10,20,25,50]),x=ri(2,12)*20;return num('',x,{p:`En tröja kostar ${fmt(x*(100-p)/100)} kr efter ${p} % rabatt. Vad kostade den från början?`,help:`${fmt(x*(100-p)/100)} kr är ${100-p} % av priset. 1 % är ${fmt(x/100)} kr, så 100 % är ${x} kr.`});},
  ()=>{const k=ri(6,20),h=ri(5,20);return num('',k,{p:`I hagen finns kor och höns. De har ${k+h} huvuden och ${4*k+2*h} ben. Hur många kor finns det?`,help:`Alla höns skulle ge ${2*(k+h)} ben. ${4*k+2*h} − ${2*(k+h)} = ${2*k} extra ben, två per ko: ${k} kor.`});}]
];
function klur(lvl){const q=pick(K[lvl<4?0:lvl<8?1:2])();q.k='';q.klur=1;q.key=(q.p||'')+q.e;return q;}

/* ---------- Spelare ---------- */
const DAY=864e5;
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function newPlayer(name,av,grade,now){return{v:1,id:Math.random().toString(36).slice(2,10),name,av,grade,from:grade,c:now,t:now,ar:{},s:{},days:{},klur:0};}
const rec=(p,id)=>p.s[id]||(p.s[id]={st:'open',n:0,c:0,ms:0,r:[],t:0});

/* Starttest: två uppgifter per nivå, en tredje om det blev ett av två. Hoppar ett år i taget, sedan halvår. */
function newTest(a,grade){const L=levels(a);let i=L.findIndex(l=>l>=grade*2);if(i<0)i=L.length-1;return{a,L,i,lo:-1,hi:L.length,n:0,ok:0,tot:0};}
function testQ(t){return gen(pick(list(t.a).filter(s=>s.lvl===t.L[t.i])).id);}
function testAnswer(t,ok){t.n++;t.tot++;if(ok)t.ok++;
  if(t.n<2||(t.n===2&&t.ok===1))return false;
  if(t.ok>=2)t.lo=Math.max(t.lo,t.i);else t.hi=Math.min(t.hi,t.i);
  t.n=t.ok=0;if(t.hi-t.lo<=1)return true;
  if(t.hi===t.L.length)t.i=Math.min(t.L.length-1,t.i+2);else if(t.lo===-1)t.i=Math.max(0,t.i-2);else t.i=Math.floor((t.lo+t.hi)/2);
  return false;}
/* Startplats: testets nivå, men aldrig senare än årskursen "from" (99 = testet avgör helt). */
function place(p,a,lvl){const l=list(a),st=Math.min(Math.max(lvl,0),p.from===99?99:p.from*2);let cur=l.findIndex(s=>s.lvl>=st);if(cur<0)cur=l.length-1;
  l.forEach((s,i)=>{const r=p.s[s.id];if(i<cur&&!(r&&r.st==='done'))rec(p,s.id).st='skip';else if(i>=cur&&r&&r.st==='skip')r.st='open';});
  while(cur<l.length&&p.s[l[cur].id]&&p.s[l[cur].id].st==='done')cur++;
  return cur;}
function finishTest(p,t,now){const lvl=t.lo<0?-1:t.L[t.lo];p.ar[t.a]={test:lvl,tn:t.tot,cur:place(p,t.a,lvl),t:now,tt:now};p.t=now;return lvl;}
function setFrom(p,from,now){p.from=from;for(const a in p.ar){p.ar[a].cur=place(p,a,p.ar[a].test);p.ar[a].t=now;}p.t=now;}
const curSkill=(p,a)=>{const x=p.ar[a];return x?list(a)[x.cur]||null:null;};
/* Färdigheter under testnivån får först en snabbkoll på fem uppgifter. */
const wantsCheck=(p,s)=>{const r=p.s[s.id];return s.lvl<=p.ar[s.a].test&&!(r&&(r.nc||r.r.length));};
const dueReviews=(p,a,now)=>list(a).filter(s=>{const r=p.s[s.id];return r&&r.st==='done'&&r.rep&&r.rep.length&&r.next<=now;});

/* ---------- Pass ---------- mode: round | check | klur | rep */
function start(p,a,mode,now){
  const s=curSkill(p,a);let items=[],rev=null;
  if(mode==='round'){items=Array(10).fill(0).map(()=>({m:'main'}));}
  else if(mode==='check')items=Array(5).fill(0).map(()=>({m:'main'}));
  else if(mode==='klur')items=Array(3).fill(0).map(()=>({m:'klur'}));
  if(mode==='round'||mode==='rep'){const d=dueReviews(p,a,now).filter(x=>x!==s);if(d.length)rev=d.sort((x,y)=>p.s[x.id].next-p.s[y.id].next)[0].id;
    else if(mode==='rep')rev=pick(list(a).filter(x=>p.s[x.id]&&p.s[x.id].st==='done')).id;}
  if(rev){const it={m:'rev'};if(mode==='rep')items=[it,{...it},{...it}];else[9,6,3].forEach(i=>items.splice(i,0,{...it}));}
  const r=s&&rec(p,s.id);
  const x={a,mode,id:s?s.id:null,rev,items,pos:0,ok:0,no:0,row:0,pauses:0,rok:0,rn:0,redo:[],seen:{},sup:!!(r&&r.sup),q:null,times:[]};
  nextQ(p,x);return x;}
function nextQ(p,x){const it=x.items[x.pos];if(!it){x.q=null;return;}
  if(it.m==='redo'){x.q=it.q;return;}
  const l=x.id?byId[x.id].lvl:13;let q,i=0;
  do q=it.m==='klur'?klur(l):gen(it.m==='rev'?x.rev:x.id);while(x.seen[q.key]&&++i<25);
  x.seen[q.key]=1;x.q=q;}
/* Bara första försöket räknas. Svarar {ok, pause, end}. */
function answer(p,x,v,ms,now){
  const it=x.items[x.pos],q=x.q,ok=check(q,v);ms=Math.min(ms,60000);let pause=false,end=false;
  const D=p.days[dayKey(now)]||(p.days[dayKey(now)]={n:0,c:0,ms:0});D.n++;D.ms+=ms;if(ok)D.c++;p.t=now;
  if(it.m==='main'||it.m==='rev'){const r=rec(p,q.id);r.n++;r.t=now;if(ok){r.c++;r.ms+=ms;}}
  if(it.m==='main'){if(ok){x.ok++;x.row=0;x.times.push(ms);}else{x.no++;x.row++;if(x.redo.length<3)x.redo.push(q);}
    if(x.mode==='check'&&!ok)end=true;
    if(x.mode==='round'){if(x.no>=7)end=true;else if(x.row>=3){x.row=0;x.pauses++;if(x.pauses>=2)end=true;else pause=true;}}}
  else if(it.m==='rev'){x.rn++;if(ok)x.rok++;}
  else if(it.m==='klur'&&ok){x.ok++;p.klur=(p.klur||0)+1;}
  x.pos++;
  if(!end&&x.pos>=x.items.length&&x.mode==='round'&&x.redo.length&&!x.did){x.did=1;x.items=x.items.concat(x.redo.map(q=>({m:'redo',q})));}
  if(end||x.pos>=x.items.length)end=true;else nextQ(p,x);
  x.early=end&&x.pos<x.items.length;
  return{ok,pause,end,main:it.m};}
const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:0;};
function advance(p,a){const l=list(a),A=p.ar[a];let i=A.cur+1;while(i<l.length&&(p.s[l[i].id]||{}).st==='done')i++;A.cur=i;}
function finish(p,x,now){
  const out={type:'',score:x.ok};const A=p.ar[x.a];
  if(x.mode==='klur'){out.type='klur';return out;}
  // Repetition
  if(x.rn===3){const r=p.s[x.rev];if(x.rok>=2){if(r.rep&&r.rep.length&&r.next<=now){r.rep.shift();if(r.rep.length)r.next=now+r.rep[0]*DAY;}out.rev='ok';}
    else{r.st='open';r.rep=[];r.nc=1;r.stuck=0;out.rev='open';}r.t=now;}
  if(x.mode==='rep'){if(out.rev==='open'){A.cur=list(x.a).findIndex(s=>s.id===x.rev);A.t=now;}out.type='rep';return out;}
  const s=byId[x.id],r=rec(p,x.id);r.t=now;A.t=now;
  const pass=(rep,gold,how)=>{r.st='done';r.gold=gold||r.gold||0;r.how=how;r.rep=rep;r.next=now+rep[0]*DAY;r.stuck=0;r.sup=0;r.retry=0;r.d=now;advance(p,x.a);};
  if(x.mode==='check'){if(x.ok===5){pass([21],1,'koll');out.type='check-ok';}else{r.nc=1;out.type='check-no';}}
  else{
    const sc=x.ok;r.r.push([now,sc]);r.r=r.r.slice(-8);
    const slow=s.auto&&median(x.times)>6000;r.slow=slow?1:0;
    if(sc===10&&!slow){pass([21],1,'omg');out.type='gold';}
    else if(sc>=8){pass([2,7,21],sc===10,'omg');out.type=sc===10?'gold':'pass';out.slow=slow;}
    else{r.stuck=(r.stuck||0)+1;
      if(sc>=6){r.sup=1;r.retry=0;out.type='stay';}
      else if(sc>=4&&!r.retry&&!x.early){r.retry=1;r.sup=1;out.type='retry';}
      else{r.retry=0;r.sup=1;if(A.cur>0){A.cur--;const b=rec(p,list(x.a)[A.cur].id);b.st='open';b.nc=1;b.sup=1;b.rep=[];out.type='back';}else out.type='stay';}
    }}
  // En missad repetition öppnar den gamla stationen igen, utan att senare framsteg försvinner.
  if(out.rev==='open'){const i=list(x.a).findIndex(z=>z.id===x.rev);if(i<A.cur)A.cur=i;}
  return out;}

/* ---------- Sammanfattning för vuxna ---------- */
function lvlName(l){if(l<0)return'Före förskoleklass';const g=Math.floor(l/2);return(g?'Åk '+g:'Förskoleklass')+(l%2?', andra halvan':', första halvan');}
function summary(p,now){return AREAS.map(a=>{const A=p.ar[a.id],l=list(a.id);if(!A)return{...a,on:0};
  const s=l[A.cur]||null,n=l.reduce((t,z)=>t+((p.s[z.id]||{}).n||0),0);
  return{...a,on:1,done:!s,lvl:s?s.lvl:13,test:A.test,skill:s,cnt:n,sure:n>=30,due:dueReviews(p,a.id,now).length,
    stuck:l.filter(z=>{const r=p.s[z.id];return r&&r.st!=='done'&&(r.stuck||0)>=3;}),slow:l.filter(z=>(p.s[z.id]||{}).slow),skills:l.map(z=>({s:z,r:p.s[z.id]||null}))};});}
/* Slår ihop två kopior av samma barn: senaste ändringen per färdighet gäller. */
function merge(a,b){const n=a.t>=b.t?a:b,o=n===a?b:a,r=JSON.parse(JSON.stringify(n));
  for(const k in o.s)if(!r.s[k]||(o.s[k].t||0)>(r.s[k].t||0))r.s[k]=o.s[k];
  for(const k in o.ar)if(!r.ar[k]||o.ar[k].t>r.ar[k].t)r.ar[k]=o.ar[k];
  for(const k in o.days)if(!r.days[k]||o.days[k].n>r.days[k].n)r.days[k]=o.days[k];
  r.klur=Math.max(a.klur||0,b.klur||0);return r;}
function valid(p){return!!(p&&p.v===1&&/^[a-z0-9]{1,12}$/.test(p.id)&&typeof p.name==='string'&&p.s&&p.ar&&p.days&&typeof p.s==='object'&&Object.keys(p.s).every(k=>byId[k]&&Array.isArray(p.s[k].r))&&Object.keys(p.ar).every(k=>AREAS.some(a=>a.id===k)&&Number.isInteger(p.ar[k].cur)));}

const M={S,AREAS,byId,list,levels,gen,klur,check,parse,fmt,speech,newPlayer,newTest,testQ,testAnswer,finishTest,setFrom,curSkill,wantsCheck,dueReviews,start,answer,finish,summary,lvlName,merge,valid,dayKey,DAY,seed(f){R=f||Math.random;}};
if(typeof module!=='undefined')module.exports=M;else root.Motor=M;
})(typeof window!=='undefined'?window:this);

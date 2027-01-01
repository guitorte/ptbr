// node en/fluencia.js ["a phrase" …] — EXPERIMENT: how many times the mouth has to brake in a line.
// A brake = two vowels in a row (po|em) or consonants piling up (z|fl). A consonant linked to the next
// vowel (o-pe-ni-tup) is free. A crude count, not rated by ear yet; the score (motor.js) doesn't use it.
// Without arguments: the rated lines, with the difference in brakes between the two.
'use strict';
const M=require('./motor.js'),fs=require('fs'),path=require('path');
const on=new Set('pl pɹ bl bɹ tɹ dɹ kl kɹ gl gɹ fl fɹ θɹ ʃɹ sp st sk sl sm sn sw tw kw'.split(' '));
function freios(t){const f=M.frase(t).flatMap(p=>p.f).map(x=>x.c);let n=0,d=[],i=0;
 const v=f.map((c,i)=>M.ehVogal(c)?i:-1).filter(i=>i>=0);
 for(let k=1;k<v.length;k++){const r=f.slice(v[k-1]+1,v[k]);if(!r.length){n++;d.push(M.mostrar(f[v[k-1]])+'|'+M.mostrar(f[v[k]]));continue}
  const o=on.has(r.slice(-2).join(''))?2:1;const c=r.length-o;if(c>0){n+=c;d.push(M.mostrar(r.slice(0,c).join(''))+'|'+M.mostrar(r.slice(-o).join('')))}}
 return [n,d.join(' ')]}
if(process.argv.length>2)for(const t of process.argv.slice(2))console.log(t,freios(t));
else{
const rows=fs.readFileSync(path.join(__dirname,'avaliacoes.tsv'),'utf8').split('\n').filter(l=>l.startsWith('linha')).map(l=>l.split('\t'));
for(const r of rows){const a=freios(r[1]),b=freios(r[2]);console.log(String(b[0]-a[0]).padStart(3),r[3].padEnd(6),r[1],a,'/',r[2],b)}
}

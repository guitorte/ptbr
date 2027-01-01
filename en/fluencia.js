// node en/fluencia.js ["a phrase" …] — EXPERIMENT: how many times the mouth has to brake in a line.
// A brake = two vowels in a row (po|em) or consonants piling up (z|fl). A consonant linked to the next
// vowel (o-pe-ni-tup) is free. Count and score live in motor.js (freios, notaFluencia); not calibrated by ear yet.
// Without arguments: the rated lines, with the difference in brakes between the two.
'use strict';
const M=require('./motor.js'),fs=require('fs'),path=require('path');
const freios=t=>{const ps=M.frase(t),f=M.freios(ps);return [f.n,f.onde.join(' ')]};
if(process.argv.length>2)for(const t of process.argv.slice(2))console.log(t,...freios(t),'fluency',M.notaFluencia(M.frase(t)));
else{
const rows=fs.readFileSync(path.join(__dirname,'avaliacoes.tsv'),'utf8').split('\n').filter(l=>l.startsWith('linha')).map(l=>l.split('\t'));
for(const r of rows){const a=freios(r[1]),b=freios(r[2]);console.log(String(b[0]-a[0]).padStart(3),r[3].padEnd(6),r[1],a,'/',r[2],b)}
}

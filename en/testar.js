// node en/testar.js — the scorer against the user's ratings (avaliacoes.tsv)
'use strict';
const fs = require('fs'), path = require('path'), M = require('./motor.js');
const L = fs.readFileSync(path.join(__dirname, 'avaliacoes.tsv'), 'utf8').split('\n').filter(l => l && !l.startsWith('#')).slice(1)
    .map(l => { const [tipo, a, b, nota, fonte] = l.split('\t'); return { tipo, a, b, nota, fonte }; });
// A line tops out at 78, so its bands sit lower than a word's.
const FAIXA = { rima: n => n >= 80 ? 'yes' : n >= 50 ? 'so-so' : 'no', linha: n => n >= 65 ? 'yes' : n >= 45 ? 'so-so' : 'no' };
for (const tipo of ['rima', 'linha']) {
    let ok = 0, n = 0; console.log(`\n${tipo}`);
    for (const x of L.filter(x => x.tipo === tipo)) {
        const s = tipo === 'rima' ? M.notaPalavra(x.a, x.b) : M.notaLinha(M.alvo(x.a), M.linha(M.frase(x.b)));
        if (x.fonte === 'pending') { console.log(`  ?  ${x.a} / ${x.b}: ${s} (not rated yet)`); continue; }
        const num = /^\d+$/.test(x.nota), bom = num ? Math.abs(s - x.nota) <= 10 : FAIXA[tipo](s) === x.nota;
        n++; if (bom) ok++; else console.log(`  ✗  ${x.a} / ${x.b}: ${s}, user ${x.nota} (${x.fonte})`);
    }
    console.log(`  ${ok} of ${n} agree`);
}
console.log(`\n"parente" pairs (${L.filter(x => x.tipo === 'parente').length}) are recorded but have no score of their own.`);

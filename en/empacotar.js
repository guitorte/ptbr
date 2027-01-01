// node en/empacotar.js — packs en/dados/ for the page: palavras.json + pares.json (not committed either).
// Only what the page uses: three pronunciations per word, and pairs whose two words the generator can pick.
'use strict';
const fs = require('fs'), path = require('path');
const M = require('./motor.js'), F = require('./frases.js');
const grava = (nome, linhas) => {
    fs.writeFileSync(path.join(M.DADOS, nome), '[\n' + linhas.map(l => JSON.stringify(l)).join(',\n') + '\n]\n');
    console.log(nome, linhas.length, 'records', (fs.statSync(path.join(M.DADOS, nome)).size / 1e6).toFixed(1) + ' MB');
};
grava('palavras.json', M.BASE.map(([w, ps, r, pos, sent]) => [w, ps.slice(0, 3).join('|'), r, pos, sent, F.conta.get(w) || 0]));
const serve = new Set(F.PALAVRAS.map(p => p.w));
grava('pares.json', [...F.pares].filter(([a]) => serve.has(a))
    .map(([a, m]) => [a, [...m].filter(([b]) => serve.has(b)).map(([b, n]) => b + ':' + n).join(' ')]).filter(x => x[1]));

// node en/palavras.js <word or phrase> …   rhymes, and words with the same consonants / vowels
'use strict';
const M = require('./motor.js');
const LIM = 20, lista = (a, f) => a.slice(0, LIM).map(f).join(', ') || '—';
for (const q of process.argv.slice(2)) {
    const ps = M.frase(q), f = ps.flatMap(p => p.f), A = M.esqueletos(f);
    const D = M.dicionario.filter(x => !x.fraca && x.pos && x.w !== q && x.rank < 30000);
    console.log(`\n## ${q}`);
    if (ps.length === 1) {
        const r = D.map(x => ({ x, n: M.notaPalavra(q, x.w) })).filter(o => o.n >= 65).sort((a, b) => a.x.rank - b.x.rank);
        for (const [t, a, z] of [['rhyme 97+', 97, 101], ['near 80–96', 80, 97], ['loose 65–79', 65, 80]]) {
            const l = r.filter(o => o.n >= a && o.n < z); console.log(`${t} (${l.length}): ${lista(l, o => o.x.w)}`);
        }
    }
    for (const [k, nome, custo] of [['C', 'consonants', M.custoConsoante], ['V', 'vowels', M.custoVogal]]) {
        const l = D.map(x => ({ x, s: M.simEsq(A[k], x[k], custo) })).filter(o => o.s > .72)
            .sort((a, b) => Math.round(b.s * 20) - Math.round(a.s * 20) || a.x.rank - b.x.rank);
        console.log(`${nome} ${M.mostrar(A[k].s)}: ${lista(l, o => o.x.w + (o.s > .999 ? '=' : ''))}`);
    }
}

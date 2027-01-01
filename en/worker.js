// en/worker.js — loads the data and answers the page, off the UI thread.
'use strict';
self.window = self;                                  // phonetic-engine.js and vogais.js hang themselves on window
importScripts('../phonetic-engine.js', '../vogais.js', 'motor.js', 'frases.js');
let M, F;
async function pega(nome) {
    const r = await fetch('dados/' + nome);
    if (!r.ok) throw new Error(nome + ': HTTP ' + r.status);
    return r.json();
}
const pronto = (async () => {
    const [palavras, lista] = await Promise.all([pega('palavras.json'), pega('pares.json')]);
    const conta = new Map(palavras.filter(l => l[5]).map(l => [l[0], l[5]]));
    M = criarMotor(palavras.map(([w, ps, r, pos, s]) => [w, ps.split('|'), r, pos, s]), PhoneticEngine, Vogais.simEsq);
    const pares = new Map(lista.map(([a, t]) => [a, new Map(t.split(' ').map(x => { const i = x.lastIndexOf(':'); return [x.slice(0, i), +x.slice(i + 1)]; }))]));
    F = criarFrases(M, conta, pares);
    return palavras.length;
})();

const silabas = f => f.filter(x => x.st >= 0).map(x => ({ v: M.mostrar(x.c), forte: x.st > 0 }));
function palavra(w) {
    const A = M.frase(w)[0], D = M.dicionario.filter(x => !x.fraca && x.pos && x.w !== w && x.rank < 30000);
    const item = (x, n) => ({ t: x.w, n, pos: x.pos, sent: x.sentidos, sil: x.nSil, rank: x.rank });
    const rima = D.map(x => item(x, M.notaPalavra(w, x.w))).filter(x => x.n >= 65).sort((a, b) => a.rank - b.rank);
    const esq = (k, custo) => D.map(x => item(x, Math.round(M.simEsq(A[k], x[k], custo) * 100))).filter(x => x.n > 72)
        .sort((a, b) => Math.round(b.n / 5) - Math.round(a.n / 5) || a.rank - b.rank).slice(0, 800);
    return { sil: silabas(A.f), grupos: {
        rima: rima.filter(x => x.n >= 97), quase: rima.filter(x => x.n >= 80 && x.n < 97), solta: rima.filter(x => x.n < 80),
        cons: A.C.s ? esq('C', M.custoConsoante) : [], vog: esq('V', M.custoVogal) }, leg: { cons: M.mostrar(A.C.s), vog: M.mostrar(A.V.s) } };
}
const memo = new Map();
function frase(q, { som, folga, leve }) {
    const ps = M.frase(q), T = M.alvo(q), flu = M.notaFluencia(ps);
    const r = { sil: T.s.map(x => ({ v: M.mostrar(x.v), forte: x.s })), flu };
    if (T.s.length > 12) return { ...r, longa: true };
    const k = q + (folga ? '~' : '');
    if (!memo.has(k)) { if (memo.size > 8) memo.clear(); memo.set(k, F.gerar(q, { folga })); }
    const l = memo.get(k).filter(x => !leve || x.fluencia >= flu);
    return { ...r, lista: F.variar(l, { som, piso: folga ? 45 : 60, lim: 90 }).map(x => ({ t: x.txt, som: Math.round(x.nota / .78), flu: x.fluencia })) };
}
onmessage = async ({ data: { id, q, op } }) => {
    try {
        await pronto;
        const faltam = q.split(' ').filter(w => !M.porPalavra.has(w));
        postMessage({ id, ...(faltam.length ? { faltam } : q.includes(' ') ? frase(q, op) : palavra(q)) });
    } catch (e) { postMessage({ id, erro: e.message }); }
};
pronto.then(n => postMessage({ pronto: n }), e => postMessage({ erro: e.message, fatal: true }));

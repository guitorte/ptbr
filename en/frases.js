/**
 * node en/frases.js [--som] [--folga] [--leve] "out of sight" "make it dry" …
 * Phrases with the same beats and strong vowels, built word by word from common word pairs.
 *   (default)  natural first: how often the words go together
 *   --som      the sound score also counts
 *   --leve     only lines at least as fluent as the one typed
 *   --folga    strong vowels may be near instead of equal (needed for whole lines and rare sounds: oil)
 * Each result shows: words sound/fluency (0–100; sound tops out at 78).
 */
'use strict';
(function (raiz) {
// conta: Map word → count; pares: Map word → Map next word → count
function criarFrases(M, conta, pares) {
const TOTAL = 1024908267229;
// Web-page debris of the pair list (menus, months, porn)
const LIXO = new Set(('usa inc jan feb mar apr jun jul aug sep oct nov dec http www com pm am edu org porn sex nude anal xxx fuck fucking ' +
    'shit cum cock dick tits hentai milf bitch teen teens').split(' '));
const PEQUENAS = new Set(("a an the of and in on is it to at as or if my your our we he she i you for by with so but be been was are can his " +
    "her him this that just from could when no do have i'm it's they're i'll we'll you'll i've").split(' '));
const PERTO = { 'Yɔ':20, YO:25, YI:25, 'ɔɑ':14, 'ɑɔ':14, 'ɛæ':18, 'ɛɪ':25 };     // target vowel + candidate (--folga)
const silabas = p => p.f.filter(x => x.st >= 0);
const PALAVRAS = M.dicionario.filter(x => x.rank < 12000 && !LIXO.has(x.w) &&
    (PEQUENAS.has(x.w) || (x.w.length > 2 && (x.pos || x.rank < 400))));

function cabe(p, T, i, folga) {
    const s = silabas(p);
    if (i + s.length > T.s.length) return false;
    return s.every((x, k) => {
        const t = T.s[i + k];
        if (t.s) return x.st >= 1 && (x.c === t.v || (folga && PERTO[t.v + x.c] !== undefined));
        return x.st !== 1 && M.custoVogal(x.c, t.v) <= .45;
    });
}
function gerar(texto, { folga = false, feixe = 6000 } = {}) {
    const T = M.alvo(texto), n = T.s.length;
    const proprias = new Set(M.frase(texto).map(p => p.w).filter(w => !PEQUENAS.has(w)));
    const cabem = T.s.map((_, i) => new Map(PALAVRAS.filter(p => !proprias.has(p.w) && cabe(p, T, i, folga)).map(p => [p.w, p])));
    const camadas = Array.from({ length: n + 1 }, () => []); camadas[0].push({ ws: [], lp: 0 });
    for (let i = 0; i < n; i++) {
        const por = {};
        const vivos = camadas[i].sort((a, b) => b.lp - a.lp).filter(x => {
            const k = x.ws.at(-1)?.w || ''; return (por[k] = (por[k] || 0) + 1) <= 25;
        }).slice(0, feixe);
        for (const x of vivos) {
            const ant = x.ws.at(-1), nAnt = ant && (conta.get(ant.w) || 1e6);
            const op = ant ? [...(pares.get(ant.w) || [])].map(([w, c]) => [cabem[i].get(w), c]).filter(o => o[0]) : [...cabem[i].values()].map(p => [p, 0]);
            for (const [p, c] of op) {
                if (x.ws.includes(p) && !PEQUENAS.has(p.w)) continue;
                const u = conta.get(p.w) || 1e5;
                const lp = ant ? Math.log(c / nAnt) * .6 + Math.log(c * TOTAL / (nAnt * u)) * .4 : Math.log(u / TOTAL) * .35;
                camadas[i + silabas(p).length].push({ ws: [...x.ws, p], lp: x.lp + lp });
            }
        }
    }
    return camadas[n].filter(x => !PEQUENAS.has(x.ws.at(-1).w)).map(x => ({
        txt: x.ws.map(p => p.w).join(' '), ini: x.ws[0].w, fim: x.ws.at(-1).w,
        nota: M.notaLinha(T, M.linha(x.ws)), fluencia: M.notaFluencia(x.ws), natural: x.lp / x.ws.length }));
}
function variar(lista, { som = false, piso = 60, lim = 30 } = {}) {              // no more than a few with the same start / end
    const v = x => x.natural + (som ? x.nota / 15 : 0), ini = {}, fim = {}, out = [];
    for (const x of lista.filter(x => x.nota >= piso).sort((a, b) => v(b) - v(a))) {
        if ((fim[x.fim] || 0) >= (som ? 2 : 3) || (ini[x.ini] || 0) >= (som ? 3 : 4)) continue;
        fim[x.fim] = (fim[x.fim] || 0) + 1; ini[x.ini] = (ini[x.ini] || 0) + 1;
        if (out.push(x) >= lim) break;
    }
    return out;
}
return { gerar, variar, PALAVRAS };
}

if (typeof module !== 'undefined' && module.exports) {
const fs = require('fs'), path = require('path');
const M = require('./motor.js');
const conta = new Map(), pares = new Map();
for (const l of fs.readFileSync(path.join(M.DADOS, 'unigrams.txt'), 'utf8').split('\n')) { const [w, n] = l.split('\t'); conta.set(w, +n); }
for (const l of fs.readFileSync(path.join(M.DADOS, 'bigrams.txt'), 'utf8').split('\n')) {
    const [k, n] = l.split('\t'); if (!n) continue;
    const [a, b] = k.toLowerCase().split(' ');
    if (!pares.has(a)) pares.set(a, new Map());
    pares.get(a).set(b, (pares.get(a).get(b) || 0) + +n);
}
const F = criarFrases(M, conta, pares), { gerar, variar } = F;
module.exports = Object.assign(F, { conta, pares });
if (require.main === module) {
    const a = process.argv.slice(2), som = a.includes('--som'), folga = a.includes('--folga'), leve = a.includes('--leve');
    for (const q of a.filter(x => !x.startsWith('--'))) {
        const T = M.alvo(q), fl = M.notaFluencia(M.frase(q));
        console.log(`\n## ${q}  ${T.s.map(x => x.s ? M.mostrar(x.v).toUpperCase() : M.mostrar(x.v)).join(' ')}  fluency ${fl}`);
        console.log(variar(gerar(q, { folga }).filter(x => !leve || x.fluencia >= fl), { som, piso: folga ? 45 : 60 }).map(x => `${x.txt} ${x.nota}/${x.fluencia}`).join(' | ') || '—');
    }
}
} else raiz.criarFrases = criarFrases;
})(typeof self !== 'undefined' ? self : this);

/**
 * en/motor.js — EXPERIMENT: the English "ear" (2026-12-29 → 2027-01-01).
 *
 * Reads English by pronunciation (CMUdict), never by spelling, and scores how
 * close two words or two lines sound, 0–100. The weights were set by hand from
 * the user's ratings (avaliacoes.tsv) — see README.md for the rule behind each.
 * Dual-mode: in Node, require() gives the engine ready (needs en/dados/: python3 en/preparar.py);
 * in the browser, self.criarMotor(BASE, PhoneticEngine, simEsq) — see worker.js.
 *
 * Every sound is ONE character. Diphthongs and affricates use capitals / c:
 *   A=aʊ  I=aɪ  E=eɪ  O=oʊ  Y=ɔɪ  c=tʃ  J=dʒ
 */
'use strict';
(function (raiz) {
function criarMotor(BASE, PE, simEsq) {

/* ── sounds ───────────────────────────────────────────────── */
const V = { AA:'ɑ', AE:'æ', AH:'ʌ', AO:'ɔ', AW:'A', AY:'I', EH:'ɛ', ER:'ɝ', EY:'E', IH:'ɪ', IY:'i', OW:'O', OY:'Y', UH:'ʊ', UW:'u' };
const C = { B:'b', CH:'c', D:'d', DH:'ð', F:'f', G:'g', HH:'h', JH:'J', K:'k', L:'l', M:'m', N:'n', NG:'ŋ', P:'p', R:'ɹ',
            S:'s', SH:'ʃ', T:'t', TH:'θ', V:'v', W:'w', Y:'j', Z:'z', ZH:'ʒ' };
const LEGENDA = { A:'aʊ', I:'aɪ', E:'eɪ', O:'oʊ', Y:'ɔɪ', c:'ch', J:'dʒ' };
const mostrar = s => [...s].map(x => LEGENDA[x] || x).join('·');

// Mouth position [height, backness] (+ where a diphthong ends). A first guess, never rated by ear:
// used by the vowel skeleton and to accept a weak vowel in place of another.
const POS = { i:[0,0], 'ɪ':[.2,.2], 'ɛ':[.6,.2], 'æ':[.85,.25], 'ɑ':[1,.9], 'ɔ':[.7,1], 'ʊ':[.2,.8], u:[0,.95], 'ʌ':[.65,.6],
              'ə':[.5,.5], 'ɝ':[.45,.5], I:[.95,.5,.15,.2], A:[.95,.5,.2,.8], E:[.35,.1,.1,.1], O:[.4,.95,.2,.85], Y:[.7,1,.15,.2] };
const ehVogal = c => c in POS;
function custoVogal(a, b) {
    if (a === b) return 0;
    const p = POS[a], q = POS[b], d = (x, y, z, w) => Math.hypot(x - z, y - w);
    return Math.min(1, 1.1 * (.6 * d(p[0], p[1], q[0], q[1]) + .4 * d(p[2] ?? p[0], p[3] ?? p[1], q[2] ?? q[0], q[3] ?? q[1]))
        + ((p.length > 2) !== (q.length > 2) ? .15 : 0) + ((a === 'ɝ') !== (b === 'ɝ') ? .25 : 0));
}
const IPA2 = { c: 'tʃ', J: 'dʒ' };
function custoConsoante(a, b) {
    if (a === b) return 0;
    const r = PE.phoneticDistance(IPA2[a] || a, IPA2[b] || b);
    return r.error ? 1 : Math.min(1, 2.2 * r.cost);
}

/* ── words ────────────────────────────────────────────────── */
// Small words lose their stress inside a line (and usually their vowel).
const FRACAS = { a:'AH0', an:'AH0 N', and:'AH0 N D', of:'AH0 V', the:'DH AH0', can:'K AH0 N', to:'T AH0', at:'AH0 T', as:'AH0 Z',
    or:'ER0', for:'F ER0', it:'IH0 T', is:'IH0 Z', in:'IH0 N', "it's":'IH0 T S', if:'IH0 F', but:'B AH0 T', my:'M AY0', me:'M IY0',
    you:'Y UW0', he:'HH IY0', she:'SH IY0', we:'W IY0', i:'AY0', on:'AA0 N', by:'B AY0', with:'W IH0 DH', so:'S OW0', your:'Y ER0',
    "they're":'DH EH0 R', be:'B IY0', no:'N OW0', do:'D UW0', are:'ER0', was:'W AH0 Z', that:'DH AE0 T', just:'JH AH0 S T',
    this:'DH IH0 S', could:'K UH0 D', our:'AW0 R', "i'll":'AY0 L', "we'll":'W IY0 L', "you'll":'Y UW0 L', been:'B IH0 N',
    "i've":'AY0 V', from:'F R AH0 M', his:'HH IH0 Z', her:'HH ER0', have:'HH AE0 V', when:'W EH0 N' };
// Only for lines typed in; never suggested. "goodbye" drops its secondary stress.
const EXTRAS = { "we'll":FRACAS["we'll"], "you'll":FRACAS["you'll"], will:'W AH0 L', them:'DH AH0 M', "won't":'W OW1 N T', goodbye:'G UH0 D B AY1' };

const esq = (s, g) => ({ s, g, gs: g.reduce((a, b) => a + b, 0) });
const ler = pr => pr.split(' ').map(x => {
    const [, k, n] = x.match(/^([A-Z]+)(\d?)$/);
    const c = n !== '' ? V[k] : C[k];
    return { c: n === '0' && c === 'ʌ' ? 'ə' : c, st: n === '' ? -1 : +n };      // st: -1 consonant, 0 weak, 1 main, 2 secondary
});
const esqueletos = f => {
    const cons = f.filter(x => x.st < 0), vog = f.filter(x => x.st >= 0);
    return { C: esq(cons.map(x => x.c).join(''), cons.map(() => .6)),
             V: esq(vog.map(x => x.c).join(''), vog.map(x => x.c === 'ə' ? .4 : .6)) };
};
function perfil(w, pr, mais = {}) {
    const f = ler(pr), t = f.findIndex(x => x.st === 1);
    return { w, f, t, fraca: t < 0, nSil: f.filter(x => x.st >= 0).length, ...esqueletos(f), ...mais };
}
const dicionario = [], porPalavra = new Map(), pronuncias = new Map();
for (const [w, ps, rank, pos, sentidos] of BASE) {
    pronuncias.set(w, ps);
    const p = perfil(w, Object.hasOwn(FRACAS, w) ? FRACAS[w] : ps[0], { rank, pos, sentidos });
    if (!p.nSil) continue;
    dicionario.push(p); porPalavra.set(w, p);
}
for (const [w, pr] of Object.entries(EXTRAS)) porPalavra.set(w, perfil(w, pr, { rank: 500, pos: '', sentidos: [] }));

function frase(texto) {
    return texto.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).map(w => {
        const p = porPalavra.get(w);
        if (!p) throw new Error(`"${w}" is not in the word list`);
        return p;
    });
}

/* ── rhyme score: 100 minus penalties, from the stressed vowel on ── */
const PAR = {};
for (const [k, n] of Object.entries({ 'æɛ':18, 'ɪɛ':25, 'ɑʌ':32, 'ɑɔ':14, 'ɪi':30, 'ʊu':30, IY:38, 'ʌɔ':35, 'ʌʊ':30, 'Eɛ':38, 'Oɔ':35,
    AO:50, 'ʌɛ':45, 'æɑ':45, 'ʌæ':45, 'ɝʌ':45, OY:50 })) { PAR[k] = n; PAR[[...k].reverse().join('')] = n; }
const penaVogal = (a, b) => a === b ? 0 : PAR[a + b] ?? 80;                      // 80 = not a rhyme at all

const NASAIS = 'mnŋ', OCLUSIVAS = 'pbtdkg', FRICATIVAS = 'fvθðszʃʒh', AFRICADAS = 'cJ';
const VOZ = { p:'b', t:'d', k:'g', f:'v', 'θ':'ð', s:'z', 'ʃ':'ʒ', c:'J' };
const classe = c => NASAIS.includes(c) ? 'n' : OCLUSIVAS.includes(c) ? 's' : FRICATIVAS.includes(c) ? 'f' : AFRICADAS.includes(c) ? 'a' : 'l';
function penaConsoante(a, b) {
    if (a === b) return 0;
    if (VOZ[a] === b || VOZ[b] === a) return 8;
    const x = classe(a), y = classe(b);
    if (x === y) return x === 'n' ? 12 : x === 's' ? 14 : 18;
    return { af:18, as:20, fs:26, ns:34, fn:36 }[[x, y].sort().join('')] ?? 36;
}
// r and nasals dye the vowel before them: sharp ≠ tom, unravel ≠ companion.
function cor(f, i) {
    const n = f[i + 1]?.c;
    if (n === 'ɹ') return f[i + 2] && ehVogal(f[i + 2].c) ? '' : 'r';            // bar·rel: the r opens the next syllable
    return n && NASAIS.includes(n) ? 'n' : '';
}
const penaCor = (a, b) => a === b ? 0 : a === 'r' || b === 'r' ? 35 : 18;

function notaRima(a, b) {                                                        // a, b: sounds from the stressed vowel on
    const v = penaVogal(a[0].c, b[0].c);
    if (v >= 80) return 0;
    let pena = v + penaCor(cor(a, 0), cor(b, 0)) * ('AIEOY'.includes(a[0].c) ? .4 : 1);
    const A = a.slice(1).map(x => x.c), B = b.slice(1).map(x => x.c);
    const fa = A.findLastIndex(ehVogal), fb = B.findLastIndex(ehVogal);          // before the last vowel = "middle", counts less
    const falta = (X, i, fim) => {
        const c = X[i], ultimo = i === X.length - 1;
        if (ehVogal(c)) return 28;                                               // extra syllable: twine / tiny
        if (i < fim) return 8;
        if ('td'.includes(c) && ultimo && 'nl'.includes(X[i - 1])) return 2;     // crowned / down
        if ('sz'.includes(c) && ultimo && i > 0) return 15;
        return c === 'ɹ' ? 2 : 32;                                               // (r already charged by the colour)
    };
    const troca = (i, j) => {
        const x = A[i], y = B[j];
        if (ehVogal(x) !== ehVogal(y)) return 99;
        if (ehVogal(x)) return x === y ? 0 : 10;
        return penaConsoante(x, y) * (i < fa && j < fb ? .5 : 1);                // unravel / apple
    };
    const d = [[0]];
    for (let j = 1; j <= B.length; j++) d[0][j] = d[0][j - 1] + falta(B, j - 1, fb);
    for (let i = 1; i <= A.length; i++) {
        d[i] = [d[i - 1][0] + falta(A, i - 1, fa)];
        for (let j = 1; j <= B.length; j++)
            d[i][j] = Math.min(d[i - 1][j] + falta(A, i - 1, fa), d[i][j - 1] + falta(B, j - 1, fb), d[i - 1][j - 1] + troca(i - 1, j - 1));
    }
    pena += d[A.length][B.length];
    // dark ending (travel, apple) × bright one (channel)
    const sA = A.join(''), sB = B.join(''), clara = /nəl/, escura = /[pbvfmkg]əl/;
    if (clara.test(sA) && escura.test(sB) || clara.test(sB) && escura.test(sA)) pena += 12;
    return Math.max(0, Math.round(100 - pena));
}
const memoRimas = new Map();
function rimasDe(w) {
    let r = memoRimas.get(w);
    if (!r) memoRimas.set(w, r = (pronuncias.get(w) || []).slice(0, 3).map(pr => {
        const p = perfil(w, pr); return p.fraca ? null : p.f.slice(p.t);
    }).filter(Boolean));
    return r;
}
// Best pair among the listed pronunciations; a non-first one costs 10 (want / haunt).
function notaPalavra(a, b) {
    let m = 0;
    rimasDe(a).forEach((x, i) => rimasDe(b).forEach((y, j) => { m = Math.max(m, notaRima(x, y) - (i ? 10 : 0) - (j ? 10 : 0)); }));
    return m;
}

/* ── line score (tops out at 78) ──────────────────────────── */
// Secondary stress counts as a beat (under·GROUND).
function linha(ps) {
    const f = ps.flatMap(p => p.f.map(x => ({ ...x, st: x.st === 2 ? 1 : x.st })));
    const s = []; f.forEach((x, i) => { if (x.st >= 0) s.push({ v: x.c, s: x.st === 1, cor: cor(f, i) }); });
    return { s, cons: f.filter(x => x.st < 0).map(x => x.c), rima: f.slice(f.findLastIndex(x => x.st === 1)) };
}
function alvo(texto) {
    const ps = frase(texto), T = linha(ps);
    if (ps.at(-1).w === 'me' && ps.length > 1) {                                 // "sense to me" ends strong
        const f = ps.flatMap(p => p.f.map(x => ({ ...x }))); f.filter(x => x.st >= 0).at(-1).st = 1;
        return linha([{ f }]);
    }
    return T;
}
const ritmo = L => L.s.map(x => x.s ? 'S' : 'w').join('');
function notaLinha(a, b) {
    if (ritmo(a) !== ritmo(b)) return 0;
    const sobra = [...b.cons]; let n = 0;
    for (const c of a.cons) { const i = sobra.indexOf(c); if (i >= 0) { sobra.splice(i, 1); n++; } }
    let nota = [22, 40, 70][Math.min(2, n)];                                     // shared consonants: 0, 1, 2+ (more adds nothing)
    const ult = a.s.findLastIndex(x => x.s);
    a.s.forEach((x, i) => {
        const y = b.s[i];
        if (!x.s) { if (x.v !== y.v) nota -= 1.5; return; }                      // weak vowels barely count
        nota -= penaVogal(x.v, y.v) * .6;
        if (x.cor !== y.cor) nota -= x.cor === 'r' || y.cor === 'r' ? (i === ult ? 15 : 5) : (i === ult ? 5 : 1);
    });
    if (notaRima(a.rima, b.rima) >= 80) nota += 8;
    return Math.max(0, Math.round(nota));
}

/* ── fluency: a score apart from sound (the user's idea, 2027-01-01; not calibrated yet) ── */
// From one vowel to the next there is a passage. It slides if a single consonant (or a cluster that can open
// a syllable: dr, fl, st) links them: o-pe-ni-tup. It brakes if two vowels meet (po|em) or consonants pile up (z|fl).
const ABRE = new Set('pl pɹ bl bɹ tɹ dɹ kl kɹ gl gɹ fl fɹ θɹ ʃɹ sp st sk sl sm sn sw tw kw'.split(' '));
function freios(ps) {
    const f = ps.flatMap(p => p.f).map(x => x.c), v = f.flatMap((c, i) => ehVogal(c) ? [i] : []), onde = [];
    let n = 0;
    for (let k = 1; k < v.length; k++) {
        const r = f.slice(v[k - 1] + 1, v[k]);
        if (!r.length) { n++; onde.push(mostrar(f[v[k - 1]]) + '|' + mostrar(f[v[k]])); continue; }
        const o = ABRE.has(r.slice(-2).join('')) ? 2 : 1, sobra = r.length - o;
        if (sobra > 0) { n += sobra; onde.push(mostrar(r.slice(0, sobra).join('')) + '|' + mostrar(r.slice(-o).join(''))); }
    }
    return { n, passagens: v.length - 1, onde };
}
function notaFluencia(ps) {                                                      // 100 = every passage slides
    const { n, passagens } = freios(ps);
    return passagens < 1 ? 100 : Math.max(0, Math.round(100 * (1 - n / passagens)));
}

return { freios, notaFluencia, FRACAS, dicionario, porPalavra, frase, perfil, esqueletos, mostrar, ehVogal, custoVogal, custoConsoante, simEsq,
                   notaRima, notaPalavra, linha, alvo, ritmo, notaLinha };
}

if (typeof module !== 'undefined' && module.exports) {
    const fs = require('fs'), path = require('path'), DADOS = path.join(__dirname, 'dados');
    if (!fs.existsSync(path.join(DADOS, 'base.json'))) {
        console.error('en/dados/ is missing. Run: pip install msgpack && python3 en/preparar.py');
        process.exit(1);
    }
    const BASE = JSON.parse(fs.readFileSync(path.join(DADOS, 'base.json'), 'utf8'));
    module.exports = Object.assign(criarMotor(BASE, require('../phonetic-engine.js'), require('../vogais.js').simEsq), { DADOS, BASE });
} else raiz.criarMotor = criarMotor;
})(typeof self !== 'undefined' ? self : this);

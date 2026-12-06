/**
 * vogais.js — esqueleto vocálico e distância entre esqueletos, compartilhados.
 *
 * Saiu de exp/index.html (modo VOG) em 2026-12-06 para ser usado também por
 * frase/. Uma cópia só: exp/ e frase/ carregam este arquivo. Não copie de volta.
 *
 *   calcEsqVogal(silabas) → { s, l, g, gs, leg }   um símbolo por som vocálico
 *   vogSub(a, b)          → 0…1                    custo de trocar uma vogal por outra
 *   distEsq(A, B, sub)    → distância de edição ponderada (sub = função de custo)
 *   simEsq(A, B, sub)     → 0…1
 *
 * Funciona no navegador (window.Vogais) e no Node (module.exports).
 */
(function () {
'use strict';
const ESQ_VOG   = /[aeiouáàâãéêíóôõúüy]/;
const ESQ_BORDA = 0.6;   // lacuna no início/fim custa 60% (adoto ⊂ metade)
const VOG_NASAL = { a:'ã', e:'ẽ', i:'ĩ', o:'õ', u:'ũ' };
const VOG_BASE  = { á:'a', à:'a', â:'a', ã:'a', é:'e', ê:'e', í:'i', ó:'o', ô:'o', õ:'o', ú:'u', ü:'u', y:'i' };
const VOG_SUP   = { 'ɪ':'ⁱ', 'ʊ':'ᵘ' };
function calcEsqVogal(silabas) {
    let s = '', g = [], leg = [];
    for (const bruto of silabas) {
        const w = bruto.toLowerCase(), vs = [];
        for (let i = 0; i < w.length; i++) {
            if (!ESQ_VOG.test(w[i])) continue;
            // u mudo: que, qui, gue, gui
            if (w[i] === 'u' && /[qg]/.test(w[i-1] || '') && /[eiéêí]/.test(w[i+1] || '')) continue;
            vs.push(i);
        }
        if (!vs.length) continue;
        // u/ü pronunciado depois de q/g (qua, guo, güe) é semivogal antes do núcleo
        const pre = vs.length > 1 && /[uü]/.test(w[vs[0]]) && /[qg]/.test(w[vs[0]-1] || '');
        const k = pre ? 1 : 0;
        const cn = w[vs[k]], base = VOG_BASE[cn] || cn;
        const nasal = cn === 'ã' || cn === 'õ' || /^[mn]/.test(w.slice(vs[vs.length-1] + 1));
        const nuc = nasal ? VOG_NASAL[base] : base;
        let lg = '';
        if (pre) { s += 'ʊ'; g.push(0.25); lg += 'ᵘ'; }
        s += nuc; g.push(0.6); lg += nuc;
        for (let j = k + 1; j < vs.length; j++) {
            const b = VOG_BASE[w[vs[j]]] || w[vs[j]];
            const gl = (b === 'i' || b === 'e') ? 'ɪ' : (b === 'u' || b === 'o') ? 'ʊ' : null;
            if (gl) { s += gl; g.push(0.25); lg += VOG_SUP[gl]; }
            else    { s += b;  g.push(0.6);  lg += b; }
        }
        leg.push(lg);
    }
    let gs = 0; for (const x of g) gs += x;
    return { s, l: s, g, gs, leg: leg.join('·') };
}
// Custo de trocar um som vocálico por outro: vizinhas de altura custam
// pouco (e~i, o~u), opostas custam muito (e~u, i~o); nasalidade soma 0,15.
const _VOG_CUSTO = { ae:0.5, ao:0.5, ai:0.8, au:0.8, ei:0.3, eo:0.6, eu:0.85, io:0.85, iu:0.6, ou:0.3 };
const _VOG_ORAL = { 'ã':'a', 'ẽ':'e', 'ĩ':'i', 'õ':'o', 'ũ':'u' };
const _vogCache = new Map();
function _vogSub(a, b) {
    if (a === b) return 0;
    const key = a + b;
    let v = _vogCache.get(key);
    if (v !== undefined) return v;
    const ga = a === 'ɪ' || a === 'ʊ', gb = b === 'ɪ' || b === 'ʊ';
    if (ga && gb) v = 0.4;
    else if (ga || gb) {
        const gl = ga ? a : b, o = ga ? b : a, ob = _VOG_ORAL[o] || o;
        const perto = gl === 'ɪ' ? 'i' : 'u', meio = gl === 'ɪ' ? 'e' : 'o';
        v = ob === perto ? 0.3 : ob === meio ? 0.45 : 0.8;
    } else {
        const oa = _VOG_ORAL[a] || a, ob = _VOG_ORAL[b] || b;
        const base = oa === ob ? 0 : _VOG_CUSTO[oa < ob ? oa + ob : ob + oa];
        v = base === undefined ? 1 : Math.min(1, base + ((oa !== a) !== (ob !== b) ? 0.15 : 0));
    }
    _vogCache.set(key, v);
    return v;
}
let _esqPrev = new Float64Array(32), _esqCur = new Float64Array(32);
function distEsq(A, B, sub) {
    const la = A.s.length, lb = B.s.length;
    if (_esqPrev.length <= lb) { _esqPrev = new Float64Array(lb + 1); _esqCur = new Float64Array(lb + 1); }
    let prev = _esqPrev, cur = _esqCur;
    prev[0] = 0;
    for (let j = 1; j <= lb; j++) prev[j] = prev[j-1] + B.g[j-1] * ESQ_BORDA;
    for (let i = 1; i <= la; i++) {
        const ga = A.g[i-1], a = A.s[i-1], fimA = i === la;
        cur[0] = prev[0] + ga * ESQ_BORDA;
        for (let j = 1; j <= lb; j++) {
            const sb = prev[j-1] + sub(a, B.s[j-1]);
            const dl = prev[j]   + ga * (j === lb ? ESQ_BORDA : 1);
            const in_ = cur[j-1] + B.g[j-1] * (fimA ? ESQ_BORDA : 1);
            cur[j] = sb < dl ? (sb < in_ ? sb : in_) : (dl < in_ ? dl : in_);
        }
        const t = prev; prev = cur; cur = t;
    }
    return prev[lb];
}
// 0…1: 1 = mesmo esqueleto; ~0.55 é a mediana do dicionário
function simEsq(A, B, sub) {
    const m = Math.max(A.gs, B.gs);
    return m ? Math.max(0, 1 - distEsq(A, B, sub) / m) : 1;
}

const Vogais = { calcEsqVogal, vogSub: _vogSub, distEsq, simEsq, VOG_SUP, ESQ_BORDA };
if (typeof module !== 'undefined' && module.exports) module.exports = Vogais;
if (typeof self !== 'undefined') self.Vogais = Vogais;
})();

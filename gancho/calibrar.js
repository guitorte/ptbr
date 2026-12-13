#!/usr/bin/env node
/**
 * Calibração do gancho/ contra as 478 letras de upload/letras_final.json.
 *
 *   node gancho/calibrar.js
 *
 * 1. Frequência de cada som nas letras → a tabela FREQ de motor.js.
 * 2. Versos reais × versos FALSOS (cada linha trocada por uma linha sorteada de
 *    qualquer música, com o mesmo número de palavras). Uma medida que não
 *    separa os dois está medindo acaso, não flow.
 * 3. Limiar do eco: o p95 dos falsos (só 5% das linhas sorteadas passam).
 *
 * Resultados de 2026-12-12 (estão em gancho/README.md):
 *   ganchos pegos (tipo de som, memória 4): o real vence o falso em 58% dos blocos
 *   ganchos fortes pegos: real 32% × falso 23%
 *   eco ≥ 26 (bônus de sílaba 0,5; p95 dos falsos = 26,6): 21% das linhas reais × 6% das falsas
 */
const path = require('path');
const G = require('./motor.js');
const letras = require(path.join(__dirname, '..', 'upload', 'letras_final.json'));

let semente = 5;
const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const blocosDe = l => String(l || '').replace(/\r/g, '').split(/\n\s*\n/)
    .map(b => b.split('\n').map(s => s.trim()).filter(s => /[a-zà-ú]/i.test(s))).filter(b => b.length >= 4);

// 1. frequências
const f = { c: {}, v: {} }, t = { c: 0, v: 0 };
const todas = [];
for (const s of letras) for (const b of blocosDe(s.letra)) for (const ln of b) {
    todas.push(ln);
    for (const p of G.lerLinha(ln).palavras) for (const sy of p.sil) for (const pt of sy.partes)
        for (const x of pt.sons) if (x.peso) { f[x.tipo][x.k] = (f[x.tipo][x.k] || 0) + 1; t[x.tipo]++; }
}
const tabela = {};
for (const tp of ['c', 'v']) tabela[tp] = Object.fromEntries(Object.entries(f[tp]).sort((a, b) => b[1] - a[1])
    .map(([k, v]) => [k, +(100 * v / t[tp]).toFixed(2)]));
console.log('FREQ (% do tipo) — compare com motor.js:\n', JSON.stringify(tabela));

// 2 e 3. real × falso
const porTam = {};
for (const ln of todas) { const n = ln.split(/\s+/).length; (porTam[n] = porTam[n] || []).push(ln); }
const parecida = ln => { const l = porTam[ln.split(/\s+/).length]; return l[Math.floor(rnd() * l.length)]; };

const limiarAtual = G.ECO_BITS;
G._calibrar({ bits: 0 });                    // mede todos os ecos, sem corte
const st = { real: { fp: 0, ft: 0, ecos: [] }, falso: { fp: 0, ft: 0, ecos: [] } };
let vence = 0, nb = 0;
for (const s of letras) for (const b0 of blocosDe(s.letra)) {
    const b = b0.slice(0, 8), taxa = {};
    for (const [nome, ls] of [['real', b], ['falso', b.map(parecida)]]) {
        const r = G.analisar(ls.join('\n')), x = st[nome], bl = r.blocos[0];
        taxa[nome] = bl.abertos ? bl.pegos / bl.abertos : 0;
        for (const e of r.eventos) if (G.forca(e.tipo, e.k) === 'forte') { x.ft++; if (e.pego) x.fp++; }
        for (const L of r.linhas) if (!L.vazia && L.n > 0) x.ecos.push(L.eco ? L.eco.bits : 0);
    }
    nb++; vence += taxa.real > taxa.falso ? 1 : taxa.real === taxa.falso ? 0.5 : 0;
}
G._calibrar({ bits: limiarAtual });
const pc = (a, b) => (100 * a / b).toFixed(0) + '%';
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const acima = (a, lim) => pc(a.filter(x => x >= lim).length, a.length);
console.log(`\n${nb} blocos de 4+ linhas`);
console.log(`ganchos pegos: o real vence o falso em ${pc(vence, nb)} dos blocos (50% = acaso)`);
console.log(`ganchos fortes pegos: real ${pc(st.real.fp, st.real.ft)} × falso ${pc(st.falso.fp, st.falso.ft)}`);
const p95 = q(st.falso.ecos, 0.95);
console.log(`eco: p95 dos falsos = ${p95.toFixed(1)} (limiar atual em motor.js: ${limiarAtual})`);
console.log(`   ≥ ${limiarAtual}: real ${acima(st.real.ecos, limiarAtual)} × falso ${acima(st.falso.ecos, limiarAtual)} das linhas`);

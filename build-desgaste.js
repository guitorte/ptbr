#!/usr/bin/env node
/*
 * build-desgaste.js — gera dic/desgaste.txt a partir de upload/letras_final.json
 *
 *   node build-desgaste.js            grava o arquivo
 *   node build-desgaste.js --resumo   só mostra os pares mais comuns
 *
 * "Desgaste": em quantas MÚSICAS do acervo duas palavras já rimaram no fim de verso
 * (mesma estrofe, até 3 versos de distância), quantas terminam verso com a palavra e
 * quantas com a terminação. Só contagens: nenhum trecho de letra vai para o arquivo.
 *
 * O que conta como uma música:
 *   · letras repetidas (o acervo tem ~80) e regravações viram uma só: metade ou mais
 *     dos versos em comum;
 *   · ficam de fora fragmentos (menos de 4 versos diferentes) e páginas com um monte
 *     de letras juntas (mais de 300 linhas).
 *
 * A rima é pelo som (som/engine.js): aqui/aí, bem/também e azul/sul contam. Onde a
 * escrita não diz se o e/o tônico é aberto ou fechado (amor/melhor), os dois valem.
 *
 * Saída, separada por tabulação:
 *   @  <nº de músicas>
 *   -<terminação>  <músicas>
 *   <palavra>  <músicas>  <par>:<músicas> <par>:<músicas> …
 */
'use strict';
const fs = require('fs'), path = require('path');
const Som = require('./som/engine.js');
const DIST = 3, MIN_VERSOS = 4, MAX_LINHAS = 300;

const letras = JSON.parse(fs.readFileSync(path.join(__dirname, 'upload/letras_final.json'), 'utf8'));

/* ── uma entrada por música ───────────────────────────────── */
const versosDe = t => new Set(t.toLowerCase().split('\n').map(l => l.replace(/[^a-zà-öø-ÿ]/g, '')).filter(l => l.length > 3));
const candidatas = letras.map(m => ({ letra: m.letra, v: versosDe(m.letra) }))
    .filter(m => m.v.size >= MIN_VERSOS && m.letra.split('\n').length <= MAX_LINHAS);
const musicas = [];   // cada uma é um grupo de versões da mesma letra
for (const m of candidatas) {
    const g = musicas.find(g => g.some(o => {
        let n = 0; for (const x of m.v) if (o.v.has(x)) n++;
        return n / (m.v.size + o.v.size - n) >= .5;
    }));
    if (g) g.push(m); else musicas.push([m]);
}

/* ── som da rima ──────────────────────────────────────────── */
const memo = new Map();
function rima(w) {
    if (memo.has(w)) return memo.get(w);
    const T = Som.transcrever(w);
    let r = null;
    if (T) {
        const t = T.sil[T.ti], ultima = T.ti === T.sil.length - 1;
        const resto = t.gl + t.co.join('') + T.sil.slice(T.ti + 1).map(Som.ipaSil).join('.');
        // é/ê e ó/ô sem acento: só são incertos onde a ortografia não decide
        const incerta = /^[eo]$/.test(t.nu) && !/[éêóô]/.test(t.g)
            && !(t.gl && !/l$/.test(t.g)) && !(ultima && /[eo]s?$/.test(t.g));
        r = { nu: t.nu, resto, incerta };
    }
    memo.set(w, r);
    return r;
}
const ABERTA = { 'ɛ': 'e', 'ɔ': 'o' }, fechar = v => ABERTA[v] || v;
function rimam(a, b) {
    const x = rima(a), y = rima(b);
    if (!x || !y || x.resto !== y.resto) return false;
    return x.nu === y.nu || ((x.incerta || y.incerta) && fechar(x.nu) === fechar(y.nu));
}
// Terminação como o app a mostra na carta (-ão), pela escrita: igual a extrairRima do exp/
function terminacao(w) {
    const s = Som.silabificar(w), pf = s.slice(Som.identificarTonica(s, w)).join('');
    const k = pf.replace(/([qg])[uü](?=[aeiouáâãéêíóôõ])/g, '$1_').search(/[aeiouáàâãéêíóôõúü]/);
    return k < 0 ? pf : pf.slice(k);
}

/* ── contagem ─────────────────────────────────────────────── */
function ultimaPalavra(verso) {
    const limpo = verso.toLowerCase().normalize('NFC').replace(/[(\[]?\s*(?:\b\d+\s*x\b|\bx\s*\d+\b|\bbis\b)\s*[)\]]?/g, ' ');
    return (limpo.match(/[a-zà-öø-ÿ]+(?:['-][a-zà-öø-ÿ]+)*/g) || []).pop();
}
const fim = new Map(), term = new Map(), pares = new Map();
const soma = (mapa, chave, id) => { if (!mapa.has(chave)) mapa.set(chave, new Set()); mapa.get(chave).add(id); };
musicas.forEach((versoes, id) => {
    for (const { letra } of versoes) for (const estrofe of letra.split(/\n\s*\n/)) {
        const f = estrofe.split('\n').map(ultimaPalavra).filter(Boolean);
        f.forEach((w, i) => {
            soma(fim, w, id); soma(term, terminacao(w), id);
            for (let j = i + 1; j <= i + DIST && j < f.length; j++)
                if (w !== f[j] && rimam(w, f[j])) { soma(pares, w + '\t' + f[j], id); soma(pares, f[j] + '\t' + w, id); }
        });
    }
});

const ordem = (a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0], 'pt-BR');
if (process.argv.includes('--resumo')) {
    const un = [...pares].filter(([k]) => { const [a, b] = k.split('\t'); return a < b; }).sort(ordem);
    const ver = (l, n) => l.slice(0, n).map(([k, s]) => `${k.replace('\t', '/')} ${s.size}`).join(', ');
    console.log(`${letras.length} letras no arquivo → ${musicas.length} músicas; ${un.length} pares, ${un.filter(x => x[1].size === 1).length} em uma música só`);
    console.log('pares:', ver(un, 40));
    console.log('palavras:', ver([...fim].sort(ordem), 25));
    console.log('terminações:', ver([...term].sort(ordem), 15));
    process.exit(0);
}
const dePalavra = new Map();
for (const [k, s] of [...pares].sort(ordem)) {
    const [a, b] = k.split('\t');
    if (!dePalavra.has(a)) dePalavra.set(a, []);
    dePalavra.get(a).push(`${b}:${s.size}`);
}
const porNome = (a, b) => a[0].localeCompare(b[0], 'pt-BR');
const linhas = [`@\t${musicas.length}`,
    ...[...term].sort(porNome).map(([t, s]) => `-${t}\t${s.size}`),
    ...[...fim].sort(porNome).map(([w, s]) => `${w}\t${s.size}\t${(dePalavra.get(w) || []).join(' ')}`.trimEnd())];
fs.writeFileSync(path.join(__dirname, 'dic/desgaste.txt'), linhas.join('\n') + '\n');
console.log(`dic/desgaste.txt: ${musicas.length} músicas, ${fim.size} palavras, ${pares.size / 2} pares`);

#!/usr/bin/env node
/*
 * pescar/build.js — monta pescar/index.html a partir de pescar/modelo.html + as listas.
 *
 *   node pescar/build.js
 *
 * Rodar na raiz do repositório, depois de mudar qualquer lista de origem:
 *   Verbos no infinitivo      dic/triagem/filtro-verbal/verbos-infinitivo.txt
 *   Substantivos com sentido  dic/sentidos.txt ∩ base padrão (k-palavras.txt limpo + acrescimos.txt)
 * Para acrescentar uma lista: um item a mais em LISTAS (id, nome, curto, palavras).
 */
const fs = require('fs');

const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ordem = (a, b) => {
    const fa = semAcento(a).toLowerCase(), fb = semAcento(b).toLowerCase();
    return fa < fb ? -1 : fa > fb ? 1 : (a < b ? -1 : a > b ? 1 : 0);
};

// Base padrão: mesma limpeza de _listaBaseComum (exp/index.html) e build-classes.js
const ENTRADA_OK = /^[a-zà-öø-ÿ'\-]+$/;
const LIXO_BASE = /^['-]|['-]$|--|^[a-zà-öø-ÿ]-(?:[oa]s?|l[oa]s?|n[oa]s?|vos|me|te|se|lhes?)$/;
function baseComum() {
    const vistas = new Set();
    const texto = fs.readFileSync('dic/k-palavras.txt', 'utf8') + '\n' + fs.readFileSync('dic/acrescimos.txt', 'utf8');
    for (const bruto of texto.split(/\r?\n/)) {
        const w = bruto.trim();
        if (w.length < 2 || w !== w.toLowerCase() || !ENTRADA_OK.test(w)
            || !/[a-zà-öø-ÿ]/.test(w) || LIXO_BASE.test(w)) continue;
        vistas.add(w);
    }
    return vistas;
}

// Listas no formato "letra / parágrafo de palavras separadas por vírgula"
function lerListaLetras(arq) {
    const blocos = fs.readFileSync(arq, 'utf8').split(/\n\n/);
    const out = [];
    for (let i = 1; i < blocos.length; i += 2) out.push(...blocos[i].trim().split(', ').filter(Boolean));
    return out;
}

function substantivosComSentido(base) {
    const s = new Set();
    for (const linha of fs.readFileSync('dic/sentidos.txt', 'utf8').split(/\r?\n/)) {
        if (!linha || linha[0] === '#' || !linha.includes('\t')) continue;
        for (const w of linha.split('\t')[1].split(' ')) if (w && base.has(w)) s.add(w);
    }
    return [...s];
}

const base = baseComum();
const LISTAS = [
    { id: 'verbos', nome: 'Verbos no infinitivo', curto: 'Verbos',
      palavras: lerListaLetras('dic/triagem/filtro-verbal/verbos-infinitivo.txt') },
    { id: 'subst', nome: 'Substantivos com sentido', curto: 'Substantivos',
      palavras: substantivosComSentido(base) },
];
for (const L of LISTAS) L.palavras = [...new Set(L.palavras)].sort(ordem);

const dados = JSON.stringify({ listas: LISTAS }).replace(/<\//g, '<\\/');
const modelo = fs.readFileSync('pescar/modelo.html', 'utf8');
if (!modelo.includes('__DADOS__')) throw new Error('pescar/modelo.html sem __DADOS__');
fs.writeFileSync('pescar/index.html', modelo.replace('__DADOS__', () => dados));
console.log(LISTAS.map(L => `${L.curto}: ${L.palavras.length}`).join(' · '),
    `→ pescar/index.html (${Math.round(fs.statSync('pescar/index.html').size / 1024)} KB)`);

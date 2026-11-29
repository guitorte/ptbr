#!/usr/bin/env node
/**
 * build-corpus.js
 *
 * Processes the lyrics master file → dic/corpus-schemes.json
 *
 * The lyrics live in the private repo guitorte/ptbr-letras (letras.jsonl, one
 * song per line: {id, artista, titulo, genero, url?, letra}); this file only
 * publishes their rhyme endings. A JSON array of songs works too.
 *
 * Each song is stored as { i, a, t, g, u?, s[] }: i = song id (the key of its
 * lyric in corpus-letras/), u = its page on the web when known, s = a
 * deduplicated list of stanzas, each stanza being an array of rimaPerfeita
 * strings (one per line, last word of each line). No lyric text.
 *
 * Run: node build-corpus.js [path]     (default ../ptbr-letras/letras.jsonl)
 */
'use strict';

const fs   = require('fs');
const path = require('path');

/* ═══════════════════════════════════════════════════════════════
   PHONETIC ENGINE (same as exp/index.html and rhyme-extract.js)
═══════════════════════════════════════════════════════════════ */

const vRegex = /[aeiouáàâãéêíóôõúü]/i;

function normV(s) {
    return s.toLowerCase()
        .replace(/[áàâ]/g,'a').replace(/[éê]/g,'e').replace(/í/g,'i')
        .replace(/[óô]/g,'o').replace(/[úü]/g,'u');
}

function tratarHiatosVogais(blocoVoc, pLower) {
    if (blocoVoc.length <= 1) return [blocoVoc];
    let resultado = [], atual = blocoVoc[0];
    for (let i = 1; i < blocoVoc.length; i++) {
        let char = blocoVoc[i], par = (atual.slice(-1) + char).toLowerCase();
        // ditongos com acento na 1ª vogal também ficam juntos: tro·FÉU, he·RÓI, ÁU·di·o
        // (com acento na 2ª, í/ú, segue hiato: sa·Ú·de, ba·Ú)
        let formamDitongo   = /^(ai|au|ei|eu|iu|oi|ou|ui|ão|õe|ãe|ái|áu|éi|éu|êi|êu|ói|ôi|óu|ôu)$/.test(par);
        let vogaisIdenticas = par[0] === par[1];
        let temHiatoAcent   = /[aeiouáéíóúâêôãõü][íú]/.test(par);
        let ehHiatoFinal    = (/^(ai|ui|au|oe)$/.test(par) &&
                              (pLower.endsWith(par+"r")||pLower.endsWith(par+"z")||pLower.endsWith(par+"l"))) ||
                              (par === "ui" && pLower.endsWith("uim"));   // ru·im (o plural ru·ins já saía certo)
        let seguidoDeNh     = pLower.includes(par+"nh");
        let pos = pLower.indexOf(par);
        let seguidoDeNasal  = pos >= 0 && pLower[pos+2] === 'n' && pos+3 < pLower.length && !vRegex.test(pLower[pos+3]);
        // hiato na fronteira de prefixo: pro-i-bir, co-i-bir, co-i-gual, co-ir-mão
        let mPref = par === "oi" ? pLower.match(/^(pro|co)i(b|gual|rm)/) : null;
        let ehHiatoPrefixo = !!mPref && pos === mPref[1].length - 1;
        let formaHiatoDit   = false;
        if (blocoVoc.length >= 3 && /^[aeo]$/.test(atual.slice(-1))) {
            let prox = blocoVoc[i+1] ? blocoVoc[i+1].toLowerCase() : "";
            if (/^(iu|ui)$/.test(char+prox)) formaHiatoDit = true;
        }
        if (formamDitongo && !temHiatoAcent && !vogaisIdenticas && !ehHiatoFinal && !seguidoDeNh && !seguidoDeNasal && !formaHiatoDit && !ehHiatoPrefixo)
            atual += char;
        else { resultado.push(atual); atual = char; }
    }
    resultado.push(atual);
    return resultado;
}

function separarConsoantes(cBlock) {
    if (cBlock.length <= 1) return ["", cBlock];
    let tL = cBlock.toLowerCase();
    if (cBlock.length === 2) {
        if (/^(ch|lh|nh|gu|qu|br|cr|dr|fr|gr|pr|tr|vr|bl|cl|fl|gl|pl|tl)$/.test(tL)) return ["", cBlock];
        return [cBlock.slice(0,1), cBlock.slice(1)];
    }
    if (/^(ch|lh|nh|gu|qu|br|cr|dr|fr|gr|pr|tr|vr|bl|cl|fl|gl|pl|tl)$/.test(tL.slice(-2)))
        return [cBlock.slice(0,-2), cBlock.slice(-2)];
    return [cBlock.slice(0,-1), cBlock.slice(-1)];
}

function silabificar(palavra) {
    // contração "ao(s)": ditongo, uma sílaba (antes saía a·o)
    if (/^aos?$/i.test(palavra)) return [palavra];
    let blocos = [], tipoAt = '', textoAt = '';
    for (let i = 0; i < palavra.length; i++) {
        let ch = palavra[i], chL = ch.toLowerCase();
        if ((chL==='q'||chL==='g') && palavra[i+1] && palavra[i+1].toLowerCase()==='u'
            && palavra[i+2] && vRegex.test(palavra[i+2])) {
            // qu/gu entra no bloco consonantal em curso (an|qu, ar|gu); antes era
            // empurrado à frente da consoante pendente e as letras saíam trocadas
            if (tipoAt==='V') { blocos.push({tipo:'V',texto:textoAt}); textoAt=''; }
            textoAt += ch+palavra[i+1]; tipoAt='C'; i++; continue;
        }
        let tipo = vRegex.test(ch) ? 'V' : 'C';
        if (tipo !== tipoAt) { if (textoAt) blocos.push({tipo:tipoAt,texto:textoAt}); tipoAt=tipo; textoAt=ch; }
        else textoAt += ch;
    }
    if (textoAt) blocos.push({tipo:tipoAt,texto:textoAt});
    let bExp = [];
    for (let b of blocos) {
        if (b.tipo==='V') tratarHiatosVogais(b.texto, palavra.toLowerCase()).forEach(v=>bExp.push({tipo:'V',texto:v}));
        else bExp.push(b);
    }
    let idxV = bExp.reduce((a,b,i)=>(b.tipo==='V'?[...a,i]:a),[]);
    if (!idxV.length) return [palavra];
    let sil = new Array(idxV.length).fill("");
    for (let i=0; i<idxV[0]; i++) sil[0] += bExp[i].texto;
    for (let k=0; k<idxV.length-1; k++) {
        sil[k] += bExp[idxV[k]].texto;
        let cT=""; for (let j=idxV[k]+1; j<idxV[k+1]; j++) cT+=bExp[j].texto;
        let [esq,dir] = separarConsoantes(cT); sil[k]+=esq; sil[k+1]+=dir;
    }
    let uV = idxV[idxV.length-1];
    sil[sil.length-1] += bExp[uV].texto;
    for (let i=uV+1; i<bExp.length; i++) sil[sil.length-1]+=bExp[i].texto;
    return sil;
}

function identificarTonica(silabas, p) {
    let t = p.toLowerCase();
    for (let i=0;i<silabas.length;i++) if(/[áéíóúâêô]/i.test(silabas[i])) return i;
    for (let i=0;i<silabas.length;i++) if(/[ãõ]/i.test(silabas[i])) return i;
    // -uan(s): nomes como Ju·AN, Lu·AN, Kau·AN (lidos como -ã); só -uan, porque -an
    // sem acento em geral é empréstimo paroxítono (SLO·gan, BAR·man, JE·ans)
    if (t.match(/(r|l|z|x|i|is|u|us|im|ins|om|ons|um|uns|uan|uans)$/)) return silabas.length-1;
    if (t.match(/(a|as|e|es|o|os|am|em|ens)$/))        return Math.max(0,silabas.length-2);
    return Math.max(0,silabas.length-2);
}

function extrairRima(sil, ti) {
    let pf = sil.slice(ti).join(''), k = pf.search(vRegex);
    if (k < 0) return pf.toLowerCase();
    // 'u' de qu/gu + vogal não é núcleo: al-GUÉM → ém, QUE-ro → ero
    if (/[uü]/i.test(pf[k]) && k > 0 && /[qg]/i.test(pf[k-1]) && vRegex.test(pf[k+1] || '')) k++;
    return pf.slice(k).toLowerCase();
}

/* ═══════════════════════════════════════════════════════════════
   LYRIC PROCESSING
═══════════════════════════════════════════════════════════════ */

function lastWordOf(line) {
    let clean = line.replace(/\(.*?\)/g, '').trim();
    if (!clean) return null;
    let tokens = clean.split(/\s+/);
    for (let i = tokens.length - 1; i >= 0; i--) {
        let w = tokens[i].replace(/[()[\]!?,.:;"'«»\-–—\/\\]/g, '').trim();
        if (w && vRegex.test(w)) return w;
    }
    return null;
}

function getRima(word) {
    if (!word) return null;
    let sil = silabificar(word);
    let ti  = identificarTonica(sil, word);
    return extrairRima(sil, ti);
}

function processarLetra(letra) {
    let seenKeys = new Set();
    let stanzas  = [];
    for (let rawStanza of letra.split(/\n{2,}/)) {
        let lines = rawStanza.split('\n').map(l => l.trim()).filter(Boolean);
        let rimas = lines
            .map(l => { let w = lastWordOf(l); return w ? getRima(w) : null; })
            .filter(Boolean);
        if (rimas.length < 2) continue;
        // Deduplicate repeated stanzas within the same song
        let key = rimas.join('|');
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        stanzas.push(rimas);
    }
    return stanzas;
}

/* ═══════════════════════════════════════════════════════════════
   MAIN
═══════════════════════════════════════════════════════════════ */

// .jsonl (one song per line) or a .json array
function lerMusicas(file) {
    const txt = fs.readFileSync(file, 'utf8');
    return /\.jsonl$/i.test(file)
        ? txt.split('\n').filter(l => l.trim()).map(l => JSON.parse(l))
        : JSON.parse(txt);
}

const inPath  = path.resolve(process.argv[2] || path.join(__dirname, '..', 'ptbr-letras', 'letras.jsonl'));
const outPath = path.join(__dirname, 'dic', 'corpus-schemes.json');
if (!fs.existsSync(inPath)) {
    console.error(`ERROR: ${inPath} not found. Clone guitorte/ptbr-letras next to this repo, or pass the path.`);
    process.exit(1);
}

const songs   = lerMusicas(inPath);
const corpus  = [];
let totalStanzas = 0;

for (const song of songs) {
    const stanzas = processarLetra(song.letra);
    if (!stanzas.length) continue;
    const item = { i: song.id, a: song.artista, t: song.titulo, g: song.genero };
    if (song.url) item.u = song.url;
    item.s = stanzas;
    corpus.push(item);
    totalStanzas += stanzas.length;
}

fs.writeFileSync(outPath, JSON.stringify(corpus), 'utf8');

const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Written ${corpus.length} songs, ${totalStanzas} unique stanzas → dic/corpus-schemes.json (${kb} KB)`);

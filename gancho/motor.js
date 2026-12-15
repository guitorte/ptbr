/**
 * GANCHO — o caderno que acompanha os sons de um verso
 * =====================================================
 * Ideia (do usuário, 2026-12-12): no flow do rap, cada som que você usa
 * "abre um gancho"; os versos seguintes o "pegam de volta", em qualquer
 * ordem e com qualquer vogal ao lado, enquanto abrem sons novos — sempre em
 * espiral. "Fala, mano" abre F L M N e a a a o; "na fama não falha" pega
 * F M N e abre LH.
 *
 * Este motor lê o texto pelo SOM (som/engine.js, sem cópia nova do motor
 * fonético) e mantém o livro-caixa:
 *   abre    = som que ainda não estava na memória
 *   pega    = som que já tinha aparecido em linha anterior, dentro da memória
 *   repete  = o mesmo som de novo na mesma linha em que abriu (aliteração;
 *             aparece, mas não paga gancho)
 *   neutro  = som de palavra pequena (de, que, o…): não abre nem pega,
 *             senão todo "de" pegaria D e E de graça
 * Um gancho que fica `memoria` linhas sem voltar "caiu". Ver gancho/README.md.
 *
 * Dual-mode: `window.Gancho` no navegador (depois de ../phonetic-engine.js e
 * ../som/engine.js), `module.exports` no Node.
 */
(function () {
'use strict';

const Som = (typeof window !== 'undefined' && window.Som) ? window.Som
          : (typeof require === 'function' ? require('../som/engine.js') : null);

// Palavras pequenas, átonas: a mesma lista de frase/motor.js, mais "é".
const PEQUENAS = new Set(('o a os as um uns uma umas de do da dos das no na nos nas em num numa ' +
    'por pelo pela pelos pelas pra pro pras pros que se me te lhe lhes e é ou mas com sem ao aos à às nem').split(' '));

// Famílias: parentes próximos contam como o mesmo gancho.
//   cidade (dʒ) pega o D de dado; tia (tʃ) pega o T de pato; carro (ʁ) e caro (ɾ) = R
const FAM_C = { 'dʒ': 'd', 'tʃ': 't', 'ʁ': 'r', 'ɾ': 'r' };
// Vogais: nasal = oral, aberta = fechada (é = ê), como no resto do projeto.
const ORAL = { 'ã': 'a', 'ẽ': 'e', 'ĩ': 'i', 'õ': 'o', 'ũ': 'u', 'ɛ': 'e', 'ɔ': 'o', 'ə': 'a' };
// Rótulos legíveis para os chips.
const ROTULO = { 'ʃ': 'ch', 'ʒ': 'j', 'ʎ': 'lh', 'ɲ': 'nh' };
const rotulo = k => ROTULO[k] || k;

const PESO = { tonica: 1, atona: 0.6, coda: 0.7, glide: 0.5 };

// Frequência de cada som (% do seu tipo) nas 478 letras de upload/letras_final.json,
// lidas por este mesmo motor (2026-12-12). Som raro que volta = gancho forte;
// som comum volta por acaso (R e S são 1/3 de todas as consoantes).
const FREQ = {
    c: { r: 15.87, s: 15.69, t: 10.34, d: 9.08, k: 7.16, m: 6.88, v: 5.77, p: 4.82, n: 4.37, l: 3.96,
         b: 3.12, f: 3, g: 2.86, z: 1.96, 'ʒ': 1.73, 'ʃ': 1.38, 'ɲ': 1.31, 'ʎ': 0.69 },
    v: { a: 28.12, e: 24.85, o: 20.24, i: 14.57, u: 12.22 },
};
const surpresa = x => -Math.log2((FREQ[x.tipo][x.k] || 1) / 100);
// forte: menos de 2,5% (z j ch nh lh) · média: até 5% (p n l b f g) · leve: o resto e todas as vogais
const forca = (tipo, k) => { const f = FREQ[tipo][k] || 1; return tipo === 'v' || f >= 5 ? 'leve' : f >= 2.5 ? 'media' : 'forte'; };
const VREG = /[aeiouáàâãéêíóôõúü]/i;
const PALAVRA = /[a-záàâãéêíóôõúüç]+/gi;
const ORDEM_V = 'aeiou';

/* ── leitura: texto → linhas → palavras → sílabas → partes → sons ───────── */

// Parte a sílaba escrita em ataque / núcleo / coda. O u de qu/gu + vogal fica no ataque.
function partesGraf(g) {
    let iv = -1, lv = -1;
    for (let i = 0; i < g.length; i++) if (VREG.test(g[i])) { if (iv < 0) iv = i; lv = i; }
    if (iv < 0) return [g, '', ''];
    if (iv > 0 && /[qg]/i.test(g[iv - 1]) && /[uü]/i.test(g[iv]) && iv < lv) iv++;
    return [g.slice(0, iv), g.slice(iv, lv + 1), g.slice(lv + 1)];
}
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let soTonica = false;
function lerPalavra(orig, ini) {
    const w = orig.toLowerCase();
    const pequena = PEQUENAS.has(w);
    const P = { orig, ini, fim: ini + orig.length, pequena, sil: [] };
    const T = Som.transcrever(w);
    if (!T) { P.sil.push({ g: orig, t: false, partes: [{ letras: orig, sons: [] }] }); return P; }
    const casa = T.sil.map(s => s.g).join('') === w;
    let pos = 0;
    T.sil.forEach((s, k) => {
        const g = casa ? orig.slice(pos, pos + s.g.length) : s.g;
        pos += s.g.length;
        const [a, n, c] = partesGraf(g);
        const base = pequena || (soTonica && !s.t) ? 0 : (s.t ? PESO.tonica : PESO.atona);
        const sons = [[], [], []];
        for (const x of s.on) if (x !== 'w' && x !== 'j') sons[0].push({ k: FAM_C[x] || x, tipo: 'c', peso: base });
        // vogal: a final átona fraca (mano → manU, leite → leitI) vale pelos dois:
        // gancho com o nome escrito (o, e) e pega também u, i
        let vk = ORAL[s.nu] || s.nu, alt = null;
        if (k === T.sil.length - 1 && !s.t && T.sil.length > 1 && (vk === 'i' || vk === 'u')) {
            const l = semAcento(n).match(/[aeiou]/);
            if (l && (l[0] === 'e' || l[0] === 'o')) { alt = vk; vk = l[0]; }
        }
        sons[1].push({ k: vk, alt, tipo: 'v', peso: base });
        for (const gch of s.gl) sons[1].push({ k: gch === 'j' ? 'i' : 'u', tipo: 'v', peso: base * PESO.glide });
        for (const x of s.co) if (x !== 'w' && x !== 'j') sons[2].push({ k: FAM_C[x] || x, tipo: 'c', coda: true, peso: base * PESO.coda });
        P.sil.push({ g, t: s.t && !pequena, partes: [a, n, c].map((letras, i) => ({ letras, sons: sons[i] })) });
    });
    return P;
}

function lerLinha(txt) {
    const palavras = [];
    let m;
    PALAVRA.lastIndex = 0;
    while ((m = PALAVRA.exec(txt))) palavras.push(lerPalavra(m[0], m.index));
    return { txt, vazia: !palavras.length, palavras };
}

function* sonsDe(linha) {
    for (const p of linha.palavras) for (const s of p.sil) for (const pt of s.partes) for (const x of pt.sons) yield x;
}

/* ── livro-caixa ──────────────────────────────────────────── */

function casaGancho(e, s) {
    return e.tipo === s.tipo && (e.k === s.k || e.k === s.alt || e.alts.has(s.k) || (s.alt && e.alts.has(s.alt)));
}

// opts.escopo: 'bloco' (linha em branco fecha a conta) | 'musica' (a conta corre o texto todo)
// opts.memoria: quantas linhas um gancho espera antes de cair (padrão 4)
function analisar(texto, opts = {}) {
    const escopo = opts.escopo === 'musica' ? 'musica' : 'bloco';
    const memoria = Math.max(1, opts.memoria || 4);
    soTonica = !!opts.soTonica;
    const linhas = String(texto).split(/\r?\n/).map(lerLinha);
    soTonica = false;
    let viva = [];               // ganchos na memória
    const eventos = [];          // cada abertura: { k, tipo, linha, bloco, pego, pegoEm, caiu, noAr }
    const blocos = [];
    let n = 0, bloco = -1, antesVazia = true;

    const fecharBloco = () => {
        if (escopo === 'bloco') { for (const e of viva) if (!e.ev.pego) e.ev.noAr = true; viva = []; }
    };

    for (const L of linhas) {
        if (L.vazia) { if (!antesVazia) fecharBloco(); antesVazia = true; continue; }
        if (antesVazia) { bloco++; blocos.push({ linhas: [] }); antesVazia = false; }
        L.n = n; L.bloco = bloco;
        blocos[bloco].linhas.push(L);
        // memória: o que ficou mais de `memoria` linhas sem voltar sai; se nunca foi pego, caiu
        viva = viva.filter(e => {
            if (n - e.ult <= memoria) return true;
            if (!e.ev.pego) { e.ev.caiu = true; e.ev.caiuEm = n; }
            return false;
        });
        const pega = new Set(), abre = new Set();
        for (const s of sonsDe(L)) {
            if (!s.peso) { s.st = 'neutro'; continue; }
            let e = viva.find(g => casaGancho(g, s));
            if (!e) {
                e = { k: s.k, alts: new Set(s.alt ? [s.alt] : []), tipo: s.tipo, ini: n, ult: n, pegas: 0, peso: s.peso };
                e.ev = { k: s.k, tipo: s.tipo, linha: n, bloco, pego: false };
                eventos.push(e.ev);
                viva.push(e);
                s.st = 'abre'; abre.add(e.k);
            } else if (e.ult < n || e.pegaEm === n) {
                // já estava em linha anterior: pega. (Se já pegou nesta linha, as outras vezes também contam.)
                e.ult = n; e.pegas++; e.pegaEm = n; e.peso = Math.max(e.peso, s.peso);
                if (s.alt) e.alts.add(s.alt);
                if (!e.ev.pego) { e.ev.pego = true; e.ev.pegoEm = n; }
                s.st = 'pega'; pega.add(e.k);
            } else {
                s.st = 'repete';  // abriu nesta mesma linha
                e.peso = Math.max(e.peso, s.peso);
            }
            s.g = e.k;          // chave do gancho a que este som pertence (para "seguir o fio")
        }
        L.pega = [...pega]; L.abre = [...abre];
        n++;
    }
    // fim do texto: o que não foi pego e ainda está na memória fica "no ar"
    for (const e of viva) if (!e.ev.pego && !e.ev.caiu) e.ev.noAr = true;
    const ultima = n - 1;

    for (let b = 0; b < blocos.length; b++) {
        const evs = eventos.filter(e => e.bloco === b);
        blocos[b].abertos = evs.length;
        blocos[b].pegos = evs.filter(e => e.pego).length;
        blocos[b].caidos = evs.filter(e => e.caiu).length;
        blocos[b].noAr = evs.filter(e => !e.pego && !e.caiu).length;
        const fortes = evs.filter(e => forca(e.tipo, e.k) === 'forte');
        blocos[b].fortes = fortes.length;
        blocos[b].fortesPegos = fortes.filter(e => e.pego).length;
    }

    // estado de cada som no fim do texto (para os chips)
    const chips = new Map();
    for (const ev of eventos) {
        const c = chips.get(ev.k) || { k: ev.k, rot: rotulo(ev.k), tipo: ev.tipo, forca: forca(ev.tipo, ev.k), aberturas: 0, pegas: 0, quedas: 0 };
        c.aberturas++; if (ev.pego) c.pegas++; if (ev.caiu) c.quedas++;
        chips.set(ev.k, c);
    }
    for (const c of chips.values()) {
        const e = viva.find(g => g.k === c.k);
        if (e && !e.ev.pego) { c.estado = 'noar'; c.idade = ultima - e.ini; }
        else if (e) c.estado = 'pego';
        else c.estado = c.pegas ? 'pego' : 'caiu';
        c.vezes = e ? e.pegas : 0;
    }
    const lista = [...chips.values()];
    const consoantes = lista.filter(c => c.tipo === 'c');
    const vogais = lista.filter(c => c.tipo === 'v').sort((a, b) => ORDEM_V.indexOf(a.k) - ORDEM_V.indexOf(b.k));
    const noAr = lista.filter(c => c.estado === 'noar').sort((a, b) => b.idade - a.idade);

    ecos(linhas, escopo);
    return { linhas, blocos, eventos, consoantes, vogais, noAr, escopo, memoria };
}

/* ── ecos de trecho ───────────────────────────────────────────
   O livro-caixa sozinho engana: em português quase todo som volta por acaso em
   poucas linhas (versos reais × versos de linhas sorteadas de outras músicas:
   o real ganhou só 55–66% das vezes). O que se destaca do acaso é um PACOTE de
   sons voltando junto num trecho curto — "fala mano" → "fama não": F, M, N, a, a.
   Para cada linha: o trecho de JANELA sílabas que mais compartilha sons (sem
   ordem, pesados pela raridade) com algum trecho das OLHAR linhas anteriores.
   Calibração com as letras: janela 4, olhar 2 → o real ganhou 68% (rap 72%).
   Sílaba inteira que volta (ataque + vogal: "lha", "ma") ganha bônus: sem ele,
   malha ↔ falha somava só 16,5 (a vogal a é o som mais comum) e o ouvido discorda.
   Só conta eco com pelo menos ECO_BITS: com bônus 0,5, o p95 das linhas sorteadas
   é 26,6; com o limiar 26 passam 21% das linhas reais e 6% das sorteadas (sem
   bônus, no p95: 16% × 5%). Abaixo disso, o acaso produz parecido.
   Recalcular: node gancho/calibrar.js */
const JANELA = 4, OLHAR = 2, ECO_MIN_C = 2, ECO_MIN = 3;
let ECO_BITS = 26, BONUS_SIL = 0.5;

function silabasCheias(L) {
    const out = [];
    for (const p of L.palavras) {
        if (p.pequena) continue;
        for (const sy of p.sil) {
            const b = [];
            for (const pt of sy.partes) for (const x of pt.sons) if (x.peso) b.push(x);
            if (b.length) out.push(b);
        }
    }
    return out;
}
function janelas(S) {
    const J = [];
    for (let i = 0; i + JANELA <= S.length; i++) J.push(S.slice(i, i + JANELA));
    if (!J.length && S.length) J.push(S);
    return J;
}
const mesmoSom = (a, b) => a.tipo === b.tipo && (a.k === b.k || a.k === b.alt || a.alt === b.k);
// sílaba inteira = ataque + vogal ("lha", "ma"): quando ela volta junta, o ouvido nota mais
// (malha ↔ falha). Bônus = BONUS_SIL × a surpresa dos sons dela.
const chaveSil = b => { const c = b.filter(x => x.tipo === 'c' && !x.coda).map(x => x.k).join(''), v = b.find(x => x.tipo === 'v'); return c && v ? c + (v.k) : null; };
function cruzar(A, B) {
    const fa = A.flat(), livres = B.flat(), pares = [];
    let bits = 0;
    for (const a of fa) {
        const i = livres.findIndex(b => mesmoSom(a, b));
        if (i >= 0) { pares.push([a, livres[i]]); bits += surpresa(a); livres.splice(i, 1); }
    }
    const sb = B.map(chaveSil);
    let silabas = 0;
    for (const sa of A) {
        const k = chaveSil(sa); if (!k) continue;
        const i = sb.indexOf(k);
        if (i >= 0) { sb[i] = null; silabas++; bits += BONUS_SIL * sa.filter(x => !x.coda).reduce((t, x) => t + surpresa(x), 0); }
    }
    return { bits, pares, silabas };
}
function ecos(linhas, escopo) {
    const vivas = linhas.filter(L => !L.vazia);
    const J = new Map(vivas.map(L => [L, janelas(silabasCheias(L))]));
    vivas.forEach((L, i) => {
        L.eco = null;
        let best = null;
        for (let j = Math.max(0, i - OLHAR); j < i; j++) {
            const M = vivas[j];
            if (escopo === 'bloco' && M.bloco !== L.bloco) continue;
            for (const a of J.get(L)) for (const b of J.get(M)) {
                const r = cruzar(a, b);
                if (!best || r.bits > best.bits) best = { ...r, com: M };
            }
        }
        if (!best) return;
        const nc = best.pares.filter(p => p[0].tipo === 'c').length;
        if (nc < ECO_MIN_C || best.pares.length < ECO_MIN || best.bits < ECO_BITS) return;
        const id = 'e' + L.n;
        for (const [a, b] of best.pares) { a.eco = (a.eco || []).concat(id); b.eco = (b.eco || []).concat(id); }
        L.eco = { id, com: best.com.n, bits: best.bits, silabas: best.silabas, sons: best.pares.map(p => p[0]) };
    });
}

/* ── sugestões (fase 2, 2026-12-15) ───────────────────────────
   Palavras e versos que pegam os ganchos vivos. As VOGAIS vêm da rima (motor de
   frase/: finais e embalos pela última linha); as CONSOANTES, dos ganchos.
   Nota de um trecho = Σ surpresa das consoantes vivas que ele pega (×1,5 se o
   gancho está no ar, prestes a cair) − Σ surpresa das consoantes novas que abre
   − 4 por sílaba além de 3 (sem isso, "profissionalismo" e "justificadores"
   ganhavam só por terem muitas consoantes). Vogal não entra na nota: com 5 vogais,
   toda palavra pega alguma. */

// Ganchos vivos: consoantes das últimas `memoria` linhas do bloco atual
// (do texto todo em "Música"), fora de palavra pequena.
function vivos(R) {
    const ls = R.linhas.filter(L => !L.vazia);
    const ult = ls[ls.length - 1];
    if (!ult) return null;
    const set = new Set();
    for (const L of ls) {
        if (ult.n - L.n >= R.memoria || (R.escopo === 'bloco' && L.bloco !== ult.bloco)) continue;
        for (const p of L.palavras) if (!p.pequena)
            for (const sy of p.sil) for (const pt of sy.partes) for (const x of pt.sons) if (x.peso && x.tipo === 'c') set.add(x.k);
    }
    const urg = new Set(R.noAr.filter(c => c.tipo === 'c').map(c => c.k));
    const ws = new Set();
    for (const L of ls) for (const p of L.palavras) if (p.orig.length >= 4) ws.add(p.orig.toLowerCase());
    return { set, urg, raizes: [...ws].map(raiz), ultima: ult };
}
// Raiz grosseira para não sugerir a mesma palavra em outra forma (trabalhar → trabalhador).
const raiz = w => w.slice(0, Math.min(6, Math.max(4, w.length - 2)));
const mesmaRaiz = (V, txt) => txt.toLowerCase().split(/\s+/).some(w => w.length >= 4 && V.raizes.some(r => w.startsWith(r)));

const cacheCons = new Map();
function consDe(w) {
    let c = cacheCons.get(w);
    if (c) return c;
    const p = lerPalavra(w, 0), ks = [];
    if (!p.pequena) for (const sy of p.sil) for (const pt of sy.partes) for (const x of pt.sons)
        if (x.peso && x.tipo === 'c' && !ks.includes(x.k)) ks.push(x.k);
    c = { ks, nSil: p.pequena ? 0 : p.sil.length };
    cacheCons.set(w, c);
    return c;
}
function notaTrecho(V, txt) {
    let bits = 0, custo = 0, nSil = 0;
    const pega = [], abre = [];
    for (const w of txt.toLowerCase().split(/\s+/)) {
        if (!w) continue;
        const c = consDe(w);
        nSil += c.nSil;
        for (const k of c.ks) {
            if (pega.includes(k) || abre.includes(k)) continue;
            const b = surpresa({ tipo: 'c', k });
            if (V.set.has(k)) { bits += b * (V.urg.has(k) ? 1.5 : 1); pega.push(k); }
            else { custo += b; abre.push(k); }
        }
    }
    return { nota: bits - custo - 4 * Math.max(0, nSil - 3), pega, abre };
}
// Vale mostrar? Pega 2+ ganchos, ou 1 forte.
const util = r => r.pega.length >= 2 || r.pega.some(k => forca('c', k) === 'forte');

// Palavras soltas. `cand`: entradas do índice de frase/ ({ w, ... }) já filtradas pela página.
function sugerirPalavras(V, cand, lim = 200) {
    const out = [];
    for (const e of cand) {
        if (mesmaRaiz(V, e.w)) continue;
        const r = notaTrecho(V, e.w);
        if (util(r)) out.push({ e, txt: e.w, ...r });
    }
    return out.sort((a, b) => b.nota - a.nota).slice(0, lim);
}

// Versos que rimam com a última linha (vogais, pelo motor de frase/) e pegam ganchos.
// F = o objeto Frase; I = índice dele; ok(e) = filtro da página (nível, classe, sentido).
function alvoRima(F, V) {
    const txt = V.ultima.txt.replace(/[^\p{L}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
    const A = F.alvo(txt);
    return A ? { A, P: F.partes(A, A.antesPadrao) } : null;
}
function sugerirFins(F, I, V, alvo, ok, lim = 120) {
    const out = [];
    for (const f of F.finais(I, alvo.P, { raras: true })) {
        if (F.faixa(f.s) > 1 || !ok(f.e) || mesmaRaiz(V, f.e.w)) continue;
        const r = notaTrecho(V, f.e.w);
        out.push({ ...f, txt: f.e.w, ...r, rima: F.faixa(f.s) });
    }
    // rima igual antes de rima próxima; dentro de cada uma, pela nota dos ganchos
    return out.sort((a, b) => a.rima - b.rima || b.nota - a.nota).slice(0, lim);
}
function sugerirEmbalos(F, I, V, alvo, fim, ok, lim = 120) {
    const r = F.embalos(I, alvo.P, fim, { raras: true });
    if (!r.resto || !r.resto.s) return { completo: true, lista: [] };
    const out = [], vistos = new Set();
    for (const x of r.lista) {
        if (F.faixa(x.s) > 1 || !ok(x.e) || vistos.has(x.txt) || mesmaRaiz(V, x.e.w)) continue;
        vistos.add(x.txt);
        const n = notaTrecho(V, x.txt + ' ' + fim.txt);
        out.push({ ...x, ...n });
    }
    return { completo: false, lista: out.sort((a, b) => b.nota - a.nota).slice(0, lim) };
}

const Gancho = { analisar, lerLinha, lerPalavra, partesGraf, rotulo, forca, surpresa, FREQ, PEQUENAS, PESO, JANELA, OLHAR,
    vivos, notaTrecho, mesmaRaiz, raiz, util, sugerirPalavras, alvoRima, sugerirFins, sugerirEmbalos,
    get ECO_BITS() { return ECO_BITS; }, get BONUS_SIL() { return BONUS_SIL; },
    _calibrar(o) { if (o.bits != null) ECO_BITS = o.bits; if (o.bonus != null) BONUS_SIL = o.bonus; } };
if (typeof module !== 'undefined' && module.exports) module.exports = Gancho;
if (typeof window !== 'undefined') window.Gancho = Gancho;
})();

/**
 * frase/motor.js — busca por frase: "caminho certo" → amigo verbo, palito reto,
 * pai no templo. Só vogais decidem; as consoantes só ordenam (modo Eco).
 *
 * Ideia (2026-12-06): a rima de rap/pagode é estrita no FIM e solta no COMEÇO.
 *   fim      = da última tônica até o fim (CER·to → e·o). Tem de cair na mesma
 *              vogal tônica (e ~ ẽ vale: nasal ≈ oral); o resto, por semelhança.
 *   embalo   = as vogais antes do fim (ca·MI·nho → a·i·o, por padrão desde a
 *              tônica anterior: i·o). Preenchido pelas vogais pretônicas da palavra
 *              final (con·CRE·to cobre o "o") e por uma palavra antes (amigo),
 *              opcionalmente com uma palavrinha átona (pai NO templo).
 * Vogais contam como som, não como sílaba: "pai" (aⁱ) cobre "ca·MI".
 *
 * Dois experimentos de ordem livre (2026-12-12; ver frase/README.md):
 *   livre  = o fim continua estrito, mas o embalo vale com as mesmas vogais em
 *            qualquer ordem ("na sombra do azul" → trabalho anos luz).
 *   paleta = nem o fim é fixo: só o conjunto de vogais da frase inteira conta
 *            (a a a o o u → proposta facção, ultrapassar gordo).
 *
 * Depende de ../som/engine.js (silabificar, identificarTonica) e de ../vogais.js
 * (esqueleto vocálico e custos — os mesmos do modo VOG de exp/). Não copia nenhum
 * dos dois. Navegador: window.Frase; Node: module.exports.
 */
(function () {
'use strict';
const Som    = (typeof self !== 'undefined' && self.Som)    || require('../som/engine.js');
const Vogais = (typeof self !== 'undefined' && self.Vogais) || require('../vogais.js');
const sub = Vogais.vogSub;

// Palavras átonas: não têm tônica própria; só entram como enchimento (pai NO templo).
const ATONAS = new Set(('o a os as um uns uma umas de do da dos das no na nos nas em num numa ' +
    'por pelo pela pelos pelas pra pro pras pros que se me te lhe lhes e ou mas com sem ao aos à às nem').split(' '));
// Átonas por som vocálico, para "palavra + átona" (só as mais naturais num verso).
// Uma por vogal: mais que isso só repete a mesma palavra três vezes na lista.
// "pra" e não "na"/"da": essas pedem palavra feminina depois ("cartão na filho" soava errado).
// Sem "e" (= i): "está e concreto" soa torto.
const ATONA_POR_VOGAL = { o: 'no', a: 'pra', e: 'de', 'ẽ': 'em', 'ũ': 'um', 'õ': 'com' };
const PLURAL = { no: 'nos' };   // "nariz nos erros", não "nariz no erros"

const ORAL = { 'ã':'a', 'ẽ':'e', 'ĩ':'i', 'õ':'o', 'ũ':'u' };
const GLIDE = s => s === 'ɪ' || s === 'ʊ';

/* ── esqueletos ───────────────────────────────────────────── */
const VAZIO = { s: '', g: [], gs: 0, leg: '' };
function juntar(lista) {
    let s = '', g = [], leg = [];
    for (const k of lista) { if (!k.s) continue; s += k.s; g = g.concat(k.g); leg.push(k.leg); }
    let gs = 0; for (const x of g) gs += x;
    return { s, g, gs, leg: leg.join('·') };
}
// Recorte por símbolos (o esqueleto tem um símbolo por som, semivogais incluídas).
function fatia(k, i, j = k.s.length) {
    const s = [...k.s].slice(i, j).join(''), g = k.g.slice(i, j);
    let gs = 0; for (const x of g) gs += x;
    return { s, g, gs, leg: [...s].join('·') };
}
const tam = k => [...k.s].length;
function nucleo(k) {                       // primeira vogal plena (pula semivogal de qua/gua)
    for (const c of k.s) if (!GLIDE(c)) return ORAL[c] || c;
    return '';
}
const sim = (a, b) => Vogais.simEsq(a, b, sub);
// Semelhança com começo livre: as vogais a mais no início de `a` não contam
// (mal·DI·to serve para i·o; o "mal" é só entrada).
function simEntrada(a, alvo) {
    const n = tam(a), m = tam(alvo);
    if (!n || !m) return n === m ? 1 : 0;
    let melhor = 0;
    for (let i = Math.max(0, n - m - 1); i <= Math.max(0, n - 1); i++) {
        const v = sim(fatia(a, i), alvo);
        if (v > melhor) melhor = v;
    }
    return melhor;
}

/* ── consoantes (só para o modo Eco) ─────────────────────── */
function consoantes(txt) {
    return txt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/ç/g, 's').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g')
        .replace(/ch/g, 'x').replace(/lh/g, 'λ').replace(/nh/g, 'ɲ').replace(/rr/g, 'R').replace(/ss/g, 's')
        .replace(/[^bcdfgjklmnpqrstvwxyzλɲR]/g, '');
}
function simLetras(a, b) {
    if (!a && !b) return 1;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
}

/* ── palavra ─────────────────────────────────────────────── */
function analisar(w) {
    const sil = Som.silabificar(w);
    if (!sil || !sil.length) return null;
    const sks = sil.map(x => Vogais.calcEsqVogal([x]));
    const t = ATONAS.has(w) ? -1 : Som.identificarTonica(sil, w);
    return { sil, sks, t };
}
function entrada(w, rank) {
    const a = analisar(w);
    if (!a || !a.sks.some(k => k.s)) return null;
    const e = { w, rank, nSil: a.sil.length, t: a.t, todo: juntar(a.sks) };
    if (a.t >= 0) {
        e.fim = juntar(a.sks.slice(a.t));
        e.pre = juntar(a.sks.slice(0, a.t));
        e.tonica = nucleo(e.fim);
        e.consFim = consoantes(a.sil.slice(a.t).join(''));
    }
    e.cons = consoantes(w);
    return e;
}

/* ── índice ──────────────────────────────────────────────── */
// palavras: array de strings; comuns: array na ordem de frequência (k-palavras)
// conhecidas: Set de palavras com classe gramatical ou sentido (PortiLexicon / CSV do usuário).
// nível 1 = lista comum, 2 = conhecida, 3 = rara (nomes de planta, arcaísmos: "cumacaí").
// Desde 2026-12-12: palavra CURTA (até 4 letras) da lista comum, sem classe nem
// sentido, também é rara — é por aí que entravam "du", "art", "mto", "naum", "depo",
// "voce", "in", "of" (texto de notícia). Tornar rara toda comum sem classe (3.162)
// levava junto "comigo", "conosco", "dentre", "e-mail", "bem-estar".
// Sem os arquivos de classe (conhecidas vazio), volta à regra antiga.
function nivel(w, rank, conhecidas) {
    if (!conhecidas.size || conhecidas.has(w)) return rank !== Infinity ? 1 : 2;
    return rank !== Infinity && [...w].length > 4 ? 1 : 3;
}
function criarIndice(palavras, comuns, conhecidas = new Set()) {
    const rank = new Map();
    comuns.forEach((w, i) => { if (!rank.has(w)) rank.set(w, i); });
    const vistos = new Set(), lista = [], porTonica = new Map(), porPalavra = new Map();
    const add = w => {
        if (vistos.has(w)) return; vistos.add(w);
        const e = entrada(w, rank.has(w) ? rank.get(w) : Infinity);
        if (!e) return;
        e.nivel = nivel(w, e.rank, conhecidas);
        lista.push(e); porPalavra.set(w, e);
        if (e.t >= 0) {
            if (!porTonica.has(e.tonica)) porTonica.set(e.tonica, []);
            porTonica.get(e.tonica).push(e);
        }
    };
    for (const w of comuns) add(w);
    for (const w of palavras) add(w);
    return { lista, porTonica, porPalavra };
}

// Mesma coisa, em lotes, para a página não travar enquanto indexa (~1,5 s no Node).
function criarIndiceAos(palavras, comuns, conhecidas, aoAvancar) {
    return new Promise(resolve => {
        const todas = comuns.concat(palavras), LOTE = 6000, I = criarIndice([], [], conhecidas);
        const rank = new Map(); comuns.forEach((w, i) => { if (!rank.has(w)) rank.set(w, i); });
        const vistos = new Set();
        let i = 0;
        (function passo() {
            const fimLote = Math.min(todas.length, i + LOTE);
            for (; i < fimLote; i++) {
                const w = todas[i]; if (vistos.has(w)) continue; vistos.add(w);
                const e = entrada(w, rank.has(w) ? rank.get(w) : Infinity); if (!e) continue;
                e.nivel = nivel(w, e.rank, conhecidas);
                I.lista.push(e); I.porPalavra.set(w, e);
                if (e.t >= 0) { if (!I.porTonica.has(e.tonica)) I.porTonica.set(e.tonica, []); I.porTonica.get(e.tonica).push(e); }
            }
            if (aoAvancar) aoAvancar(i / todas.length);
            if (i < todas.length) setTimeout(passo, 0); else resolve(I);
        })();
    });
}

/* ── alvo ────────────────────────────────────────────────── */
// "caminho certo" ou só vogais com a tônica em maiúscula ("I o E o", "a I o E o").
const SO_VOGAIS = /^[aeiouáéíóúâêôãõẽĩũ\s·.\-]+$/i;
function alvo(texto) {
    const bruto = String(texto || '').normalize('NFC').trim();
    if (!bruto) return null;
    let sil = [];                                  // [{ sk, tonica, txt }]
    // Só vogais = padrão, se tiver separador, maiúscula ou 3+ vogais ("eu", "ai" seguem como palavras)
    const soV = bruto.replace(/[\s·.\-]/g, '');
    if (SO_VOGAIS.test(bruto) && (/[\s·.\-]/.test(bruto) || /[A-ZÁÉÍÓÚÂÊÔÃÕẼĨŨ]/.test(bruto) || [...soV].length >= 3)) {
        const vs = [...bruto.replace(/[\s·.\-]/g, '')];
        let tem = vs.some(c => c !== c.toLowerCase());
        vs.forEach((c, i) => {
            const l = c.toLowerCase(), nas = { 'ã':'a','ẽ':'e','ĩ':'i','õ':'o','ũ':'u' }[l];
            const sk = nas ? { s: l, g: [0.6], gs: 0.6, leg: l } : Vogais.calcEsqVogal([l]);
            sil.push({ sk, tonica: tem ? c !== l : i === vs.length - 2 || vs.length === 1, txt: c });
        });
    } else {
        const ws = bruto.toLowerCase().split(/\s+/).filter(Boolean);
        if (!ws.every(w => /^[a-zà-öø-ÿ'\-]+$/.test(w))) return null;
        for (const w of ws) {
            const a = analisar(w); if (!a) return null;
            a.sil.forEach((x, i) => sil.push({ sk: a.sks[i], tonica: i === a.t, txt: x }));
        }
    }
    const tons = sil.map((x, i) => x.tonica ? i : -1).filter(i => i >= 0);
    if (!tons.length) return null;
    const L = tons[tons.length - 1], antes = tons.length > 1 ? tons[tons.length - 2] : Math.max(0, L - 2);
    return { texto: bruto, sil, L, antesPadrao: L - antes, antesMax: L };
}
// Partes do alvo para um certo número de sílabas antes da tônica final
function partes(A, nAntes) {
    const n = Math.max(0, Math.min(nAntes, A.L));
    const fim = juntar(A.sil.slice(A.L).map(x => x.sk));
    const embalo = juntar(A.sil.slice(A.L - n, A.L).map(x => x.sk));
    return { fim, embalo, consFim: consoantes(A.sil.slice(A.L).map(x => x.txt).join('')),
             consEmbalo: consoantes(A.sil.slice(A.L - n, A.L).map(x => x.txt).join('')),
             tonica: nucleo(fim), n };
}

/* ── ① finais ────────────────────────────────────────────── */
// Cai na mesma vogal tônica (oral ≈ nasal); o resto do fim e as pretônicas da
// própria palavra (que cobrem o fim do embalo) entram por semelhança.
function finais(I, P, { piso = 0.72, excluir = [], raras = false } = {}) {
    const fora = new Set(excluir), m = tam(P.embalo), res = [];
    for (const e of I.porTonica.get(P.tonica) || []) {
        if (fora.has(e.w) || (!raras && e.nivel > 2)) continue;
        const sFim = sim(P.fim, e.fim);
        if (sFim < piso) continue;
        const k = Math.min(tam(e.pre), m);
        const X = juntar([fatia(P.embalo, m - k), P.fim]);
        const Y = juntar([fatia(e.pre, tam(e.pre) - k), e.fim]);
        const s = sim(X, Y);
        if (s < piso) continue;
        res.push({ e, s, sFim, cobre: k, eco: simLetras(P.consFim, e.consFim) });
    }
    return res;
}

/* ── ② embalo para um final escolhido ───────────────────── */
function embalos(I, P, final, { piso = 0.8, excluir = [], comAtona = true, raras = false } = {}) {
    const m = tam(P.embalo), resto = fatia(P.embalo, 0, m - final.cobre), r = tam(resto);
    if (!r) return { resto, lista: [] };
    const fora = new Set(excluir), res = [], consResto = P.consEmbalo;
    const ultimo = [...resto.s].pop();
    const base = r >= 2 ? fatia(resto, 0, r - 1) : null;
    let atona = comAtona && base ? (ATONA_POR_VOGAL[ultimo] || ATONA_POR_VOGAL[ORAL[ultimo]]) : null;
    if (atona && /s$/.test(final.e.w) && PLURAL[atona]) atona = PLURAL[atona];
    for (const e of I.lista) {
        if (fora.has(e.w) || e.t < 0 || (!raras && e.nivel > 2)) continue;
        const u = [...e.todo.s].pop();
        // palavra sozinha: a última vogal dela já tem de estar perto da última do embalo
        if (sub(u, ultimo) <= 0.5) {
            const s = simEntrada(e.todo, resto);
            if (s >= piso) res.push({ txt: e.w, e, s, eco: simLetras(consResto, e.cons) });
        }
        // palavra + átona (pai NO templo): só oxítonas e monossílabas, que terminam forte
        if (atona && e.t === e.nSil - 1 && sub(u, [...base.s].pop()) <= 0.5) {
            const s = 0.96 * (simEntrada(e.todo, base) * (r - 1) + 1) / r;   // nunca "igual": palavra sozinha vem antes
            if (s >= piso) res.push({ txt: e.w + ' ' + atona, e, s, eco: simLetras(consResto, consoantes(e.w + atona)) });
        }
    }
    return { resto, lista: res };
}

/* ── vogais em qualquer ordem: contagens ─────────────────── */
// Contagem [a, e, i, o, u]. Nasal conta como oral (som·bra → o). Semivogal de ditongo
// (pai, não, outro) conta como i/u se ditongo2 (padrão: "pai" = a + i, como o filtro
// "Vogais em qualquer ordem" de exp/), ou não conta (pai = a).
const V5 = 'aeiou';
function contar(s, ditongo2 = true) {
    const c = [0, 0, 0, 0, 0];
    for (const ch of s) {
        let v = ORAL[ch] || ch;
        if (GLIDE(ch)) { if (!ditongo2) continue; v = ch === 'ɪ' ? 'i' : 'u'; }
        const i = V5.indexOf(v); if (i >= 0) c[i]++;
    }
    return c;
}
const cabe   = (x, T) => x[0] <= T[0] && x[1] <= T[1] && x[2] <= T[2] && x[3] <= T[3] && x[4] <= T[4];
const menosC = (T, x) => T.map((n, i) => n - x[i]);
const totalC = T => T[0] + T[1] + T[2] + T[3] + T[4];
const legC   = T => T.flatMap((n, i) => Array(n).fill(V5[i])).join('·');
const chaveC = T => T.join('');
function cnt(e, d2, parte = 'todo') {
    const k = parte + (d2 ? '2' : '1');
    if (!e._c) e._c = {};
    return e._c[k] || (e._c[k] = contar(e[parte].s, d2));
}
const ehMono = e => e.t >= 0 && e.nSil === 1;     // só, mar, nós: fáceis demais, uma por verso

// Contagem do alvo: livre = só o embalo; paleta = a frase inteira
function contagemAlvo(A, P, modo, d2) {
    if (modo === 'paleta') return contar(juntar(A.sil.map(x => x.sk)).s, d2);
    return contar(P.embalo.s, d2);
}

// ① no modo livre: o fim é tão estrito quanto no modo normal; as pretônicas da
// palavra final têm de caber nas vogais do embalo (con·CRE·to gasta um o).
function finaisLivre(I, P, { d2 = true, piso = 0.72, excluir = [], raras = false } = {}) {
    const fora = new Set(excluir), M = contar(P.embalo.s, d2), res = [];
    for (const e of I.porTonica.get(P.tonica) || []) {
        if (fora.has(e.w) || (!raras && e.nivel > 2)) continue;
        const sFim = sim(P.fim, e.fim);
        if (sFim < piso) continue;
        const pre = cnt(e, d2, 'pre');
        if (!cabe(pre, M)) continue;
        res.push({ e, txt: e.w, s: sFim, sFim, falta: menosC(M, pre), eco: simLetras(P.consFim, e.consFim) });
    }
    return res;
}
// ① no modo paleta: qualquer palavra cujas vogais caibam no conjunto da frase
// ② nos dois modos: palavras que cabem no que falta. "Completa" fecha a conta;
// "Cabe" deixa sobra para mais uma palavra. Átonas (na, do, pra) entram como
// palavras, já que a ordem é livre. Regras contra entulho: no máximo um
// monossílabo tônico e uma átona por verso; da 3ª palavra em diante, só as que completam.
function completar(I, T, { d2 = true, excluir = [], raras = false, semMono = false, semAtona = false,
                           soCompleta = false, consAlvo = '' } = {}) {
    const fora = new Set(excluir), res = [], n = totalC(T);
    if (!n) return res;
    for (const e of I.lista) {
        if (fora.has(e.w) || (!raras && e.nivel > 2)) continue;
        if (e.t < 0 && (semAtona || !ATONAS.has(e.w))) continue;
        if (semMono && ehMono(e)) continue;
        const c = cnt(e, d2);
        if (!cabe(c, T)) continue;
        const sobra = menosC(T, c), completa = totalC(sobra) === 0;
        if (!completa && (soCompleta || totalC(c) === 0)) continue;
        res.push({ e, txt: e.w, s: completa ? 1 : 0.9, completa, sobra, grupo: completa ? 'Completa' : 'Cabe — sobra vogal',
                   eco: simLetras(consAlvo, e.cons) });
    }
    return res;
}

/* ── ordem e faixas ──────────────────────────────────────── */
const FAIXAS = [{ min: 0.97, nome: 'igual' }, { min: 0.86, nome: 'perto' }, { min: 0, nome: 'solto' }];
const faixa = s => FAIXAS.findIndex(f => s >= f.min);
function ordenar(lista, modo) {
    const cmp = {
        comum: (a, b) => a.e.rank - b.e.rank,
        eco:   (a, b) => b.eco - a.eco || a.e.rank - b.e.rank,
        sorte: (a, b) => a.sorte - b.sorte,
    }[modo];
    // Sorteio: embaralha, mas as comuns tendem a vir antes das só conhecidas, e estas antes das raras
    if (modo === 'sorte') for (const x of lista) x.sorte = Math.random() + (x.e.nivel - 1) * 0.6;
    // Átonas (na, do, pra — só aparecem como palavra nos modos livre/paleta) depois das cheias do mesmo grupo
    return lista.sort((a, b) => faixa(a.s) - faixa(b.s) || (a.e.t < 0) - (b.e.t < 0) || cmp(a, b) || b.s - a.s);
}

/* ── nota de um verso pronto (para testar com versos escritos à mão) ── */
function notaVerso(I, P, verso) {
    const ws = verso.toLowerCase().split(/\s+/).filter(Boolean);
    const ult = I.porPalavra.get(ws[ws.length - 1]) || entrada(ws[ws.length - 1], Infinity);
    if (!ult || ult.t < 0 || ult.tonica !== P.tonica) return { verso, ok: false, motivo: 'não cai na mesma tônica' };
    const resto = ws.slice(0, -1).map(w => (I.porPalavra.get(w) || entrada(w, Infinity)).todo);
    const run = juntar([...resto, ult.pre]);
    return { verso, ok: true, fim: sim(P.fim, ult.fim), embalo: simEntrada(run, P.embalo), leg: juntar([run, ult.fim]).leg };
}

const Frase = { criarIndice, criarIndiceAos, alvo, partes, finais, embalos, ordenar, faixa, FAIXAS, notaVerso, juntar, fatia, tam, ATONAS,
                contar, cnt, cabe, menosC, totalC, legC, chaveC, ehMono, contagemAlvo, finaisLivre, completar, consoantes };
if (typeof module !== 'undefined' && module.exports) module.exports = Frase;
if (typeof self !== 'undefined') self.Frase = Frase;
})();

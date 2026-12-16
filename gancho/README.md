# gancho/ — open sounds, catch them back

A writing pad that follows the **sound weave** of a verse. You write; every line is coloured by
which sounds **catch** an earlier hook and which **open** a new one, and a panel keeps the ledger:
what is still in the air, what was caught, what dropped.

Built 2026-12-12 from the user's description of how flow works in rap:

> "Fala, mano" opens **F L M N** and **a a a o**. The verse doesn't have to recover that in four
> syllables, or in the same order, or with the same vowels next to each consonant — but it has to
> bring those sounds back somehow, while opening new ones that are brought back later. Always in a
> spiral. The loop can close within a block or across the whole song.

Phase 1 is the **ledger**: it reads and shows. Phase 2 (2026-12-15) adds **suggestions**: words and
whole lines that catch the live hooks — vowels from the rhyme, consonants from the hooks (§2b).
Phase 3 (links to `frase/` and `exp/`) is not built yet — see §6.

---

## 1. Using the page

| Part | What it does |
|---|---|
| Text box | One verse line per line. A blank line separates blocks. Saved in the browser (`localStorage['gancho-texto']`). |
| **Bloco / Música** | Whether a blank line closes the ledger (Bloco) or the ledger runs through the whole text (Música). |
| **Memória − 4 +** | How many lines a hook waits before it drops (1–12, default 4). |
| **Ex. amarrado / Ex. solto** | Two example verses (written for this page, not anyone's lyrics) to compare a tight weave with a loose one. |
| Summary | For the last block: hooks caught out of opened, **strong** hooks caught, strong echoes. |
| Chips | Every sound in the text, consonants rarest first, then vowels. Green = caught (×n), dashed orange = in the air (how many lines ago), grey struck = dropped. **Tap a chip to follow its thread** through the verse. |
| **💡 Sugestões** | Opens the suggestions (loads the dictionary the first time, ~2 s). **Palavras**: words that catch the live hooks, tap to insert at the cursor. **Verso**: ① endings that rhyme with the last line, ② run-ups for the chosen ending, the assembled line and **↵ Inserir linha**; 🎲 draws 6 lines among those that catch the most. Filters Classe / Sentido and *raras*, as in `frase/`. Each item shows in green what it catches (★ = rare) and in grey (+) what it opens. |
| Reading | Each line coloured; under it: `pega …` (sounds it catches), `abre …` (sounds it opens) and, when there is one, **eco ↔ n** — tap it to see which stretch of line *n* this line echoes. |

Colours in the reading:

- **green** — the sound catches a hook (it appeared in an earlier line, within memory);
- **orange** — the sound opens a new hook; **light orange** — repeated in the same line it opened in
  (alliteration: shown, but it pays nothing);
- **grey** — small word (*de, que, o, na…*): ignored;
- **bold, dotted underline** — a rare sound (z, j, ch, nh, lh): a **strong hook**;
- the stressed syllable of each word has a faint underline.

Example (`Ex. amarrado`): *Fala, mano, a fama não falha* opens f a l m n o lh; *na manha, na malha,
ninguém me atrapalha* catches m a lh n, opens nh i g e t r p, and echoes line 1; LH is caught five
times; NH is left in the air. `Ex. solto` catches 12 of 19 hooks — not far from the tight verse's
10 of 16 — but **none** of its 4 strong hooks and has **no** strong echo. That difference, not the
plain count, is what the page puts forward (§3 explains why).

---

## 2. How it works

`motor.js` (dual-mode: `window.Gancho` / `module.exports`, testable in Node) reads by **sound**
with `som/engine.js` (`Som.transcrever`), so it adds no new copy of the phonetic engine.

1. **Reading.** Text → lines → words → syllables → three parts (onset / nucleus / coda) → sounds.
   Each sound has a key (`k`), a type (`c`/`v`) and a weight.
   - Families count as the same hook: `dʒ`=d (cida**d**e catches **d**ado), `tʃ`=t, `ʁ`=`ɾ`=r;
     nasal vowel = oral, open = closed (é = ê), as in the rest of the project.
   - Weak final vowels count both ways: *mano* is read `ma·nu`; the hook is named **o** (as the user
     writes it) and also catches **u**. Same for final *e* / **i**.
   - Glides count as weak i/u vowels. Coda m/n only nasalise the vowel. The `u` of qu/gu is silent.
   - Weights: stressed syllable 1, unstressed 0.6, coda ×0.7, glide ×0.5, small word 0.
2. **Ledger** (`analisar`). Line by line: a sound whose hook is in memory and appeared in an
   **earlier** line → `pega`; not in memory → `abre` (a new hook, recorded as an event); already
   opened in this same line → `repete`; small word → `neutro`. Hooks that go `memoria` lines without
   coming back leave memory; if never caught, the event **dropped** (`caiu`). In Bloco scope, a blank
   line closes the ledger and what was not caught stays "in the air" for that block.
3. **Strength.** `FREQ` holds how often each sound occurs in the 478 lyrics of
   `upload/letras_final.json`, read by this same engine. `forca()`: **forte** below 2.5% (z ʒ ʃ ɲ ʎ),
   **média** below 5% (p n l b f g), **leve** the rest and every vowel.
4. **Echoes** (`ecos`). For each line, the stretch of 4 full syllables that shares the most sounds,
   order ignored, with a stretch of the previous 2 lines. Score = Σ surprise (−log₂ frequency) of the
   shared sounds + 0.5 × the surprise of each **whole syllable** (onset + vowel, *lha*, *ma*) that
   comes back. Shown only at **≥ 26** and with ≥ 2 shared consonants and ≥ 3 shared sounds.
5. **Chips.** State of each sound at the end of the text: `noar` (in memory, never caught; with age),
   `pego`, or `caiu`.

### 2b. Suggestions (Phase 2)

Built from a simulation the user approved (2026-12-13). Functions in `motor.js`, testable in Node:

- `vivos(R)` — the **live hooks**: consonants of the last `memoria` lines of the current block (whole
  text in Música), outside small words; **urgent** = those still in the air (never caught, about to
  drop); plus rough roots of every word of 4+ letters in the text.
- `notaTrecho(V, txt)` — score of a word or line: Σ surprise of the live consonants it catches
  (×1.5 if urgent) − Σ surprise of the new consonants it opens − 4 per syllable beyond 3. Vowels are
  left out of the score: with 5 vowels every word catches some.
- `sugerirPalavras(V, cand)` — single words, kept only if they catch 2+ hooks or 1 strong one.
- `alvoRima(Frase, V)`, `sugerirFins`, `sugerirEmbalos` — lines that **rhyme by vowels** with the last
  line, through `frase/motor.js` (`finais`, `embalos`, default run-up), keeping rhyme bands *igual*
  and *perto*, then ordered by the hook score. Endings: *igual* first, then by score; run-ups: by the
  score of run-up + ending together.
- Exclusions: same rough root as any word already in the text (`trabalhar` doesn't suggest
  `trabalhador`), plurals whose singular exists, hyphenated words, unknown words (no class or meaning);
  common list only unless *raras*.

The page loads `vogais.js` and `frase/motor.js` (no copies) and builds the same index as `frase/`
(`criarIndiceAos`), only when suggestions are opened. Each list takes 30–550 ms after loading.

Examples (Node, 2026-12-15): after *Fala, mano, a fama não falha* → words *filho, folha, felina,
fórmula*; endings *malha* (LH★), *lama*, *calha*; lines *inflação malha*, *filão malha*. After
*…ninguém me atrapalha* → endings *tamanha*, *ganha* (catch the NH★ in the air). After *Hoje acordei
cedo e fui trabalhar* → *festejar*, *brincalhão*; endings *batalhar*, *trajar* (catch J★ and LH★).

---

## 3. Calibration — the important part

The plan was simple: colour every recovered sound green. Before building the page it was tested, and
the test changed the design. `node gancho/calibrar.js` reproduces every number here.

**The control.** Each real block of 4+ lines (4,151 blocks from the lyrics corpus) is compared with a
**fake** block: every line replaced by a random line, with the same number of words, from any song.
A measure that doesn't separate real from fake measures chance, not flow.

| Measure | Real vs fake | Verdict |
|---|---|---|
| Hooks caught (does each sound come back within 4 lines?) | real beats fake in **58%** of blocks (50% = coin) | almost chance |
| Same, stressed syllables only / memory 2 | 53–61% | no better |
| Share of sounds that catch | ~60% in my tight example and in both loose ones | useless |
| **Strong hooks caught** | **32%** real vs **23%** fake | real signal |
| Bundle echo, sounds only, ≥ 22 | 16% of real lines vs 5% fake | real signal |
| **Bundle echo + whole syllables (0.5), ≥ 26** | **21%** of real lines vs **6%** fake | best |

Why the plain ledger fails: Portuguese has 5 vowels and ~18 consonant sounds, and **R and S alone are
a third of all consonants**. Almost every sound comes back within a few lines by chance. What the ear
hears above chance is (a) a **rare** sound coming back and (b) a **bundle** of sounds coming back
together in a short stretch — exactly the user's example (*fala mano* → *fama não*: F, M, N, a, a).

Why the syllable bonus: without it, *malha ↔ falha* scored 16.5 — the shared vowel **a** is the most
common sound — and the tightest example verse showed no echo at all, against every ear. Rap is only
9 songs (123 blocks) in the corpus; its figures are in line with the rest (bundle echo real wins 72%,
the best group), but too few to tune for rap alone.

So the page keeps the ledger (it is the mechanic the user described, and following a thread is the
clearest way to *show* it) but **puts strong hooks and strong echoes forward** and says plainly that
it is a mirror, not a judge.

---

## 4. Decisions

| Chose | Instead of | Why |
|---|---|---|
| Read by sound (`som/engine.js`) | by letter | *c / qu / k* are one hook; *lh* is not *l*; *mano* ends in u. |
| Reuse `som/engine.js` | a new reader | CLAUDE.md: the phonetic engine is already copied five times. |
| Families d~dʒ, t~tʃ, r~rr | exact phonemes | *cidade* should catch the D of *dado*. |
| Weak final o/e = u/i, named o/e | sound only | The user writes "_a _a _a _o"; both readings should work. |
| Small words ignored | weighted low | Any *de* would catch D and E for free. |
| Catch only across lines | within the line too | Within the line it is alliteration: shown (light orange), pays nothing. |
| Strength from real lyrics | a hand-made list | The corpus says R/S are 16% each and LH 0.7%; no guessing. |
| Echo = best 4-syllable stretch vs previous 2 lines | whole lines / any distance | Calibration: window 4, look-back 2 separated best; longer windows add chance. |
| Threshold 26 | show every echo | p95 of fake lines is 26.6: below that, chance makes the same echoes. |
| New page | a 4th mode of `frase/` | Here you write many lines; there you search for one. |
| Suggestions on this page | in `frase/` | Only this page knows which hooks are live. The dictionary loads only when they are opened, so writing stays light. |
| Rhyme by vowels, hooks by consonants | hooks for both | Vowels are always caught (5 of them); the rhyme is what makes vowels matter. |
| −4 per syllable beyond 3 | no length cost | Long news words (*justificadores*, *profissionalismo*) topped the lists just by holding many consonants. |
| Exclude same root | allow | Suggesting *trabalhador* for a verse ending in *trabalhar* is repetition, not a new hook. |
| Summary for the last block | whole text | You are writing the last block; earlier blocks show their own summary inline. |

---

## 5. Caveats

- **Rhythm is not read.** Where each syllable lands on the beat is the other half of flow.
- **One pronunciation.** Som's choices apply: the S of *sexta* comes out "ch"; X is ambiguous
  (*táxi* → "tashi"); coda R is kept.
- **Calibrated on general lyrics** (MPB, sertanejo, pagode…), only 9 rap songs. It should be checked
  against verses the user considers tight and loose.
- Word repetition counts as an echo (it *is* a sound returning, but a trivial one).
- Hook names use simple letters (k for c/qu, ch, j, lh, nh); `r` covers both R sounds.
- Thresholds were tuned on this corpus; changing `som/engine.js` may shift them — rerun
  `calibrar.js` (it also prints the frequency table to compare with `FREQ`).

---

## 6. Next phases (planned, not built)

- ~~Phase 2 — suggestions~~ built 2026-12-15 (§2b). Possible next steps: an "opens at most 1 new"
  filter; the run-up stepper of `frase/`; suggestions for a line in the middle of the text (today they
  always follow the last line); vowel hooks for the free-order modes of `frase/`.
- **Phase 3 — links.** Send a line from `frase/` to the pad; words link to their rhymes in `exp/`.
- Ideas: a per-line "chance level" so the echo strength reads as "x times above chance"; a regional
  pronunciation switch; reading rhythm from syllable counts per line.

---

## 7. Picking it up again

```bash
node -e "
const G = require('./gancho/motor.js');
const r = G.analisar('Fala, mano, a fama não falha\nna manha, na malha, ninguém me atrapalha');
for (const L of r.linhas) console.log(L.txt, '| pega', L.pega.map(G.rotulo).join(' '),
  '| abre', L.abre.map(G.rotulo).join(' '), L.eco ? '| eco ↔ ' + (L.eco.com + 1) + ' ' + L.eco.bits.toFixed(1) : '');
console.log(r.blocos[0]);"
node gancho/calibrar.js        # frequencies + real-vs-fake numbers (~7 s)
```

Suggestions in Node — see §2b for the expected examples; the same index as `frase/` (this short filter keeps plurals, which the page drops):

```bash
node -e "
const fs = require('fs'), F = require('./frase/motor.js'), G = require('./gancho/motor.js');
const L = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(w => w.length > 1 && /^[a-zà-öø-ÿ]+(-[a-zà-öø-ÿ]+)*$/.test(w));
const conh = new Set(); for (const f of ['classes-comum.txt', 'classes-completo.txt', 'sentidos.txt'])
  for (const l of fs.readFileSync('dic/' + f, 'utf8').split('\n')) (l.split('\t')[1] || '').split(' ').forEach(w => w && conh.add(w));
const I = F.criarIndice(L('dic/palavras.txt'), L('dic/k-palavras.txt'), conh);
const ok = e => e.nivel === 1 && conh.has(e.w) && !e.w.includes('-');
const V = G.vivos(G.analisar('Fala, mano, a fama não falha'));
console.log(G.sugerirPalavras(V, I.lista.filter(e => e.t >= 0 && ok(e))).slice(0, 10).map(x => x.txt).join(' '));
const al = G.alvoRima(F, V); console.log(G.sugerirFins(F, I, V, al, ok).slice(0, 10).map(x => x.txt).join(' '));"
```

Regression checks (2026-12-12; suggestions 2026-12-15):
- `Ex. amarrado`: 10 of 16 hooks, strong 2 of 3, echoes on lines 2, 3, 4 (28.4 · 26.5 · 27.4).
- `Ex. solto`: 12 of 19, strong 0 of 4, no echo.
- *Fala, mano* opens f a l m n o; *na fama não falha* then catches f a m n o and opens lh.
- Browser at 390 px: no horizontal scroll, no console errors.
- Suggestions (browser): dictionary ~2 s; inserting a word goes to the cursor; inserting a line
  appends it and the rhyme then follows the new last line; 🎲 gives 6 lines; Sentido filter works.

Open question for the user: paste two or three verses you consider tight and one you find loose —
if the page disagrees with your ear, that's the next calibration.

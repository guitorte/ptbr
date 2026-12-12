# frase/ — phrase search by vowels

Type a line, get other lines that **sound like it** — the multisyllabic, cross-word rhyme of
rap and pagode, where consonants are free and the vowels carry the echo.

> `caminho certo` → *amigo verbo · palito reto · pai no templo · sozinho feito · carinho feito*

- **Online:** <https://guitorte.github.io/ptbr/frase/> (GitHub Pages, deployed from `main`)
- **Locally:** `python -m http.server 8000` in the repo root, then <http://localhost:8000/frase/>
- **Files:** `frase/index.html` (page), `frase/motor.js` (engine, runs in the browser and in Node),
  `../vogais.js` (vowel skeleton and costs, shared with `exp/`), `../som/engine.js`
  (syllables and stress, shared with `som/` and `substantivos/`).

This file is the full record of the experiment: how to use the page, how it works, how it was
built and why it is the way it is. `CLAUDE.md` has a short summary that points here.

---

## 1. Using the page

### The screen, top to bottom

| Part | What it does |
|---|---|
| **Search box** | A phrase (`caminho certo`, `na sombra do azul`) or only vowels with the stressed ones in capitals (`a I o E o`). ✕ clears. |
| **Chain** | The phrase split into syllables, each with its vowel sound underneath. Capitals = stressed. Shaded = the **embalo** (run-up), outlined = the **fim** (ending). In *Paleta* everything is shaded. |
| **Embalo − n +** | How many syllables before the ending count. Default: back to the previous stress (`ca·MI·nho CER·to` → `MI·nho`, n = 2). `+` reaches further back (`ca·MI·nho`, n = 3). Hidden in *Paleta*. |
| **Comuns · Eco · Sorteio** | List order. *Comuns*: most frequent words first. *Eco*: words whose consonants look most like the original first. *Sorteio*: shuffled, but common words tend to come first. |
| **🎲 Versos** | Twelve random lines, drawn mostly from common words, no word repeated across the twelve. Tap one to open it in the columns. |
| **raras** | Also show rare words (plant names, archaisms, news-text junk). Off by default. |
| **Na ordem · Embalo livre · Paleta** | How the vowels must match — see the three modes below. |
| **ditongo = 2 vogais** | Only in the two free modes. On (default): `pai` counts as a + i, `não` as a + u. Off: the glide doesn't count (`pai` = a). |
| **① column** | *Fim* (ending word) — or *Palavra* (first word) in *Paleta*. Each column has its own **Classe** and **Sentido** filters. |
| **② column** | *Embalo* (run-up) — or *Completa* in *Paleta*. In the free modes the words you pick appear as dark chips above the list; tap a chip to remove it (and the ones after it). |
| **Bottom bar** | The assembled line. Each word links to its rhymes in `exp/`. **Copiar**, **☆ Guardar** (saved in this browser), **Guardados** (list, copy all, delete). `↔` after a line means the word order is yours to arrange. |

### The three modes

**Na ordem** (the original, default). The ending must land on the **same stressed vowel**
(nasal counts as close to oral: *templo* serves *certo*), and the vowels before it must come
**in the same order**, by similarity. Pick an ending in ①, then a run-up in ②.

```
caminho certo   a·I·o·E·o
① verbo  → ② amigo            = amigo verbo
① templo → ② pai no           = pai no templo
```

**Embalo livre** (free run-up). The ending is exactly as strict as above. Before it, the
**same vowels in any order**. Pick the ending in ①; ② shows words whose vowels fit in what is
still missing — *Completa* closes the count, *Cabe — sobra vogal* leaves some vowels for
another word (`+a·o` shows what would be left). Keep tapping until ② says *completo*.

```
na sombra do azul        embalo õ·a·o·a  →  a·a·o·o (any order) + ending on U
① luz  → ② advogado                     = advogado luz
① luz  → ② da (+a·o·o) → ② acordo       = da acordo luz
```

**Paleta** (palette). No fixed ending: only the **set of vowels of the whole phrase**
counts. ① lists words that can *start* the line (words that alone use every vowel come last);
② completes it. The order of the words is up to you.

```
na sombra do azul        a·a·a·o·o·u
① para → ② computador                 = para computador
🎲 → maracujá todos · lojas acabou · barulho passado · quatro local dar
```

### Tips

- **Sentido** filters are the strongest lever for striking lines: run-up = *Pessoas*, ending
  = *Objetos* or *Lugares* gave *vigário berço*, *mártir botecos*, *detetive colchão*.
- Read the free-mode results **aloud next to the original**. *Embalo livre* keeps the echo
  (the ending lands where the ear expects it); *Paleta* gives the line's vowel **colour**, not
  an audible echo — use it for texture and for unexpected word pairs.
- Links keep the state: `#frase=caminho%20certo&n=3`, plus `&v=livre` or `&v=paleta`, plus
  `&d=1` when *ditongo* is off.
- In `exp/`, typing two words in the search box shows **Buscar como frase →**, which opens
  this page with that phrase.

---

## 2. How it works

### The two halves of a line

The engine splits the target phrase at its **last stressed syllable**:

- **fim** (ending) = from the last stressed vowel to the end. `CER·to` → e·o; `a·ZUL` → u.
- **embalo** (run-up) = the vowels before it, by default back to the previous stress.

The rule, taken from the user's own example lines (see §3): **strict at the end, loose at
the start**. The ear needs the ending to land exactly; the run-up only needs to be close.

### Vowels as sounds

Every word is turned into a vowel skeleton by `calcEsqVogal` (`vogais.js`, the same code as
VOG mode in `exp/`): one symbol per vowel sound — `a e i o u`, nasals `ã ẽ ĩ õ ũ`, diphthong
glides `ɪ ʊ` (`pai` → aⁱ, `mão` → ãᵘ). Substitution costs (`vogSub`): e~i and o~u are cheap,
a~i expensive, nasal vs oral +0.15. Vowels count as sounds, not syllables: `pai` (aⁱ) covers
`ca·MI`.

### Na ordem (`finais`, `embalos`)

- ① candidates: same stressed vowel (oral base), ending similarity ≥ 0.72; the word's own
  pretonic vowels cover the tail of the run-up (`con·CRE·to` covers the o).
- ② candidates: one word whose skeleton, with its extra leading vowels free (`mal·DI·to`
  serves i·o), is ≥ 0.8 similar to what is left; or an oxytone/monosyllable plus one small
  unstressed word (`pai no`, `não pra`).
- Bands: *Iguais* ≥ 0.97, *Perto* ≥ 0.86, *Soltas* below.

### Free modes (`contar`, `finaisLivre`, `completar`)

- A word's vowels become a **count** `[a, e, i, o, u]`: nasal → oral, glides → i/u (or
  dropped, with *ditongo* off).
- *Embalo livre*: ① = same strict ending test as above, plus the ending word's pretonic
  vowels must fit in the run-up's count. What remains is filled in ② by words whose count
  fits (`cabe`).
- *Paleta*: the target is the count of the whole phrase; ① and ② both use `completar`.
- Anti-clutter rules in ②: at most **one stressed monosyllable** (*só, mar, nós* fit almost
  anything) and **one small unstressed word** (*na, do, pra*) per line; from the third run-up
  word on, only words that close the count. Small unstressed words are listed after full
  words, and never drawn by 🎲.

### Vocabulary and tiers

`dic/palavras.txt` ∪ `dic/k-palavras.txt` = ~164k words, each with a tier:

| Tier | What | Shown |
|---|---|---|
| 1 — common | in `k-palavras.txt` (news-text frequency list) | always |
| 2 — known | has a PortiLexicon word class or a meaning in the user's `sentidos` | always |
| 3 — rare | neither; **also** short (≤ 4 letters) common-list words with no class: *du, art, mto, naum, depo, voce, in, of* | only with *raras* |

Order *Comuns* uses the position in `k-palavras.txt` (it is frequency-ordered: *de* is line
83, *saudade* line 6,811).

### Random lines (🎲)

A uniform draw gave mostly obscure words (there are ~4 rare words per known one:
*broadcasting godero*, *parlapatear escorrego*). The draw now sorts candidates by tier and
frequency and takes index `n·rand³`, restricted to tier 1 when it has at least 8 candidates,
and never repeats a full word within one batch of twelve.

---

## 3. How it was built (2026-12-04 → 2026-12-12)

The conversation that produced this page, in order — enough to pick the thread back up.

1. **Browsing without a keyword (`exp/`).** The user wanted "all words starting with *n* and
   ending in *s* or *o*", with no anchor word. That already worked with an empty box, but
   erasing the word with backspace left the old anchor silently ranking the results — only ✕
   released it. Fixed: an empty box now calls `clearAlvo()` (PR #45).
2. **Negative filters — parked.** The user started describing "exclude some letters in some
   positions" (a *doesn't start with / doesn't end with* filter), then put it **on standby**
   ("não sei bem o que eu quero"). Note: *Sem estas letras ou sílabas* already excludes letters
   anywhere in the word. Not built.
3. **Wordplay document.** The user shared a list of repetition-based wordplay (alliteration,
   assonance, consonance, rhyme, homoeoteleuton, reduplication, multisyllabic rhyme, vowel
   chains in rap…). Mapping it against the project: single-word devices were covered
   (Rima/CONS/VOG modes, Início/Terminação filters, filters that stack); the biggest gap was
   **rhyme across word boundaries** (*broken promise / open comment*), the rap staple.
4. **Sketch and where it lives.** Decided: same repo, **separate page** (see §4). Prototype
   on the real dictionary: `novos tempos` → *todos dentro*, *foi momento*; `coração partido`
   → *estão partidos*, *não amigos*. Lessons: a whole long line almost never matches (default
   to the last two stresses), pairs are raw material not grammar, the news vocabulary leaks in.
5. **The user's own answers for `caminho certo`:** *palito reto, pari concreto, maldito lerdo,
   amigo verbo, assim modesto, já sim concreto, pai no templo, vai correndo*. The first
   exact-match prototype found **one** of the eight. What the list taught: nasal ≈ oral for
   the ear; vowels count, not syllables (*pai* covers *ca·MI*); strict end, loose start;
   three-word lines are normal; the default word list was too small (*palito, pari, lerdo* are
   only in `palavras.txt`). The engine was rebuilt on graded similarity from VOG mode, and now
   scores all eight 0.75–1.0.
6. **Built and shipped** `frase/` + `vogais.js` (PR #45, merged; live on GitHub Pages).
7. **"Vowel-only matching: bizarre or interesting?"** Measured: a uniform draw is mostly
   bizarre; a frequency-weighted draw gives roughly a third usable lines; adding *Sentido*
   filters per column gives the best ones. Hence the weighted 🎲 and the per-column filters.
8. **Same vowels, any order.** The user asked for `na sombra do azul` (a o a o a u) to allow
   `o a a u o a`, `u a a o a o`… Two readings were simulated side by side — **A, palette**
   (everything free) and **B, fixed ending** (only the run-up free). Read aloud, B keeps the
   echo, A gives colour and odd pairs. The user found both interesting → both built as
   *Paleta* and *Embalo livre* (2026-12-12).

---

## 4. Decisions (why X and not Y)

| Decision | Instead of | Why |
|---|---|---|
| Separate page `frase/` in the same repo | A 4th mode in `exp/`; a separate repo | `exp/` is built around one anchor word and one ranked list (bands, category chips, lock bar) — none of it means anything for pairs, and its top bar already lost a button to clutter. A separate repo would add yet another engine copy. |
| Share `vogais.js` and `som/engine.js` | Copy the engine into the page | The phonetic engine is already duplicated in 5 places (see `CLAUDE.md`). VOG mode's vowel code moved out of `exp/` into `vogais.js`; `exp/` results were checked identical before/after (Rima, CONS, VOG on several anchors). |
| Strict ending, loose run-up | Equal weight along the chain | The user's eight lines all land exactly on **E**·o and vary freely before it. |
| Graded similarity | Exact vowel-key lookup | The exact prototype found 1 of the user's 8 lines; graded finds all 8. |
| Nasal ≈ oral (cost +0.15) | Nasal ≠ oral | *sim* ≈ *mi*, *con* ≈ *o*, *tem* ≈ *cer* in the user's list. |
| Default run-up = back to the previous stress | The whole phrase | Whole long lines (`tudo que eu quero`) found nothing; line endings always find something. |
| `pra` as the filler for the *a* sound | `na` / `da` | `na`/`da` need a feminine word next: *cartão na filho*. `no` → `nos` before a plural ending. The filler `e` (= i) was dropped: *está e concreto*. |
| Weighted 🎲 (`n·rand³`, tier 1 first) | Uniform draw | Uniform = mostly obscure words. |
| Short unclassified common words → rare | All unclassified common words → rare | The broad rule hid 3,162 words including *comigo, conosco, dentre, e-mail, bem-estar*; the ≤ 4-letter rule hides 276, almost all junk. |
| Both free modes, as modes of one page | Only B | The user found both interesting; they share the two-column layout. |
| Diphthong = 2 vowels by default, with a switch | Glide ignored | Matches `exp/`'s *Vogais em qualquer ordem* filter (*pai* = a·i). The user didn't choose; the switch lets them compare. |
| In free modes, no small unstressed words in 🎲 | Treat them like any word | Loose *na, do, nas, um* agree with nothing in free order: *nas luz bacilo*. They stay in the lists, after the full words. |

---

## 5. Caveats and known problems

- **News vocabulary.** `k-palavras.txt` comes from news text: *governo, prefeito,
  administração* rank high, and some junk is long enough to pass the tier rule (*tambèm,
  spambots, crack, mamma, gaucho*).
- **Run-ups of one word (+ a small word) in *Na ordem*.** Long run-ups (`saudade de você`)
  fill with long `-mente` adverbs. The free modes allow up to three run-up words.
- **Grammar is not checked.** Pairs like *todos tempo*, *crianças isso* are raw material.
- **Open vs closed é/ê, ó/ô** are not distinguished (same limit as VOG mode): *certo* = *cerco*.
- ***Paleta* ignores stress entirely**, so it is not an audible echo of the original — by design.
- **Diphthong counting is a judgement call** — *não* = a + u may not match every ear; that is
  what the *ditongo* switch is for.
- **Loading:** ~2 MB of word lists and ~1.5–2 s of indexing on each visit (the browser
  usually caches the files).
- **Saved lines live in the browser** (`localStorage['frase-guardados']`), per device.

---

## 6. Ideas not built yet

- Negative filters in `exp/` (*doesn't start with / doesn't end with*) — parked by the user.
- Two-word run-ups in *Na ordem* (`já sim concreto` needs them).
- Push up words that appear in the 474-song corpus, to counter the news vocabulary.
- Stress-aware *Paleta* (keep the number or position of stressed vowels).
- *Sentido* chips with counts, like `exp/`.

---

## 7. Picking it up again (for a future session)

- Read this file, then `frase/motor.js` (well commented, ~380 lines) and the script block of
  `frase/index.html`.
- The engine runs in Node, so it can be tested without a browser:

  ```js
  // node, from the repo root
  const F = require('./frase/motor.js'), fs = require('fs');
  const L = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).map(s => s.trim());
  const ok = w => /^[a-zà-öø-ÿ]+(-[a-zà-öø-ÿ]+)*$/.test(w) && w.length > 1;
  const conh = new Set();
  for (const f of ['dic/classes-comum.txt', 'dic/classes-completo.txt', 'dic/sentidos.txt'])
    for (const l of L(f)) { const t = l.split('\t')[1]; if (t) t.split(' ').forEach(w => conh.add(w)); }
  const I = F.criarIndice(L('dic/palavras.txt').filter(ok), L('dic/k-palavras.txt').filter(ok), conh);
  const A = F.alvo('caminho certo'), P = F.partes(A, 3);
  F.notaVerso(I, P, 'pai no templo');                       // score a hand-written line
  F.ordenar(F.finais(I, P, {}), 'comum').slice(0, 10);      // ① in "Na ordem"
  F.finaisLivre(I, P, {});                                   // ① in "Embalo livre"
  F.completar(I, F.contagemAlvo(A, P, 'paleta', true), {}); // ① in "Paleta"
  ```

- Regression checks used so far: the user's eight `caminho certo` lines must keep scoring as
  matches (`notaVerso`); `exp/` must give identical results after any change to `vogais.js`
  (compare old and new pages in Playwright on Rima, CONS and VOG); the page must fit a
  390 px-wide screen with no console errors.

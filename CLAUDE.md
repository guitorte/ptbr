# CLAUDE.md — ptbr project context

## What this project is

A browser-based Portuguese rhyme and lyric tool. Users type a word and get ranked rhymes, near-rhymes, and assonances — or, in the stress-free **Consoantes** and **Vogais** modes, words with similar consonant or vowel skeletons. A secondary **ESQ mode** searches a corpus of 474 real song lyrics for stanzas sharing the same rhyme profile, and clicking a result opens the full song with the matching stanza highlighted.

> **What the project is aiming at lives in `docs/VISAO.md`** (started 2026-12-19, written in parts with
> the user): the aim, the ladder of scales, the moments when the tool is needed and what is needed then.
> It informs changes without binding them. Read it before proposing a new feature or a big change, and
> add to it when the user settles another part.

> **ESQ mode has no entry point in the UI.** Its button (`btn-corpus`) was removed in commit `550fc85` (2026-06-28) to declutter the top bar; the code and its listeners are still there, null-guarded. Restoring it means adding the button back — don't assume users can reach it today.

---

## File map

| File | Role |
|------|------|
| `docs/VISAO.md` | **The project's foundations** (2026-12-19): aim, ladder of scales, moments of need, open questions, folder proposal on hold. A compass, not a rulebook |
| `exp/index.html` | Entire app — phonetic engine, scoring, UI, corpus, lyrics panel (~4,160 lines, self-contained) |
| `phonetic-engine.js` | IPA consonant distance table (Chomsky & Halle features). Dual-mode: `window.PhoneticEngine` in the browser, `module.exports` in Node. Loaded by `exp/index.html` and `som/` (page + worker) via `../phonetic-engine.js` — the Node CLIs do *not* require it |
| `vogais.js` | **Shared vowel skeleton and distances** (2026-12-06): `calcEsqVogal`, `vogSub` (vowel substitution cost), `distEsq`, `simEsq`. Moved out of `exp/index.html` (VOG mode) so `frase/` uses the same code. Dual-mode: `window.Vogais` / `module.exports`. Loaded by `exp/index.html` (which keeps thin `distEsq`/`simEsq` wrappers defaulting to its consonant cost `_esqSub`) and by `frase/`. One copy — don't paste it back into a page |
| `frase/` | **Phrase search by vowels** (2026-12-06): `caminho certo` → amigo verbo, palito reto, pai no templo. `motor.js` (dual-mode `Frase`, testable in Node) + `index.html`. Three modes since 2026-12-12 (Na ordem / Embalo livre / Paleta). **`frase/README.md` is the full record** — usage, algorithms, decisions, caveats, how to resume. See *Phrase search* |
| `gancho/` | **Hook ledger for flow** (2026-12-12): write a verse, see which sounds *catch* an earlier hook (green) and which *open* one (orange), chips per sound (caught / in the air / dropped), strong echoes between lines. `motor.js` (dual-mode `Gancho`, testable in Node, reads by sound with `som/engine.js`), `index.html`, `calibrar.js` (real-vs-fake calibration on the lyrics corpus). 💡 suggestions (2026-12-15) reuse `frase/motor.js`. **`gancho/README.md` is the full record.** See *Hook ledger* |
| `en/` | **English rhymes** (2027-01-01): `index.html` + `worker.js` = a page with a dictionary (words: rhymes, consonants, vowels, filters; phrases: sound and fluency scores). **Live at `guitorte.github.io/ptbr/en/`**, not linked from the app. Data: `en/dados/palavras.json` + `pares.json` (built by `preparar.py` + `empacotar.js`; credits and licences in `LICENCAS.txt`, keep it beside them). `motor.js` + `frases.js` = engine, dual-mode, read by CMUdict pronunciation. `avaliacoes.tsv` = the **user's ratings** (never overwrite; add rows), checked by `testar.js`. **`en/README.md` is the full record of the tool, `en/SESSAO.md` of how it came about** |
| `build-corpus.js` | CLI: `upload/letras_final.json` → `dic/corpus-schemes.json` |
| `rhyme-extract.js` | CLI: extract rhyme schemes from individual songs, with `--genre/--artist/--song/--index` flags |
| `build-classes.js` | CLI: `node build-classes.js <PortiLexicon-UD clone>` → `dic/classes-comum.txt` + `dic/classes-completo.txt`. Re-run after changing either word list |
| `dic/classes-comum.txt`, `dic/classes-completo.txt` | Word classes from PortiLexicon-UD (MIT, `dic/PORTILEXICON-LICENSE`): one line per class combination, `<codes>\t<word> <word> …`, codes `s a v d o`. `-comum` = default base, `k-palavras` + `acrescimos.txt` (42,012 of 48,298 words); `-completo` = rest of `palavras.txt` (40,877 of 115,848), loaded only with `?dic=completo` |
| `build-sentidos.js` | CLI: `node build-sentidos.js` → `dic/sentidos.txt` from `dic/substantivos-sentidos.csv`. Re-run after editing the CSV |
| `build-desgaste.js` | CLI: `node build-desgaste.js` → `dic/desgaste.txt` (`--resumo` prints the commonest pairs instead). Re-run after changing the lyrics or `som/engine.js`. See *Use in lyrics* |
| `dic/desgaste.txt` | Generated (2027-01-01): in how many songs each word ends a line, each ending appears, and each pair rhymes. Counts only, no lyric text; 94 KB |
| `dic/substantivos-sentidos.csv` | **The user's own semantic classification** of the nouns (`Palavra, Seção, Categoria, Observação`; 27,426 rows: 13,562 of the user's + 12,988 `sugestão Gemini` + 876 `sugestão Claude` of 2026-12-19). Source of truth for the meaning filter — edit this, not `sentidos.txt`. Section 5 ("Ruídos": 2,354 adjectives/participles, 317 verbs/pronouns, 86 typos) is ignored by the build. 553 rows (2026-11-23) were classified by Claude, following the user's own choices for similar words, and say `sugestão Claude` in *Observação* — nouns the user's first pass had skipped. 12,988 rows (2026-12-16) say `sugestão Gemini`: the nouns among the words added to the base (`dic/acrescimos.txt`), one row per category Gemini gave, inserted in alphabetical position (accent-folded, hyphen ignored — the file's own order); the 10 words the user had already classified kept the user's rows. 876 rows (2026-12-19, `sugestão Claude`) closed the list of nouns without any row: 872 words from `dic/triagem/filtro-verbal/substantivos-revisados.tsv` — 166 got a meaning (125 Pessoas), 706 went to section 5 (636 adj, 62 vrb, 8 err); 4 have both (`comes`, `pacas`, `pulsar`, `venera`). Add new rows by inserting lines, never by rewriting the file, so the user's own lines stay byte-identical |
| `dic/sentidos.txt` | Generated: one line per category, `<code>\t<word> <word> …` (codes `pes lug obj ser aca con doe tem fic ins rel`); 23,041 words, 226 KB |
| `dic/palavras.txt` | Full dictionary: 145,744 Portuguese words, one per line (1.5 MB). **Not the app's default base any more** — `exp/` uses it only with `?dic=completo`; `som/` still uses it |
| `dic/corpus-schemes.json` | 474 songs × deduplicated stanzas in compact `{a,t,g,s[]}` format (139 KB) |
| `upload/letras_final.json` | 478 song lyrics with full text (`{artista, titulo, letra, genero, fonte}`) — lazy-loaded in-browser on first card click |
| `som/` | **Som** — mobile-first "navegue semelhanças": one engine, four zoom levels (palavra `degustar`, fim `-bula` / início `ge-`, sílaba `ge`, som `t`). `engine.js` (G2P + weighted distances, dual-mode, testable in Node), `worker.js` (indexes `dic/palavras.txt` off the UI thread), `index.html` (UI). Loads `../phonetic-engine.js` |
| `subs/index.html` | **Read-only browser of `dic/substantivos-sentidos.csv`** (2026-11-28; folder renamed from `substantivos/` on 2026-12-20, so old `…/substantivos/` links no longer work): sections → categories with counts, each category's words by initial letter, search by início/contém/fim (accent- and cedilla-insensitive), filters *Sugestões Claude* and *Sugestões Gemini* (rows whose Observação says so), *Em 2+ categorias* and **Número de sílabas** (= ≤ ≥ and − value +, like `exp/`; 2026-11-28), word sheet with the syllable split, every category + note and a link to `../exp/index.html#molde=`. Syllables come from **`../som/engine.js`** loaded as a script (`window.Som.silabificar`, hyphenated words counted part by part) — it reuses that copy of the engine instead of adding a sixth, so an engine fix in `som/engine.js` reaches this page too; if the script fails, the syllable row hides and the rest works. The page's own script is wrapped in `{ }` so engine.js's globals can't clash with it. Reads the CSV itself — no build step, so it always shows the current classification. Hash = the open category, plain (`#pessoas`, `#doencas`), so links can be sent and back works. Also runs standalone (published as a claude.ai page with the CSV, and now `engine.js`, beside it): it tries `./substantivos-sentidos.csv` first, then `../dic/`, and "Buscar rimas" points to the GitHub Pages app when it is not inside the repo. Follows the viewer's `data-theme` as well as the system theme. Self-contained, same colours as `exp/` |
| `notas.html` | **"Travado"** (2026-12-19): the user's spoken fragments on writing lyrics and being stuck (19 blocks, a bold title over each), cleaned only of verbal tics, made to send to a friend. Standalone, system font, not linked from the app. Live at `guitorte.github.io/ptbr/notas.html`. The same material, with the analysis, is in `docs/VISAO.md` |
| `song-analysis.html` | Standalone page "Eco Sonoro" — phonetic analysis of a full lyric. **Carries its own inlined copy of the phonetic engine** |
| `expv2/index.html` | **Trial copy of `exp/index.html`** (2026-12-25): same engine, search and filters, but the words are shown as **running text** (comma-separated paragraphs, one per band, or per initial letter when there is no anchor), after `pescar/` (branch `pescar-palavras`, PR #55). Only the drawing differs: `_palavraEl`, `_secaoDe`, `renderChunk`, `_setupObserver`, `_renderFavGrid`, one delegated long-press per list. Syllables start off (SÍL turns them on); no rhyme tag per word. Its own localStorage keys (`expv2-favs`, `-extras`, `-hist`, `-filtros-fixos`), seeded once from `exp/`'s, so nothing done there changes `exp/`. Not linked from the app. It is a full copy: a fix in `exp/` doesn't reach it — `diff exp/index.html expv2/index.html` shows what is really different |
| `exp/v02.html` | Older standalone prototype ("Vocalis"), own inlined engine — historical, not wired to anything |
| `exp/index.backup.html` | Pre-refactor snapshot of `exp/index.html` — historical |
| `backup/` | Timestamped snapshots of `exp/` taken before risky engine changes |
| `dic/k-palavras.txt` | Common-word list (~52k lines: inflected forms, but also punctuation, names, acronyms). **The app's default dictionary** (`DIC_BASE = 'comum'`): `_listaBaseComum` keeps only lowercase, letters-only entries of 2+ chars, minus clipping debris → **31,074 words**, plus `dic/acrescimos.txt` → **48,298**. Also `PALAVRAS_COMUNS`. See *Dictionary base* |
| `dic/acrescimos.txt` | **Words added to the default base** (2026-12-16): 17,224 words of `palavras.txt` that weren't in it, triaged by usage (subtitle frequencies, `wordfreq`, the lyrics corpus — piles *ouro*/*prata*) and classified by Gemini with the project's codes; `err` and `?` left out. One word per line, `#` lines ignored. Loaded by `exp/` in the default base and by `build-classes.js`. See *Dictionary base* |
| `dic/so-no-completo.txt` | The 133,072 words of `palavras.txt` missing from the default base before the additions — the triage's starting point |
| `dic/triagem/gemini.tsv`, `dic/triagem/fora.tsv` | Record of the triage: Gemini's code(s) for every word classified so far (`palavra\tcódigo[ código]`, alphabetical, the codes in the header), and the 83 words left out (`err` = typo/fragment, `?` = unknown). The frequency ranking itself stays out of the repo (CC BY-SA sources) |
| `dic/triagem/filtro-verbal/` | **Verb lists and grammar filter** (2026-12-19), not loaded by the app: what the Verbo filter shows, the infinitives, the 23,404 base words not in the CSV (872 of them nouns), those words split into piles by a conjugation-based deduction (`conjuga.py`, `filtro_verbal.py` rebuilds everything), a revision of 2,890 labels (`substantivos-revisados.tsv`), a 2nd step that splits the adjective-only words of the non-verbal pile (`filtro_adjetivos.py`), and `camadas-verbais.md`: how much each layer of the conjugation (vós, tu, each tense) weighs and the open question of which verb forms the dictionary should hold. Its `README.md` is the record — only the revision's 872 words went into the CSV (2026-12-19); the filter piles did not |
| `dic/lexico.txt`, `letras/001.txt`, `upload/001` | **Not used by anything.** `lexico.txt` is a byte-identical copy of `palavras.txt`; the other two are 1-byte placeholder files |

---

## Key functions in exp/index.html

| Function | What it does |
|----------|-------------|
| `silabificar(word)` | Splits word into syllables using Portuguese rules |
| `identificarTonica(silabas, palavra)` | Returns index of the stressed syllable — see *Stress assignment* below |
| `extrairRima(silabas, tonicaIndex)` | Returns string from tonic vowel to end (`pas-TEL` → `el`). Takes the syllable array + stress index, **not** the word — the `u` of `qu`/`gu` + vowel is skipped (`al-GUÉM` → `ém`, `QUE-ro` → `ero`) |
| `idxNucleo(sil)` / `semGlideQU(s)` | Nucleus index of a syllable / strip the glide `u` of `qu`/`gu` + vowel. Every vowel-reading field (`onsetTonico`, `vogalTonica`, `vogaisRima`, `espinhaVocal`, `vogAntes/Depois`) goes through them, so `QUE-ro` has onset `qu`, stressed vowel `e` |
| `perfilFonetico(word)` | Returns full phonetic profile. Real field names: `{palavra, silabas, tonicaIndex, numSilabas, acentuacao, rimaPerfeita, vogaisRima, onsetTonico, vogalTonica, espinhaVocal, espinhaConsonantal, esq, esqV, assConsonantal, consAntes, vogAntes, consDepois, vogDepois, grafAntes, grafDepois, tracosCoda, familiaCluster, coda, classe, freq}` — note `palavra`/`silabas`, **not** `p`/`sil` |
| `calcScore(a, b)` | Multi-criteria score comparing two phonetic profiles |
| `processarBusca()` | Main search: scores all dictionary words against `alvoAtual`, applies filters |
| `renderCorpus(results)` | Renders ESQ mode corpus cards |
| `buscarCorpus(alvo)` | Finds corpus stanzas matching a phonetic profile |
| `abrirLetra(r)` | Lazy-loads full lyrics, highlights matching stanza, shows lyrics panel |
| `fecharLetra()` | Returns to corpus view, restores scroll position |
| `toggleCorpusMode()` | Switches between rhyme-finder and ESQ corpus views |
| `calcEsqueleto(word)` | Phonetic consonant skeleton `{s, l, g, gs, leg}`: IPA symbols (`metade` → `mtd`, `gente` → `ʒŋt`), base letter of each consonant (`casa` → s `z` / l `s`), per-consonant gap cost (coda cheaper, coda nasal/`l` cheapest), readable legend `m·t·d`. A vowel-less input (`dt`) is read as the skeleton itself |
| `consQualquerOrdem(W, Q, tol)` | Filter *Consoantes em qualquer ordem* (`FILTROS_CONTEM.consLivre` / `toleranciaLivre`): every consonant of `Q` needs its own partner in `W` (bipartite matching, so `tt` needs two t's), any order/position. A pair matches by sound **or** letter (`s` → casa, cidade; `g` → gato, gente). Tol 1 = voicing pairs, tol 2 = + m/n, nh/n, liquids (r/l, lh/l). This is the **Contém** mode; `consLivreModo` adds the other two (see *Text filters*) |
| `consLivreModo(W, Q, tol, modo)` / `vogLivreModo(w, q, modo)` | The three counting modes of the two any-order filters (`MODO_LIVRE`): `'exatas'`, `'repete'`, `'contem'`. Vowels are compared as plain strings from `espinhaVocal` (`_vogaisDe`). See *Text filters* |
| `_regexGrafia(itens, âncora, normaliza)` | Spelling patterns with `*` = one letter, for Início/Terminação exata (anchored `^`/`$`) and the Com/Sem estas letras fields (unanchored, accent-folded) |
| `consCategoria(W, A)` | Skeleton category (works on `esq` and `esqV` alike); in CONS mode: consonant category for the second chip row (`#cat-grid`, filter `FILTRO_CAT`, result field `catCons`): `'mesmas'` = exactly the anchor's consonants in any order (`metade` → método, ditame); a symbol `X` = exactly the anchor's minus `X` ("sem m" → tudo, dote, adote). Strict: no leftover consonant, not even a coda nasal, so substitutions (`batido`, `entada`) stay in the bands. Category words bypass `CONS_PISO` |
| `calcScoreCons(item, alvo)` | CONS-mode score: weighted edit distance between skeletons (`distEsq`/`simEsq`, substitution cost from `phonetic-engine.js`, edge gaps ×0.6), mapped onto the same 160/130/100/60 bands; vowel sequence is only a ≤15-pt tiebreak |
| `calcEsqVogal(silabas)` | *(lives in `../vogais.js`, aliased in `exp/`)* Vowel skeleton, same shape as `calcEsqueleto` (`{s, l, g, gs, leg}`): one symbol per vowel sound — `a e i o u`, nasals `ã ẽ ĩ õ ũ` (tilde or coda m/n: `gente` → `ẽ·e`), diphthong glides `ɪ ʊ` with a cheaper gap (`peito` → `eⁱ·o`, `mão` → `ãᵘ`, `quase` → `ᵘa·e`); silent `u` of que/gui dropped; é = ê = e. Uses the syllable split only to tell diphthong from hiatus — stress is not consulted. Stored as `esqV` on every profile |
| `calcScoreVog(item, alvo)` | VOG-mode score: `simEsq` over `esqV` with `_vogSub` costs (e~i, o~u 0.3; a~e 0.5; e~o 0.6; a~i 0.8; nasality +0.15), baseline `VOG_BASE_SIM` 0.45, same bands. Consonant-skeleton similarity adds at most +9 (ordering only) |
| `setModo('rima'｜'cons'｜'vog')` | Three-way selector under the search box (`#modo-seg`, state `modoBusca`). `cons`/`vog` swap rhyme scoring for skeleton scoring and ignore stress entirely; all filters still apply. `_esqK()` returns which skeleton field (`esq`/`esqV`) the current mode compares |

---

## CONS mode (busca sem tônica)

Answers "what *sounds* built like this word, whatever its stress?" — `metade` →
`método`, `metido`, `matado`, `medida`. Typing a bare skeleton (`dt`, `mtd`)
searches by skeleton directly (`dt` → `dote`, `dito`, `dieta`).

- Lives only in `exp/index.html`; it does **not** touch `silabificar` /
  `identificarTonica`, so there is nothing to sync with the other engine copies
  and no corpus rebuild.
- Bands are relabelled (Iguais / Quase / Próximas / Parciais — short on purpose,
  three chips must fit a phone row); results below 60 are dropped (`CONS_PISO`)
  unless they belong to a category, which keeps them as Distantes / Vagas.
- Second chip row answers "where is `adote` when I type `metade`?": **mesmas
  m·t·d · sem m · sem t · sem d**. Band row and category row combine (AND) and
  each row's counts already reflect the other's selection. Hidden for A∩B and
  for anchors with a single consonant.
- Hash: `#molde=metade&modo=cons`.
- Calibration: from `metade`, ~43 words share the exact skeleton, ~13k pass the
  floor. Two-consonant partials (`adoto`, `tudo`) land in *Parcial* — real
  3-consonant neighbours (`abatido` b·t·d) are genuinely closer.

---

## VOG mode (só vogais, sem tônica)

The mirror image of CONS: compares only the vowel-sound sequence. `metade`
(e·a·e) → mênade, desate, beldade, debate; then nasal variants (embate ẽ·a·e),
then neighbours. Typing only vowels searches the pattern itself (`eae`, `oao`).

- Same machinery as CONS (`distEsq`/`simEsq` take the substitution-cost function
  as a parameter; `consCategoria` and the category chip row are shared):
  **mesmas e·a·e · sem e · sem a**.
- Like CONS, lives only in `exp/index.html` and changes nothing in
  `silabificar`/`identificarTonica` — no other engine copy to sync, no corpus rebuild.
- Known limit: open vs closed e/o (é/ê, ó/ô) are not distinguished, because
  unaccented spelling doesn't say which one a vowel is.
- Calibration: from `metade`, 169 words share the exact sequence, ~13k pass the floor.
- Hash: `#molde=metade&modo=vog`.

---

## Phrase search (`frase/`)

Answers "what *line* sounds like this one?" — rap/pagode multisyllabic rhyme, consonants free.
Built from the user's own examples for `caminho certo` (palito reto, pari concreto, maldito lerdo,
amigo verbo, assim modesto, já sim concreto, pai no templo, vai correndo), which showed the rule:
**strict at the end, loose at the start**.

- **Fim** = vowels from the last stressed syllable to the end (`CER·to` → e·o). Candidates must land
  on the same stressed vowel (oral ≈ nasal: `templo` serves `certo`); the rest by `simEsq` + `vogSub`.
- **Embalo** = the vowels before it (default: from the previous stress, `MI·nho` → i·o; the −/+ stepper
  extends it, `a·i·o`). Covered by the ending word's own pretonic vowels (`con·CRE·to` covers o) plus one
  word before it, its own extra leading vowels free (`mal·DI·to`), or an oxytone/monosyllable + a small
  unstressed word (`pai no`, `não pra`; `no`→`nos` before a plural; `na`/`da` avoided — they need a
  feminine word next).
- Vowels count as sounds, not syllables: `pai` (aⁱ) covers `ca·MI`.
- Input: a phrase, or only vowels with the stressed ones in capitals (`a I o E o`).
- Dictionary: `palavras.txt` ∪ `k-palavras.txt` (164k). Tiers: 1 = common list, 2 = known (has a
  PortiLexicon class or a meaning), 3 = rare (`cumacaí`); tier 3 only with *raras* on. A common-list
  word of ≤4 letters with no class/meaning is tier 3 too (`naum`, `depo`, `mto` — 276 words; the
  first try, without the length limit, hid 3,162 real ones like `comigo`).
- **Three modes** (`#segModo`, hash `v=livre|paleta`):
  **Na ordem** (above); **Embalo livre** = ending fixed as above, run-up vowels in any order
  (`na sombra do azul`: ends in `luz`, then a·a·o·o in any order → `advogado luz`, `da acordo luz`);
  **Paleta** = all the phrase's vowels in any order, no stress (`para computador`).
  Free modes count vowels `[a,e,i,o,u]` (nasal → oral; glides count as i/u unless *ditongo* is off,
  `d=1`). The run-up is built by picking words (chips `#pegos`): one stressed monosyllable, one
  small word, and from the third pick on only words that close the count. `motor.js`:
  `contar`, `contagemAlvo`, `finaisLivre`, `completar`.
- Order: Comuns (k-palavras rank), Eco (consonant letters), Sorteio (shuffled, common-leaning).
  🎲 draws lines weighted toward familiar words (index = n·rand³): a uniform draw gave mostly
  obscure words. The **Sentido** filters per column are the best lever for striking lines
  (embalo Pessoas + fim Objetos → *vigário berço*, *mártir botecos*).
- Saved lines: `localStorage['frase-guardados']`. Hash: `#frase=caminho%20certo&n=3`.
- `exp/`: a phrase typed in the search box shows a link "Buscar como frase →" to this page;
  words in the assembled line link back to `exp/#molde=`.
- Known limits: run-ups are one word (+ small word), so long run-ups (`saudade de você`) fill with
  long `-mente` words; open/closed é/ê not distinguished (same as VOG); `k-palavras` brings news
  vocabulary and junk (`naum`, `depo`).
- No engine copy: uses `som/engine.js` (syllables, stress) and `vogais.js`.

---

## Hook ledger (`gancho/`)

The user's model of flow: every sound you use **opens a hook**; later lines **catch it back**, in any
order and with any vowel beside it, while opening new ones — in a spiral (*Fala, mano* opens F L M N +
a a a o; *na fama não falha* catches F M N and opens LH). Phase 1 = the ledger (read and show);
Phase 2 (2026-12-15) = **suggestions** (💡): words and lines that catch the live hooks — vowels
from the rhyme with the last line (`frase/motor.js` `finais`/`embalos`), consonants from the hooks
(`vivos`, `notaTrecho`: rare and in-the-air hooks first, −4 per syllable beyond 3, same root excluded).
The page then loads `vogais.js` + `frase/motor.js` and builds `frase/`'s index only when 💡 is opened.
Phase 3 (links with `frase/`, `exp/`) is planned, not built.

- Reads by **sound** through `som/engine.js` — no new engine copy. Families: dʒ=d, tʃ=t, ʁ=ɾ=r,
  nasal = oral, é = ê; weak final o/e named o/e but also catch u/i. Small words (`PEQUENAS`) ignored.
- Ledger: `pega` (in memory, seen in an earlier line) / `abre` / `repete` (same line) / `neutro`;
  a hook not caught within `memoria` lines (default 4) **drops**. Scope Bloco (blank line closes) or Música.
- **Calibration changed the design** (`node gancho/calibrar.js`, real blocks vs blocks of random
  lines): plain "did the sound come back" is near chance (real wins 58%), because R and S are a third
  of all consonants. Above chance: **strong hooks** (rare sounds z ʒ ʃ ɲ ʎ, `FREQ` measured on the
  lyrics: caught 32% real vs 23% fake) and **strong echoes** (best 4-syllable stretch vs the previous
  2 lines, rarity-weighted, whole syllables +0.5; shown at ≥ 26 = p95 of fake: 21% of real lines vs 6%).
  The page puts those forward and says it is a mirror, not a judge.
- If `som/engine.js` changes, rerun `calibrar.js` and compare its frequency table with `FREQ`.
- Saved text/config: `localStorage['gancho-texto']`, `['gancho-cfg']`. No hash.

---

## ⚠️ The phonetic engine is duplicated in 6 places

`silabificar`, `identificarTonica`, `extrairRima` and the helpers around them are
**copy-pasted**, not shared. A fix to one is a fix to none:

| Copy | Used by |
|------|---------|
| `exp/index.html` | the live app |
| `expv2/index.html` | the running-text trial of `exp/` (whole-page copy) |
| `build-corpus.js` | corpus index build |
| `rhyme-extract.js` | per-song CLI |
| `song-analysis.html` | Eco Sonoro page |
| `som/engine.js` | Som (`silabificar`, `identificarTonica` + helpers, verbatim) — also loaded by `subs/` for syllable counts |

Always patch all six, then rebuild the corpus. `exp/index.backup.html` and
`exp/v02.html` hold two more stale copies — leave those alone, they are archives.

Two more live copies sit **outside** the repo, in the user's "Letras" project:
`prosody-engine.js` (adds poetic scansion: sinérese, elisão, crase…) and the
Eco Rítmico page (stress marking line by line). All seven (before `expv2/`) were aligned on 2026-11-28;
a syllable or stress fix here should be offered there too.

Verify: `grep -n "function identificarTonica" -A 10 exp/index.html expv2/index.html build-corpus.js rhyme-extract.js song-analysis.html som/engine.js`

`idxNucleo`/`semGlideQU` (the qu/gu fix for vowel fields) exist only in `exp/index.html` and
`song-analysis.html`. The CLIs only compute rhymes, whose `extrairRima` already skips the
glide `u`, so the corpus is unaffected; `som/engine.js` handles qu/gu in its own G2P.

---

## Stress assignment (`identificarTonica`)

Resolution order — first rule that fires wins:

1. Explicit acute/circumflex accent (`á é í ó ú â ê ô`) → that syllable.
2. Nasal tilde (`ã õ`) → that syllable.
3. Oxytone endings `r l z x i is u us im ins om ons um uns uan uans` → last syllable.
4. Paroxytone endings `a as e es o os am em ens` → penultimate.
5. Default → penultimate.

Rules 3 and 4 encode Portuguese orthography, where the written accent marks the
*exception*: an unaccented word ending in `-om`/`-ons` is necessarily oxytone
(gar-ÇOM, mar-ROM), which is exactly why paroxytones in `-m` must be accented
(ímã, hífen, pólen). Before adding an ending to rule 3, diff the whole of
`dic/palavras.txt` old-regex vs new-regex and inspect every word that changes class.

Known gaps, deliberately left alone:

- **`-n`** is orthographically oxytone, but all 119 unaccented `-n` words in the
  dictionary are unadapted loanwords pronounced as paroxytones in BP (bacon,
  login, design, slogan, kelvin). Adding it would cause more errors than it fixes.
  The one exception is **`-uan(s)`** (2026-11-28): names read as `-ã` (Ju·AN,
  Lu·AN, Kau·AN); in the dictionary it changes only `yuan`/`yuans`. A broader
  `-an` was tried and rejected: it misplaced the stress in 36 words (slo·GAN,
  je·ANS, bar·MAN, ma·nhat·TAN) to fix three (sedan, taliban, tarzan).

---

## Syllabification special cases (`tratarHiatosVogais` / `silabificar`)

Rules beyond the textbook ones, each checked against the whole dictionary:

- **Accented diphthongs** (2026-11-28) — `áu ái éu éi êu êi ói ôi óu ôu` stay in one
  syllable: tro·FÉU, he·RÓI, pa·PÉIS, ÁU·di·o, des·TRÓI·er (607 words changed;
  before, `troféu` came out as tro·FÉ·u). With the accent on the second vowel it
  stays a hiatus: sa·Ú·de, ba·Ú, pro·te·Í·na. Rhymes don't change (`troféu` still
  rhymes on `-éu`); syllable counts, `esqV` and Som's IPA do (`tɾo.ˈfɛw`).
- **Prefix pro-/co- + i** (2026-11-11) — hiatus: pro·i·BIR, co·i·BIR, co·i·GUAL,
  co·ir·MÃO (`ehHiatoPrefixo`).
- **Final `-uim`** (2026-11-28) — hiatus: ru·IM, ca·u·IM, be·du·IM (27 words), so
  `ruim` rhymes with `fim`/`assim` (rhyme `im`, was `uim`; 12 corpus tokens moved).
  The plural `ru·ins` already split, via the nasal rule.
- **`ao` / `aos`** (2026-11-28) — one syllable (was a·o).
- **`qu`/`gu` + vowel** — one consonant unit that joins the consonant block in
  progress: lín·gua, es·que·ma, an·ti·qua·do.

---

## Dictionary base (provisional)

`exp/index.html` searches **`dic/k-palavras.txt`** by default (decision of 2026-11-17,
"por enquanto"). `_listaBaseComum` drops punctuation/number lines and every entry that
only appears capitalised — names, places, acronyms (`José`, `Curitiba`, `PMDB`); a
capitalised word that also appears in lowercase survives through its lowercase form.
It also drops clipping debris from the news text (`LIXO_BASE`, 39 entries, 2026-11-23):
hyphen or apostrophe at either end or doubled (`--quando`, `-quando`, `ex-`, `pré-`,
`amiga--morreu`) and an enclitic pronoun that lost its verb (`a-nos`). Real hyphenated
words stay (`beija-flor`, `e-mail`, `levou-o`). `build-classes.js` applies the same rule.
Result: 31,074 words, ~18.5k of them inflected forms missing from `palavras.txt`
(`vamos`, `alunos`, `espero`). Load ~1.1 s / ~50 MB heap vs ~2.6 s / ~160 MB.

**Additions** (2026-12-16): `dic/acrescimos.txt` (17,224 words) is appended to `k-palavras`
in the default base → **48,298 words** (`careta`, `caneca`, `corneta`, `jabuticaba` now in).
They come from `dic/so-no-completo.txt`, triaged by usage into piles (*ouro*: 6,025, *prata*:
11,282, *bronze*, *dicionário*, *lixo*) and classified by Gemini one line per word with the
project's codes (11 sentidos + `adj`, `vrb`, `err`, `?`); every output was checked by script
against its list (coverage, order, no invented words). In so far: all of *ouro* and
*prata*; *bronze* not started. `err`/`?` stay out (`dic/triagem/fora.tsv`). The additions count as
`comum` in `PALAVRAS_COMUNS`, like the rest of the base. Known noise that got in: fragments
Gemini gave a meaning to anyway (`aire`, `lipa`, `iru`), European spellings (`optimista`,
`baptismo`), raw English (`cute`, `fuel`). To add more: append to `acrescimos.txt`, then
`node build-classes.js <PortiLexicon clone>`, insert the noun rows into the CSV and `node build-sentidos.js`.

- Switch back for one visit: `exp/index.html?dic=completo`; for good: change `DIC_BASE`.
- It is a news-text vocabulary: some typos (`desenvovimento`), Spanish/English words
  (`del`, `cheated`) and brands come along.
- With this base every word is `freq: 'comum'`, so the *Frequência* filter and the
  common-first step of `_ordemResultado` have no effect (they still do with `?dic=completo`).
- The song corpus and `build-corpus.js` don't use the dictionary; nothing to rebuild.

### Which words the app can show (2026-12-19)

**One rule: a word shows up in results only if it is in the active list.** By default that list is
`k-palavras.txt` after `_listaBaseComum` + `acrescimos.txt` = 48,298 words. Everything else in the
repo is reachable only in the ways below, or not at all.

- **`?dic=completo` swaps the list, it doesn't add to it**: the list becomes `palavras.txt` alone
  (145,744). `acrescimos.txt` isn't loaded (its words are in `palavras.txt` anyway), but the 18,402
  forms that exist only in `k-palavras` (`vamos`, `alunos`, `espero`) disappear.
- **Dropped by the cleanup** — of `k-palavras.txt`'s 51,865 lines, 31,074 survive: 12,096 only ever
  capitalised (names, places, acronyms), 5,486 capitalised copies of a lowercase word (kept through
  the lowercase form), 3,016 numbers/punctuation, 152 single letters, 39 clipping debris (`LIXO_BASE`).
- **Never added**: the 115,848 words of `palavras.txt` outside the default list — the triage piles
  *bronze* (not started), *dicionário* and *lixo*, and the 83 `err`/`?` of `dic/triagem/fora.tsv`.
- **Classifying a word doesn't add it**: the CSV, `sentidos.txt`, the class files and the
  `dic/triagem/` lists only describe words. 7 CSV words are outside the default list and never show.
- **Exceptions**: a word typed in the search box (or a `#molde=` link) is analysed on the fly even if
  it isn't in the list — it works as the anchor but can't appear as a result. Words added with the
  **+** button go into `localStorage['ptbr-extras']` and are appended to the list on that browser only.
- **To add a word for everyone**: append it to `acrescimos.txt`, run `node build-classes.js
  <PortiLexicon clone>`, insert its CSV rows, run `node build-sentidos.js`.

---

## Word classes (`classe` / `classes`)

Real classes come from **PortiLexicon-UD** (USP/C4AI, MIT), preprocessed by
`build-classes.js` so the app never downloads its ~100 MB of data.

- Every profile has `classes` (all classes the word can have) and `classe` (the
  main one, used by the lock pill). `calcClasses(pL)` reads `CLASSES_LEX`
  (filled by `_carregarClasses` before the dictionary is indexed); a word the
  lexicon doesn't know gets `calcClasse`'s ending-based guess for both.
- **Tap / long-press** (2026-12-25): each class is neutral, included or excluded. Tap includes a
  neutral one and clears a marked one; long-press excludes (again = clears). Included classes add up
  (OR), exclusions always win: Subst. + ≠Verbo = 17,998 words (22,786 nouns minus the 4,788 that
  can also be verbs); ≠Verbo alone = everything that can't be a verb. The `≠` button is gone from this
  section (Acentuação and Frequência keep theirs). The pills in the bar follow the same gestures, one
  per class (`_pilulasClasse`).
  State is one string, `FILTROS.classe` = `'sub,adj,-vrb'` (− = excluded), read with `_lerClasses()`
  and written with `_gravarClasses()`; `FILTROS_NEG` has no `classe`. Hash: `classe=sub,-vrb`, with or
  without an anchor (old `locks=classe`/`neg=classe` links still open). It **stays on when the anchor
  word changes or the box is emptied** (2026-12-25: `classe` left `CAMPOS_MOLDE`, so it also lights the
  FAB badge); only a tap, "Limpar tudo" or opening a `#molde=` link without `classe=` turns it off.
  `renderLegoBar` calls `_syncClassesUI`, so the buttons always match the filter.
- **The filter matches any of the word's classes**: `canto` (noun + verb form)
  shows up under Subst. and under Verbo; excluding Verbo removes every word that *can*
  be a verb. These multi-class words are real homographs (`cerco`, `banca`,
  `aparelho` are also verb forms), not noise.
- Main class: the ending-based guess if the lexicon confirms it, else the first
  of outra › subst. › adj. › verbo › adv.
- Build-time adjustments: ADV readings tagged `Abbr=Yes` (an adjective standing
  for an `-mente` adverb, `abananada`) are dropped when the word has another
  class; contractions (`do`, `pelo`, `num`…), which UD splits, get `o`.
- Coverage: 87.0% of the default base (89.2% before the additions); 35.3% of the rest of `palavras.txt`.
  The old guess classified only 25% of the default base, with errors such as
  `mulher`/`lugar` → verb, `história` → adj, `semente` → adv.
- Only words of the two lists are in the files: an anchor typed from outside them
  (`cantado` with the default base) still gets the guess.
- If the class files fail to load, everything falls back to the guess.

---

## Filter order

Both panels (sidebar and phone sheet) list the filters in the user's order of use
(2026-11-23; *Com estas letras* moved up on 2026-12-19): **Classe gramatical, Sentido,
Número de sílabas, Início exato, Terminação exata, Com estas letras ou sílabas, Consoantes
em qualquer ordem, Vogais em qualquer ordem, Consoantes ao redor da tônica, Vogais ao redor
da tônica, Sem estas letras ou sílabas** — then an
**Outros filtros** divider (`.filtros-divisor`) and everything else. Keep the two panels in
the same order; each section is a self-contained `<div class="sb-section">` /
`<div class="sh-section">` block, so reordering means moving whole blocks.

## Text filters

- **Wildcards** — `Início exato` and `Terminação exata` accept `*` = exactly one letter
  (`i*e` → lide, vire; `i**e` → disse, pilhe). `_regexGrafia(itens, âncora, normaliza)`
  escapes everything else and anchors with `^`/`$`; comma still means OR.
- **Com estas letras ou sílabas** (`FILTROS_CONTEM.incluir`) — the mirror of the exclusion
  field: every item is required (AND), anywhere in the word (`lh` → filho, mulher;
  `m, tr` → metro, mestre). Same parsing, accent folding and `*` as below; one regex per item.
  **Slash = OR inside an item** (2026-12-19): `x/ch/sh` → has x, ch or sh (2,479 words);
  `m, x/ch` → has m and also x or ch. Spaces around the slash don't count (`x / ch` = `x/ch`).
- **Sem estas letras ou sílabas** (`FILTROS_CONTEM.excluir`) — comma or space separated;
  drops a word containing any item; a slash separates items too (`x/ch` = `x, ch`). Accent-insensitive through `_normParaContem` (`i`
  drops `saída`; `ç` stays distinct), and `*` works here too.
- **Vogais em qualquer ordem** (`FILTROS_CONTEM.vogLivre`) — `o a`, `oa` or a whole word.
  Vowels come from `espinhaVocal` (silent `u` of que/gui dropped, accents and tilde folded
  to the base vowel; glides count as vowels, so `pai` is a·i).
- **Modes** for both any-order filters (`MODO_LIVRE`, chips `data-modo-livre="cons:exatas"`…,
  `setModoLivre`): **Exatas** = only the listed sounds, once each (`o a` → carro, corra);
  **Com repetição** = only the listed sounds, each at least once, repeats allowed
  (carona, corado); **Contém** = the listed sounds plus anything else (the pre-2026-11-23
  consonant behaviour). Default is Exatas for both; reset restores it.
  `consLivreModo(W, Q, tol, modo)` keeps sound-or-letter matching and tolerance in every mode.
- None of these are stored in the URL hash (same as the other typed filters).

---

## Meaning filter (`sentidos`)

Filter section **Sentido (substantivos)**, in the sidebar and the phone sheet, second from
the top — right after *Classe gramatical* (see *Filter order*). Data: the user's classification in `dic/substantivos-sentidos.csv`,
compiled by `build-sentidos.js` into `dic/sentidos.txt`, loaded into `SENTIDOS_LEX`. Since 2026-12-16
it also holds Gemini's suggestions for the added words (see the CSV in the file map).

- 11 categories in 3 rows (`SENTIDOS`): **Concretos** (Pessoas, Lugares, Objetos e
  substâncias, Corpo e seres vivos), **Abstratos** (Ações e eventos, Conceitos e
  qualidades, Doenças, Tempo/ciências/artes), **Outros** (Ficcionais, Instituições,
  Relações e normas). The CSV's sections 3 and 4 share the "Outros" row.
- Every profile has `sentidos` (array of codes; empty for non-nouns). 1,643 words are
  in more than one category (128 before the Gemini rows) (`igreja`: lugar + instituição; `casa`: lugar + objeto).
- **Include / exclude, same gestures as the classes** (2026-12-25): tap includes or clears, long-press
  excludes. `FILTRO_SENTIDOS` (included, OR) and `FILTRO_SENTIDOS_NAO` (excluded, always wins; a word
  that is both Objeto and Pessoa goes: 4,723 → 4,663). Only exclusions = every other word stays,
  verbs and adjectives included (add Subst. to keep nouns only).
- A group chip acts on all of its categories: tap includes the ones not excluded (Concretos + excluded
  Pessoas works in either order), long-press excludes them all. "Qualquer" clears both sets.
- `_renderSentidos` builds the chips once and then updates them in place: replacing a button in the
  middle of a long-press would lose the gesture.
- Applied **at the end of `processarBusca`, after scoring**, so `CONTAGEM_SENTIDOS`
  can give every chip the number of *current results* in it (groups count each
  word once). Ranking is unchanged — the filter only removes.
- Counts as an active filter (`temCriterio`, FAB badge): with no anchor word, picking
  only "Doenças" lists all 448 disease nouns (130 before the additions).
- Not stored in the URL hash (like the other typed/multi-select filters).
- If `sentidos.txt` fails to load, chips show 0 and the app works normally.
- Coverage: 23,040 of the 48,298 default-base words (every word the app treats as a noun now has a CSV row); nothing for `?dic=completo`
  words outside it.

---

## Use in lyrics (`desgaste`, 2027-01-01)

From the user's idea that a worn rhyme (*coração / paixão*) is allowed when the song makes it worth it
(`docs/VISAO.md`, *When the sound is the meaning*). So it is **neutral information**: no alert colour,
no reordering, no hiding.

- In Rima mode with one anchor: each card that already rhymed with it says "em 7 músicas" (`_usoCarta`),
  and a line above the results (`#uso-linha`, `_renderUsoLinha`) gives the anchor's count, its ending's
  count and its five commonest partners, plus **ver só essas N**
  (`FILTRO_USO`, `toggleUso`), which keeps only those cards: in `-ão`, `paixão` is result 1,787 for `coração`.
  It is cleared with the band chips. Off in CONS/VOG and A∩B. No file → nothing shows.
- **387 songs, not 478**: `letras_final.json` repeats ~80 songs and has 4 pages with many lyrics
  glued together (1,500+ lines). The build merges versions sharing half their lines or more, and skips entries
  over 300 lines or under 4 different lines. ESQ mode's corpus still has the repeats.
- A pair counts when two different line-final words rhyme **by sound** (`som/engine.js`), same stanza, up
  to 3 lines apart: `aqui/aí`, `azul/sul` count. Where spelling doesn't tell open from closed e/o, both
  are accepted (`amor/melhor`, but also `mulher/dizer`).
- Most pairs are rare: 2,108 of 2,302 appear in a single song. No label means "not in this corpus", not
  "never used". Not in `expv2/`.
- **To remove the whole step**: `git revert 30802dd` (tested: `exp/` goes back exactly to what it was; `en/` and
  `VISAO.md` stay). Copy of `exp/` from before it: `backup/exp-20270101-175552/`.

---

## User input & result order

- **Every word the user supplies goes through `palavraValida(raw)`** — search box,
  `#molde=`/`alvoB=` links, history. Only letters (accented, `ç`), hyphen and
  apostrophe pass (`ENTRADA_OK`). Anything else sets `entradaInvalida`, clears the
  anchor and shows a message instead of results (before: the old word's results
  stayed on screen, and raw HTML from the box or a link reached `innerHTML`).
- **Empty box = whole dictionary** (2026-12-06): emptying `#input-a` by any means
  (backspace, cut) calls `clearAlvo()`, same as ✕, so the filters then run over every
  word, A–Z (`n` + terminação `s, o` → 250 words). Before, erasing left the old anchor
  silently ranking the results; only ✕ released it.
- Lyric words in the lyrics panel deliberately **skip** `palavraValida` and go
  straight to `perfilFonetico`, exactly like `build-corpus.js`, so stanzas keep
  matching the pre-built corpus.
- **Long-press on a card** toggles it as a favourite (`_addLongPress`, 420 ms). Cards and pills
  carry `-webkit-user-select: none` and `-webkit-touch-callout: none`: iOS Safari ignores the
  unprefixed `user-select`, and its native text selection then swallowed later long-presses
  ("after a few words it stops highlighting"). `_addLongPress` also clears any leftover
  selection on press and blocks the long-press `contextmenu`.
- Output that reaches `innerHTML` (card syllables, rhyme tags, filter pills,
  history, corpus cards) is escaped with `_escHtml` as a second line of defence.
- **`dic/k-palavras.txt` is the common-word list** (`PALAVRAS_COMUNS`, ~46k
  lowercase forms, ~14k match the dictionary). Loaded in parallel with
  `palavras.txt`; if it fails, `calcFreq` falls back to the old length heuristic.
  It drives the *Frequência* filter (`freq === 'comum'`) and the result order.
- **Result order** (`_ordemResultado`): band → (Rima mode) perfect rhyme
  `rimaExata` before near-rhymes of the same band → common before rare → score.
  CONS/VOG then break ties by length closeness. Without the `rimaExata` step,
  common near-rhymes jumped above perfect ones (`terra` → `era` before `berra`).

---

## Scoring system

`calcScore()` returns a number. Bands:

| Score | Label |
|-------|-------|
| ≥ 160 | Rima (perfect rhyme) |
| ≥ 130 | Quase-rima |
| ≥ 100 | Eco forte |
| ≥ 60  | Assonância |
| ≥ 25  | Proximidade |
| ≥ 10  | Ritmo |

Key weights: `rimaPerfeita` exact = +125 (dominant), `onsetTonico` full = +20, `espinhaVocal` = +20. Rhyme quality always outranks structural coincidence.
These bands and weights are Rima mode only; CONS and VOG map their own similarity onto the same thresholds (see their sections).

---

## State variables

| Variable | Description |
|----------|-------------|
| `alvoAtual` | Phonetic profile of the current anchor word (`null` in filter-only mode) |
| `alvoB` | Second word for intersection search |
| `dicionario` | Array of all phonetic profiles, loaded once on startup |
| `resultadosFiltrados` | Current filtered result set |
| `FILTROS` | Object of locked filter values (exact match) |
| `FILTROS_NEG` | Negated filter flags |
| `FILTROS_CONTEM` | Free-text filter values (vowels, consonants, onset fields; `consLivre`, `vogLivre`, `incluir`, `excluir`) |
| `MODO_LIVRE` | `{cons, vog}` — `'exatas'` \| `'repete'` \| `'contem'` for the two any-order filters |
| `modoBusca` | `'rima'` \| `'cons'` \| `'vog'` — which engine ranks the results |
| `FILTRO_CAT` | Selected category chips in CONS/VOG mode (`'mesmas'` and/or missing-sound symbols) |
| `FILTRO_SENTIDOS`, `FILTRO_SENTIDOS_NAO` | Included / excluded meaning categories (Sets of `pes`, `lug`…; both empty = any) |
| `CONTAGEM_SENTIDOS` | Results per meaning category and per group, for the chip counts |
| `modoCorpus` | Boolean: ESQ mode active |
| `corpusEsquemas` | Loaded corpus index (`null` until first ESQ use) |
| `letrasDict` | `Map<"artista§titulo", letra>` — built lazily on first card click |
| `corpusScrollY` | Saved scroll position in `#corpus-viewport` for back-navigation |

---

## Development branch

No standing development branch: each change gets its own short-lived branch, merged into
`main` through a pull request. Never push to main without explicit instruction.
`backup/corpus-v1` is a deliberate restore point — don't delete it.

Snapshots of `exp/` live in `backup/exp-<timestamp>/`, each with a README naming
the commit it was taken from. Take one before touching the phonetic engine.

---

## How to run locally

```bash
python -m http.server 8000
# open http://localhost:8000/exp/index.html
```

On Windows: double-click `start.bat`.

---

## Rebuild corpus index after changing lyrics or phonetic engine

```bash
node build-corpus.js
# output: dic/corpus-schemes.json
```

Required after **any** change to syllabification, stress or rhyme extraction —
the corpus stores pre-computed rhyme tokens, so a stale index silently disagrees
with the live app. To confirm a rebuild did what you expected, diff the rhyme-token
frequencies before and after rather than eyeballing the JSON.

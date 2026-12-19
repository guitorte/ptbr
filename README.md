# ptbr — Portuguese Rhyme & Lyric Finder

A browser-based tool for finding rhymes, near-rhymes, assonances, and rhythmic matches in Brazilian Portuguese. It combines formal phonetics (IPA feature geometry), Portuguese-specific syllabification rules, and a multi-criteria scoring system to rank candidate words.

Besides rhymes, it can search by **consonant skeleton** or by **vowel sequence** while ignoring stress altogether — `metade` → `método` (same consonants) or `debate` (same vowels).

---

## How to Run

```bash
python -m http.server 8000
# then open http://localhost:8000/exp/index.html
# or the mobile similarity navigator: http://localhost:8000/som/
# or browse the noun classification:   http://localhost:8000/substantivos/
# or search whole lines by vowels:     http://localhost:8000/frase/
# or follow a verse's sound weave:     http://localhost:8000/gancho/
```

On Windows, double-click `start.bat`.

---

## Architecture

```
ptbr/
├── exp/index.html              # Main application (JS + HTML + CSS, ~4,160 lines, self-contained)
├── som/                        # "Som": mobile similarity navigator (engine.js, worker.js, index.html)
├── substantivos/index.html     # Browse the semantic classification of nouns (reads dic/substantivos-sentidos.csv)
├── frase/                      # Phrase search by vowels (motor.js, index.html, README.md: full docs)
├── gancho/                     # Hook ledger for flow (motor.js, index.html, calibrar.js, README.md: full docs)
├── vogais.js                   # Shared vowel skeleton and distances (exp/ and frase/)
├── song-analysis.html          # "Eco Sonoro": phonetic analysis of a full lyric
├── phonetic-engine.js          # IPA consonant distance engine (Chomsky & Halle features)
├── pescar/                     # "Pescar palavras": graze word lists, 🎲 lands on a random spot (node pescar/build.js)
├── build-corpus.js             # CLI: processes letras_final.json → dic/corpus-schemes.json
├── rhyme-extract.js            # CLI: extracts rhyme schemes from individual songs
├── build-classes.js            # CLI: PortiLexicon-UD → dic/classes-*.txt (word classes)
├── build-sentidos.js           # CLI: dic/substantivos-sentidos.csv → dic/sentidos.txt (meanings)
├── dic/
│   ├── k-palavras.txt          # Common-word list — base of the app's default dictionary (31,074 words after cleaning)
│   ├── acrescimos.txt          # 17,224 words added to it (2026-12-16) → default dictionary of 48,298 words
│   ├── palavras.txt            # Full dictionary, 145,744 words (exp/index.html?dic=completo, and som/)
│   ├── classes-comum.txt       # Word classes for the default dictionary (from PortiLexicon-UD)
│   ├── classes-completo.txt    # Word classes for the rest of palavras.txt (loaded only with ?dic=completo)
│   ├── PORTILEXICON-LICENSE    # MIT licence of PortiLexicon-UD
│   ├── substantivos-sentidos.csv  # Semantic classification of the nouns (source, edit this)
│   ├── sentidos.txt            # Generated from it, loaded by the app
│   └── corpus-schemes.json     # 474 songs, 3,254 deduplicated stanzas, compact {a,t,g,s[]} (139 KB)
├── upload/
│   └── letras_final.json       # 478 song lyrics with full text (MPB, Pagode, Sertanejo, Pop/Rock, Rap…)
├── backup/                     # Timestamped snapshots of exp/ taken before engine changes
├── README.md                   # This file
├── CLAUDE.md                   # Internal development documentation
└── start.bat                   # Windows launcher (python -m http.server 8000)
```

All application logic runs client-side. The dictionary is fetched over HTTP and analysed in memory on every page load. The corpus index is loaded on first use of corpus mode, and full lyrics only when a corpus card is opened. Saved words (★) and words you add (+) are kept in the browser's `localStorage`.

---

## File Reference

| File | Purpose | Details |
|------|---------|---------|
| **exp/index.html** | Main web application | Phonetic engine, scoring, the three search modes, filters, corpus search, lyrics panel. Its only dependency is `../phonetic-engine.js`. |
| **som/** | Similarity navigator | Mobile-first page with four zoom levels (word, ending/beginning, syllable, sound). Indexes the dictionary in a Web Worker. |
| **substantivos/** | Noun classification browser | Sections and categories with counts, each category's words by letter, search by beginning/middle/end, filters for Claude's suggestions, words in 2+ categories and number of syllables (counted by `som/engine.js`), and a link from every word to its rhymes. Reads `dic/substantivos-sentidos.csv` directly, read-only. |
| **frase/** | Phrase search by vowels | Type a line (`caminho certo`) and get lines with the same vowel run (`amigo verbo`, `pai no templo`), consonants free. Three modes: vowels in order, run-up in any order, or all vowels in any order. 🎲 draws whole lines. Full docs in `frase/README.md`. |
| **gancho/** | Hook ledger for flow | Write a verse and see its sound weave: each line coloured by which sounds catch an earlier hook and which open a new one; chips show what is caught, still in the air or dropped; strong echoes link lines that bring back a bundle of sounds; 💡 suggests words and whole lines that catch the open hooks while rhyming with the last line. Calibrated against the lyrics corpus. Full docs in `gancho/README.md`. |
| **pescar/** | Pescar palavras | Browse word lists (verbs in the infinitive, nouns with a meaning) in dense alphabetical paragraphs; 🎲 lands on a random spot, each project remembers what you've already seen, tap a word to catch it. Rebuild with `node pescar/build.js` when a list changes. |
| **song-analysis.html** | Eco Sonoro | Paste a lyric and get its phonetic analysis (rhymes, alliteration). Carries its own copy of the phonetic engine. |
| **phonetic-engine.js** | Phonetic distance library | IPA consonant feature table (Chomsky & Halle 1968). Loaded in the browser by `exp/` and `som/`; the Node CLIs do **not** use it. |
| **build-corpus.js** | Corpus builder CLI | Reads `upload/letras_final.json`, extracts rhyme schemes, deduplicates stanzas, outputs compact index to `dic/corpus-schemes.json` |
| **rhyme-extract.js** | Song analyzer CLI | Extracts rhyme schemes from individual songs. Flags: `--genre`, `--artist`, `--song`, `--index`, `--output` |
| **dic/k-palavras.txt** | Default dictionary (part 1) | Common-word list. The app keeps only lowercase, letters-only entries (31,074 words), dropping punctuation, names and acronyms. |
| **dic/acrescimos.txt** | Default dictionary (part 2) | 17,224 words from `palavras.txt` added on 2026-12-16 after a usage triage. Together with `k-palavras.txt`: 48,298 words. |
| **dic/palavras.txt** | Full dictionary | 145,744 Portuguese words. Used by `exp/` only with `?dic=completo`, and by `som/`. |
| **dic/corpus-schemes.json** | Corpus index | 3,254 deduplicated stanzas from 474 songs in compact format: `{a: artist, t: title, g: genre, s: [...]}` |
| **upload/letras_final.json** | Song lyrics database | 478 songs with full text. Lazy-loaded in-browser on first card click. |
| **CLAUDE.md** | Dev documentation | Codebase map, key functions, state variables, active branch info. |

---

## Key Functions (exp/index.html)

| Function | Input | Output | Purpose |
|----------|-------|--------|---------|
| `silabificar(word)` | Portuguese word | `[sílaba, ...]` | Splits word into syllables using Portuguese syllabification rules |
| `identificarTonica(silabas, palavra)` | Syllable array + word | Integer index | Finds which syllable carries primary stress |
| `extrairRima(silabas, tonicaIndex)` | Syllable array + stress index | String | Returns material from the tonic vowel to the end (`pastel` → `el`); the `u` of `qu`/`gu` is skipped (`quero` → `ero`) |
| `perfilFonetico(word)` | Portuguese word | Phonetic profile object | Analyzes word completely: syllables, stress, vowels, consonants, rhyme, onset, features |
| `calcScore(profileA, profileB)` | Two profile objects | Number (0–300+) | Rhyme mode: compares two phonetic profiles, returns multi-criteria score |
| `calcScoreCons(profileA, profileB)` | Two profile objects | Number | Consonant mode: similarity of consonant skeletons, same bands |
| `calcScoreVog(profileA, profileB)` | Two profile objects | Number | Vowel mode: similarity of vowel sequences, same bands |
| `setModo(modo)` | `'rima'` / `'cons'` / `'vog'` | `void` | Switches the search mode (Rima · Consoantes · Vogais selector) |
| `consLivreModo(W, Q, tol, modo)` | Two consonant skeletons, tolerance, mode | Boolean | Consonants in any order, in the Exatas / Com repetição / Contém modes |
| `vogLivreModo(w, q, modo)` | Two vowel strings, mode | Boolean | Vowels in any order, same three modes |
| `_regexGrafia(itens, âncora, normaliza)` | Patterns, anchor | RegExp | Spelling patterns where `*` is one letter (exact beginning/ending, include/exclude fields) |
| `processarBusca()` | (from UI state) | `void` (updates DOM) | Main search: scores all dictionary words against `alvoAtual`, applies filters, renders results |
| `renderCorpus(results)` | Array of stanzas | `void` | Renders ESQ mode corpus cards with rhyme schemes, titles, artists |
| `buscarCorpus(perfil)` | Phonetic profile | Array of stanzas | Searches corpus index for stanzas matching the rhyme profile |
| `abrirLetra(r)` | Stanza record | `void` | Lazy-loads full lyrics from `letras_final.json`, highlights matching stanza, opens lyrics panel |
| `fecharLetra()` | (none) | `void` | Closes lyrics panel, restores scroll position in corpus viewport |
| `toggleCorpusMode()` | (none) | `void` | Switches between rhyme-finder and ESQ corpus modes |

---

## State Variables (exp/index.html)

| Variable | Type | Description |
|----------|------|-------------|
| `alvoAtual` | Object or `null` | Phonetic profile of the currently searched word; `null` in filter-only mode |
| `alvoB` | Object or `null` | Second word profile for intersection searches |
| `dicionario` | Array | All phonetic profiles, loaded once at startup from `dic/k-palavras.txt` + `dic/acrescimos.txt` (or `palavras.txt` alone with `?dic=completo`) |
| `resultadosFiltrados` | Array | Current filtered/scored result set |
| `FILTROS` | Object | Locked filter values (exact match)—keys `numSilabas`, `acentuacao`, `vogalTonica`, `onsetTonico`, `familiaCluster`, `rimaPerfeita`, `vogaisRima`, `espinhaVocal`, `coda`, `classe`, `freq` |
| `FILTROS_NEG` | Object | Same keys as `FILTROS`; `true` negates that filter |
| `FILTROS_CONTEM` | Object | Free-text filter values—vowels, consonant sequence, consonants and vowels in any order (`consLivre`, `vogLivre`), letters to require (`incluir`) and to exclude (`excluir`), onset, endings, beginnings… |
| `MODO_LIVRE` | Object | `{cons, vog}`: `'exatas'` \| `'repete'` \| `'contem'` — how the two any-order filters count |
| `modoBusca` | String | `'rima'`, `'cons'` or `'vog'`: which engine ranks the results |
| `modoCorpus` | Boolean | `true` if ESQ corpus mode is active |
| `corpusEsquemas` | Array or `null` | Loaded corpus index; `null` until first ESQ search |
| `letrasDict` | Map | Lazily-built map of `"artista§titulo"` → lyric text |
| `corpusScrollY` | Number | Saved scroll position in `#corpus-viewport` for back-navigation |

---

## Features

The selector under the search box switches between three ways of ranking the dictionary. All filters work in every mode.

### Rima (rhyme)
Type a word → ranked list of rhymes, near-rhymes, assonances, and rhythmic matches from the 48,298-word default dictionary (add `?dic=completo` to the address to switch to the full 145,744-word list — it replaces the default one, so some everyday inflected forms such as *vamos* drop out), all built around the stressed syllable.

### Consoantes (consonants, stress ignored)
Compares only the word's consonant sounds: `metade` (m·t·d) → `método`, `metido`, `medida`. Similar sounds count as close (t/d, p/b). Typing only consonants searches that skeleton directly: `dt` → `dote`, `dito`. A second row of chips groups words with **exactly the same consonants in any order** (`mesmas m·t·d`) or with **one of them missing** (`sem m` → `tudo`, `dote`).

### Vogais (vowels, stress ignored)
Compares only the vowel sounds: `metade` (e·a·e) → `debate`, `beldade`, then nasal variants (`embate`). Typing only vowels searches the pattern directly: `eae`, `oao`. Diphthongs and nasal vowels count (`peito` → eⁱ·o, `gente` → ẽ·e). Same chip row: `mesmas e·a·e`, `sem e`, `sem a`. Open and closed e/o (é/ê, ó/ô) are not told apart.

### Other tools
- **∩** — intersection: words that match two anchor words at once
- **⏱** — search history
- **SÍL** — show/hide syllable separation on the cards
- **+** — add a word missing from the dictionary (saved in this browser only; it doesn't change the files)
- **★** — saved words

### ESQ Mode — Corpus Catalog (currently hidden)
Searches the corpus of 474 real song lyrics for stanzas that match the rhyme profile of the typed word, showing each stanza's rhyme scheme with title, artist and genre. Clicking a card opens the full lyric with the matching stanza highlighted; **← Voltar** returns to the same scroll position.

The code is still in `exp/index.html`, but its top-bar button (`btn-corpus`) was removed in June 2026 to declutter the bar, so the mode currently has no entry point in the interface.

---

## Scoring System

Each candidate word receives a numeric score against the input word. The score is the sum of independent criteria:

| Criterion | Points | Description |
|-----------|--------|-------------|
| `rimaPerfeita` exact | +125 | Identical string from tonic vowel to end of word |
| `rimaPerfeita` near (voicing pair) | +88 | Single difference, cost < 0.10 (p/b, t/d…) |
| `rimaPerfeita` near (liquid/nasal) | +74 | Single difference, cost < 0.20 (r/l, m/n) |
| `rimaPerfeita` near (similar) | +58 | Single difference, cost < 0.35 |
| `rimaPerfeita` near (distant) | +40 | Single difference, cost ≥ 0.35 |
| `rimaPerfeita` two differences | +10 to +40 | Same length, two differences, rhyme of 3+ letters; less the more distant the sounds |
| `rimaPerfeita` different length | +65 / +40 | Edit distance 1 / 2 (the latter only for rhymes of 3+ letters) |
| `vogaisRima` match | +60 | Same vowels in rhyming portion (normalized) |
| `onsetTonico` full match | +20 | Identical onset of tonic syllable |
| `onsetTonico` partial match | +10 | At least one shared consonant in onset |
| `familiaCluster` match | +20 | Same cluster family (pl, fl, af…) — complex onsets only |
| `assConsonantal` match | +30 | Jaccard ≥ 0.5 on post-tonic consonants |
| `espinhaVocal` match | +20 | Full vowel sequence of the word matches (words with 2+ vowels) |
| `vogalTonica` match | +15 | Same tonic vowel |
| syllable count + stress | +10 | Same number of syllables and accentuation class |

These weights apply to Rima mode. Consoantes and Vogais use their own similarity scores (see `CLAUDE.md`) mapped onto the same bands, with relabelled chips: Iguais / Quase / Próximas / Parciais / Distantes / Vagas.

### Score Bands

| Band | Threshold | Label |
|------|-----------|-------|
| Rima | ≥ 160 | Perfect rhyme |
| Quase-rima | ≥ 130 | Near-rhyme |
| Eco forte | ≥ 100 | Strong echo |
| Assonância | ≥ 60 | Assonance |
| Proximidade | ≥ 25 | Proximity |
| Ritmo | ≥ 10 | Rhythmic match |

### Scoring Philosophy

Rhyme quality (the tonic vowel + everything after it) is the primary criterion. Structural similarity features — onset of the tonic syllable, vowel spine — are secondary bonuses that refine rankings within the same rhyme class, not criteria that should override rhyme quality. A perfect rhyme always outranks a near-rhyme, regardless of structural coincidences.

---

## Linguistic Concepts

### Tonic Syllable

The syllable carrying primary stress. Identified by, in order:
1. An acute or circumflex accent (á, é, í, ó, ú, â, ê, ô)
2. A nasal tilde (ã, õ)
3. Final stress (oxítona) if the word ends in r, l, z, x, i(s), u(s), im, ins, om, ons, um, uns — and uan(s), for names like Juan and Luan
4. Penultimate stress (paroxítona) otherwise — the most common case in Portuguese
5. Antepenultimate stress (proparoxítona) only ever comes from a written accent

### Accentuation Classes

| Class | Description | Example |
|-------|-------------|---------|
| oxítona | Stress on final syllable | café, pastel, amor |
| paroxítona | Stress on penultimate syllable | casa, flores, fácil |
| proparoxítona | Stress on antepenultimate | música, árvore |

### Rhyme (rimaPerfeita)

The string from the tonic vowel to the end of the word. For `pastel`: `el`. For `amor`: `or`. Words sharing this string are perfect rhymes.

### Phonetic Distance

Consonant similarity uses IPA distinctive features (Chomsky & Halle 1968, Clements feature geometry). Distance is computed over: LARYNGEAL (voicing), PLACE (labial/coronal/dorsal), MANNER (sonorant/continuant/nasal/lateral). Lower cost = more similar sounds.

---

## Filters

Filters work on their own (no anchor word) or on top of any search mode. They are listed
most-used first — Word class, Meaning, Syllable count, Exact beginning, Exact ending,
Consonants in any order, Vowels in any order, Consonants and Vowels around the tonic, and
the include and exclude fields — and the rest sit below an **Outros filtros** divider:
- Syllable count (equal / less / greater)
- Accentuation class (oxítona / paroxítona / proparoxítona)
- Tonic vowel
- Rhyme ending (`rimaPerfeita`) — type it directly, e.g. `el`, `ão`, `or`
- Exact ending and exact beginning (spelling), with `*` standing for exactly one letter (`i*e` → lide, vire; `i**e` → disse, pilhe), and letters before/after the tonic vowel
- **With these letters or syllables**: `m, tr` keeps only words containing all of them (metro, mestre); same rules as the exclusion field
- **Without these letters or syllables**: `l, lhe, i` drops every word containing any of them (accent-insensitive, `*` allowed)
- Onset of the tonic syllable (with phonetic tolerance)
- Vowel pattern, vowel spine
- Consonant sequence (in order) and **consonants in any order** (`td` → dote, tudo, data; with its own tolerance: exact / voicing / liquids & nasals)
- **Vowels in any order** (`o a` → carro, corra)
- Both any-order filters have three modes: **Exatas** (only these, once each — the default), **Com repetição** (only these, repeats allowed: `o a` → carona, corado) and **Contém** (these plus any others)
- Coda consonants (with phonetic feature filters)
- **Meaning** (nouns only): Pessoas, Lugares, Objetos e substâncias, Corpo e seres vivos, Ações e eventos, Conceitos e qualidades, Doenças, Tempo/ciências/artes, Ficcionais, Instituições, Relações e normas — grouped as Concretos / Abstratos / Outros. Pick several to combine them; each chip shows how many of the current results have that meaning (e.g. rhymes for `coração` that are places: estação, região, pavilhão…)
- Word class (noun, adjective, verb, adverb) — from the PortiLexicon-UD lexicon; a word that can belong to several classes (`canto`: noun and verb form) shows up under each of them
- Frequency tier (comum / média / rara) — only has an effect with `?dic=completo`; with the default base every word counts as common (see Known Limitations)

---

## CLI Tools

### Rebuild the corpus index

```bash
node build-corpus.js
# Reads upload/letras_final.json → writes dic/corpus-schemes.json
# Run this after modifying lyrics, adding songs, or changing the phonetic engine
```

### Extract rhyme schemes from individual songs

```bash
node rhyme-extract.js --genre MPB
node rhyme-extract.js --artist "Chico Buarque"
node rhyme-extract.js --song "Construção" --output full
node rhyme-extract.js --index 42
# Options: --genre, --artist, --song, --index, --output
```

---

## Development

### Branches

Work happens on a short-lived branch per change, merged into `main` through a pull request. Never push to `main` directly without explicit instruction.

> ⚠️ The phonetic engine (`silabificar`, `identificarTonica`, `extrairRima`…) is **copy-pasted** into `exp/index.html`, `build-corpus.js`, `rhyme-extract.js`, `song-analysis.html` and `som/engine.js`. A fix to one is a fix to none — see `CLAUDE.md` before touching it.

### Workflow

1. **Clone and run locally:**
   ```bash
   git clone https://github.com/guitorte/ptbr.git
   cd ptbr
   python -m http.server 8000
   # open http://localhost:8000/exp/index.html
   ```

2. **Make changes** in `exp/index.html` (the main app) or supporting files

3. **Rebuild corpus** if you change the phonetic engine or lyrics:
   ```bash
   node build-corpus.js
   ```

4. **Test** by interacting with the app in your browser:
   - Type words to test rhyme finding
   - Switch between Rima, Consoantes and Vogais
   - Use filters to verify scoring logic

5. **Commit and push** to a branch of your own, then open a pull request:
   ```bash
   git checkout -b my-change
   git add .
   git commit -m "Brief, descriptive message"
   git push -u origin my-change
   ```

### Testing the Scoring System

To verify scoring changes, look at high-scoring results in a particular score band. The `calcScore()` function is the single point of truth—all results are ranked by its output.

Example: if you change `rimaPerfeita` weights, run a search for a common word and observe where results fall in the band table (Rima, Quase-rima, Eco forte, etc.).

---

## Known Limitations

- Syllabification is rule-based and may fail on loanwords, proper nouns, or unusual clusters. Special cases it does handle: accented diphthongs (tro·féu, he·rói), hiatus after pro-/co- (pro·i·bir), final -uim (ru·im) and *ao/aos* as one syllable — see `CLAUDE.md`.
- Word classes come from PortiLexicon-UD for 87% of the default dictionary (35% of the rest of `palavras.txt`); words it doesn't know — verbs with attached pronouns (`aventuram-se`), names, typos, rare technical words — fall back to a guess from the word ending.
- Neither word list carries frequency counts. With the default base every word counts as common; with `?dic=completo`, words on the common-word list are "comum" and the rest are estimated from length and suffixes.
- The default base comes from news text: it includes some typos and a few foreign words and brands.
- Only words in the active list can appear as results. A word typed in the search box works as the search word even if it isn't in the list, but it won't show up among the results of other searches. Classifying a word (meaning, class) doesn't add it to the list — see *Which words the app can show* in `CLAUDE.md`.
- The spelling filters (exact beginning/ending, include/exclude) ignore accents but treat `ç` and `c` as different letters: `cao` doesn't find *ação*; type `ção`.
- Corpus stanza matching uses rimaPerfeita string equality — stanzas with identical rhyme arrays are deduplicated per song.
- No support for European Portuguese phonology.

---

## Performance Notes

- **Dictionary load:** 48,298 words, each fully analysed in memory on every page load (measured before the 2026-12-16 additions, at 31,074 words: about 1 s, ~50 MB); the full 145,744-word dictionary takes about 2.6 s and ~160 MB.
- **Corpus index:** 139 KB, loaded on first use of corpus mode.
- **Lyrics lazy-loading:** full song text is fetched only when a corpus card is opened.
- **Scoring:** every dictionary word is scored in memory per search, on the main thread — roughly 0.1–0.3 s per search in Consoantes/Vogais mode. (`som/` does its indexing in a Web Worker.)

---

## Backup & Snapshots

- `backup/exp-<timestamp>/` — snapshots of `exp/` taken before risky engine changes, each with a README naming the source commit and how to restore it.
- Branch `backup/corpus-v1` — an earlier state of the corpus, kept as a restore point.

---

## Related Resources

- **IPA Feature Geometry:** Chomsky & Halle (1968), *The Sound Pattern of English*
- **Portuguese Phonology:** Câmara Jr. (1970), *Estrutura da Língua Portuguesa*
- **Word classes:** Lopes, L., Duran, M., Fernandes, P. & Pardo, T. (2022). *PortiLexicon-UD: a Portuguese lexical resource according to Universal Dependencies model.* LREC 2022, pp. 6635–6643. Data: [github.com/LuceleneL/portilexicon-ud](https://github.com/LuceleneL/portilexicon-ud), MIT licence (`dic/PORTILEXICON-LICENSE`).

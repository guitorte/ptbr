# en/ — the English ear (experiment)

Can the project's idea work in English? This folder holds the answer so far: a **page with a dictionary**
(`index.html`), the engine behind it, the **user's ratings** of English pairs and the rules drawn from them
(2026-12-29 → 2027-01-01). `SESSAO.md` records how it came about, with the user's words.

**Live at https://guitorte.github.io/ptbr/en/** since 2027-01-01 (the user chose the address `/en`).
The first version is also a private page: https://claude.ai/artifact/82UkBbo6p2uoLpPSsT8pgL
Nothing in the app links here, and `exp/` doesn't depend on it.

**The ratings are the valuable part.** The code can be rewritten; the ear behind it can't.

---

## 1. Running it

```bash
pip install msgpack
python3 en/preparar.py                      # only to rebuild or use the CLIs: raw data into en/dados/ (13 MB, not committed)
node en/empacotar.js                        # packs the data for the page (committed); commit again if it changes
node en/palavras.js twine diamond           # rhymes, same consonants, same vowels
node en/frases.js "out of sight"            # phrases, natural first
node en/frases.js --som "out of sight"      # the sound score also counts
node en/frases.js --leve "make it dry"      # only lines at least as easy to say
node en/frases.js --folga "a whole line"    # strong vowels may be near, not equal
node en/testar.js                           # the scorer against the ratings
```

| File | Role |
|---|---|
| `index.html`, `worker.js` | The page (§1b) and the worker that loads the data and searches |
| `SESSAO.md` | Session record: method, sound and sense, the lyric rewritten with the tool |
| `avaliacoes.tsv` | The ratings, with the user's own words where they gave a reason |
| `motor.js` | Reads English by pronunciation; scores two words (`notaPalavra`) or two lines (`notaLinha`), 0–100 |
| `frases.js` | Builds phrases on the beats and strong vowels of the one typed, chaining common word pairs |
| `palavras.js` | Word lists |
| `fluencia.js` | Shows the "brakes" in a line (vowels in a row, consonants piling up) and its fluency score |
| `testar.js` | Shows every rating the scorer disagrees with |
| `preparar.py` | Downloads the sources, builds `dados/` |
| `empacotar.js` | `dados/` → `palavras.json` (39,944 words) + `pares.json` for the page, 5.3 MB |

Reuses `../phonetic-engine.js` and `../vogais.js`; adds **no** copy of the Portuguese engine.

`motor.js` and `frases.js` are dual-mode: `require()` in Node, `criarMotor` / `criarFrases` in the worker.

### 1b. The page

- **One word** → Rima / Quase / Solta / Consoantes / Vogais, commonest first, filtered by class, syllables and
  meaning (WordNet's categories, grouped). **A phrase** (up to 12 syllables) → phrases with the same beats and strong vowels.
- Phrases: **Mais natural ↔ Mais som**, **Fáceis de dizer** (`--leve`), **Vogais parecidas** (`--folga`). Each shows
  Som and Fluência. Som is rescaled so that 78 reads 100.
- Tap a result: hear it, hear it after yours, save (`localStorage['en-guardadas']`), copy, search it.
  No voice on the device → it says so and points to Google Translate.
- Hash = the search: `#twine`, `#out-of-sight`.
- **To update the private copy**: copy `index.html`, `worker.js`, `motor.js`, `frases.js`, `../phonetic-engine.js`,
  `../vogais.js` and `dados/{palavras,pares}.json` into one folder, drop the `../` in `worker.js`, and republish to that address.

---

## 2. Why English is a different problem

- **Spelling doesn't tell the sound** (*though, tough, through, cough*). The Portuguese engine reads
  *love* as lo·ve. So every word is looked up in a pronunciation dictionary.
- **Perfect rhymes are scarce.** For the 20,000 most common words against ~48,000: median **147** in
  Portuguese, **5** in English; with no rhyme at all, 4% against 25%. The Portuguese tool filters
  abundance; an English one relieves scarcity, so near rhymes move to the centre.

---

## 3. The rules, and the pair that taught each one

| Rule | From |
|---|---|
| The consonant *between* vowel and *-l* can vary | unravel / apple |
| A final *d/t* after *n* can drop | crowned / down, twine / find |
| An extra syllable lowers the rank, doesn't eliminate | twine / tiny |
| Two small differences can still pass | beg / back |
| *aw* and *ah* are close; words keep **all** their pronunciations | want / haunt, knot / thought |
| *-vel, -ple* are darker than *-nel* | travel / channel |
| **A vowel followed by *r* or a nasal is its own vowel** | diamond-sharp / eyes of tom; unravel / companion |
| **Strong vowels decide, weak ones barely count** | ball and twine / glorify |
| **Lines need two consonants in common**; more than two adds nothing | labels down / day and house (70) × raise the mouth (30) |

The last one is where English parts from `frase/`: *vowels decide, consonants are free* does not hold.

Four findings with no rule yet:

- **Echo has a cost: ease and speed of saying it** (user, 2027-01-01). *open it up / poem in luck* and
  *make it dry / age is fly* do echo, but "têm um custo diferente, talvez na velocidade ou na dificuldade da
  pronúncia"; "Poem in Luck é bem mais lento de falar do que Open It Up". A low or high vowel can also
  weigh in (as in *travel / channel*). First check: total duration in a robot voice (espeak-ng) does **not** show it
  (*poem in luck* −1%; lines rated yes vary by up to 9%). A robot voice doesn't stumble, so this doesn't refute the ear.
  Next suspect: **how the sounds join** — *o·pe·ni·tup* links consonant to vowel all the way, *po·em* has two
  vowels in a row and *in luck* an n against an l; *age is fly* piles up z·f·l.
  `fluencia.js` counts these brakes. Of the 17 rated lines only two add 2 brakes to the original, *poet is done* (65)
  and *poem in luck* (so-so), and neither is a yes. It doesn't explain the other so-sos.
- **Sound and fluency can disagree.** Asked to choose, the user took *change is bright* over *wake at nine* as
  the echo of *make it dry*, but said the second "parece encaixar melhor de uma outra forma. Talvez na
  velocidade. Ou na fluência". So fluency looks like a score of its own, not a discount on the sound. (3 choices
  so far; in the other two the smoother answer also won, but it shared more of the sounds in the same places.)

- **Rhythm and sound are separate scores.** *open it up / poet is done*: same feet, 65% as sound.
- **Flow is looser than rhyme.** *make it dry / stay alive* works inside a running line, not as a
  rhyme between two lines.

---

## 4. How far to trust it

- **Blind test** (2027-01-01): 12 new pairs, rated by the user after listening, with no guess or score shown.
  The scorer, unchanged, agrees on 3 of 6 words and 4 of 6 lines.
  - Words: a little too harsh. *labels / betrayal* (77) and *dry / fire* (74) are a yes, and it gives
    so-so (under 80). *twine / lion* (65, so-so) is a no for the user, but at least it is its lowest.
  - Lines: one real miss. *open it up / poem in luck* got 78, the maximum; for the user it is among the most
    distant, "por motivos de consoantes". *make it dry / age is fly* (30) is the other one.
- **Round 4**, blind: two sets of four answers, put in order by the user for sound and for fluency.
  - Sound: the scorer gives **exactly the user's order** in both sets (12 of 12 comparisons). Four of them were
    between near-equal scores (1 or 2 points), so part of it may be luck.
  - Fluency: 7 right, 2 wrong, 3 ties. Both misses are *phones can be cut*, which the brake count puts last and
    the user second, ahead of *over this month* and *homes for this month*. Possible reasons: both of those end in
    *month* (n + th), and the count ignores hard sounds and how familiar a phrase is. The user isn't a native speaker.
  - *found at night* comes second in sound "por causa de *night* apenas", and last in fluency: the two scores
    do part ways.
- Before that it agreed with 27 of 28 words and 10 of 11 lines, but it had been tuned on those same pairs.
- In the earlier rounds, **17** ratings were said by the user; the other **30** are Claude's guesses that the
  user, told silence meant agreement, didn't contest. The 12 blind ones are the best evidence here.
- *want / front* and *knot / cut* may rest on a misheard *want*; worth listening again.
- Counting shared consonants is too crude. It is too harsh at times (*make me dry / stay the night* gets 21) and
  too generous at others: *open it up* and *poem in luck* share p and n, and that alone gives full marks.
  Perhaps what counts is **where** the consonants fall. One pair isn't enough to set a rule.
- The vowel distances used for the vowel skeleton (`POS`) are a first guess, never rated.
- Line scores stop at 78; that is the maximum, not a mediocre mark.
- American pronunciation throughout.

---

## 5. What the runs showed

Tested on a whole song lyric, phrase by phrase.

- **Word-pair data fixed most of the grammar.** With vowels and word classes only, *make it dry* gave
  *brakes is high*; chaining common pairs gives *proud to fight*, *here we strive*, *hard to find*.
- **Snippets of 3–4 beats work best.** Whole lines sound right and rarely make sense; a few do come
  out whole (*I want to start a final battle*).
- **It can't choose.** Its first suggestion is often broken (*is just does not*): show a varied list.
- **Natural × sound** is a real choice: natural first reads like speech with a fainter echo; with
  `--som` the endings land harder and the phrases get odder. Both, as a switch.
- **Rare sounds** (*oil*) return nothing without `--folga`; a page should say so and offer it.

---

## 6. Next steps

1. **Fluency as a second score** (built 2027-01-01, `notaFluencia`, shown by `frases.js` as sound/fluency): the
   share of passages between vowels that slide. Half right: see the round 4 result in §4. Missing: how hard the
   sounds themselves are (*month*, *this*), which also depends on who sings.
2. **Leap**: how far the meaning jumps between two lines. See *When the sound is the meaning* in
   `docs/VISAO.md`: each line stands on its own, the meanings are far apart, the sound joins them.
   The score here knows nothing of this, and ranks *high / by* above *high / might*.
3. **Wear**: "in X songs" beside a rhyme, as neutral information — no red mark, no demotion. Built for
   Portuguese on 2027-01-01 (`build-desgaste.js`, shown in `exp/`); English would need an English corpus.
4. **Use the page to write something real** and note what was missing.

English trials of `som/` and `gancho/` ran once, uncalibrated, and weren't kept: see `SESSAO.md` §5.

---

## 7. Data

Committed: `palavras.json`, `pares.json` and `LICENCAS.txt` (credits and full notices; the page links to it). The raw files
stay out. `palavras.json` is offered under **CC BY-SA 4.0**, because wordfreq's data asks for the same licence.

**The one open doubt** is the last row: the package declares Apache 2.0, but its counts derive from a Google corpus
distributed by the Linguistic Data Consortium, whose terms weren't confirmed. The user was told and chose to go ahead. If
anyone objects: delete `pares.json` (phrases stop working) and the last column of `palavras.json`.

| Source | For | Licence |
|---|---|---|
| [CMUdict](https://github.com/cmusphinx/cmudict) | pronunciation | permissive (BSD-style, keep the notice) |
| [WordNet 3.0](https://wordnet.princeton.edu/) | classes, meanings | permissive (Princeton, keep the notice) |
| [wordfreq](https://pypi.org/project/wordfreq/) 3.1.1 | word frequency | data CC BY-SA 4.0 (credit + same licence) |
| [wordsegment](https://pypi.org/project/wordsegment/) 1.3.1 | word and word-pair counts | Apache 2.0 as a package; see the doubt above |

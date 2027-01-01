# en/ — the English ear (experiment)

Can the project's idea work in English? This folder keeps the answer so far: a command-line
prototype, the **user's ratings** of English pairs, and the rules drawn from them
(2026-12-29 → 2027-01-01). There is **no page**: nothing here is linked from the app, and `exp/`
is untouched.

**The ratings are the valuable part.** The code can be rewritten; the ear behind it can't.

---

## 1. Running it

```bash
pip install msgpack
python3 en/preparar.py                      # once: downloads the data into en/dados/ (13 MB, not committed)
node en/palavras.js twine diamond           # rhymes, same consonants, same vowels
node en/frases.js "out of sight"            # phrases, natural first
node en/frases.js --som "out of sight"      # the sound score also counts
node en/frases.js --folga "a whole line"    # strong vowels may be near, not equal
node en/testar.js                           # the scorer against the ratings
node en/desgaste-pt.js                      # how worn each rhyme is in the Portuguese corpus
```

| File | Role |
|---|---|
| `avaliacoes.tsv` | The ratings, with the user's own words where they gave a reason |
| `motor.js` | Reads English by pronunciation; scores two words (`notaPalavra`) or two lines (`notaLinha`), 0–100 |
| `frases.js` | Builds phrases on the beats and strong vowels of the one typed, chaining common word pairs |
| `palavras.js` | Word lists |
| `testar.js` | Shows every rating the scorer disagrees with |
| `preparar.py` | Downloads the sources, builds `dados/` |
| `desgaste-pt.js` | Portuguese, not English: songs per rhyming pair, line-final word and ending |

Reuses `../phonetic-engine.js` and `../vogais.js`; adds **no** copy of the Portuguese engine.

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

Two findings with no rule yet:

- **Rhythm and sound are separate scores.** *open it up / poet is done*: same feet, 65% as sound.
- **Flow is looser than rhyme.** *make it dry / stay alive* works inside a running line, not as a
  rhyme between two lines.

---

## 4. How far to trust it

- It agrees with 27 of 28 word pairs and 10 of 11 lines, **but it was tuned on those same pairs**.
  The 12 `pending` pairs were never rated: they are the real test, and the first thing to do next.
- Only **17** ratings were said by the user. The other **30** are Claude's guesses that the user,
  told silence meant agreement, didn't contest.
- *want / front* and *knot / cut* may rest on a misheard *want*; worth listening again.
- The two-consonant rule is probably too harsh: *make me dry / stay the night* gets 21.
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

1. Rate the `pending` pairs, **listening first** (any text-to-speech, American voice).
2. **Leap**: how far the meaning jumps between two lines. See *When the sound is the meaning* in
   `docs/VISAO.md`: each line stands on its own, the meanings are far apart, the sound joins them.
   The score here knows nothing of this, and ranks *high / by* above *high / might*.
3. **Wear**: "in X of 478 songs" beside a rhyme, as neutral information — no red mark, no demotion.
   The song decides whether a worn pair earns its place. Applies to the Portuguese app first.
4. A page: Natural ↔ Sound switch, separate rhythm and sound scores, rhyme / flow setting, 🔊 per result.

Not carried over from the session: English trials of `som/` and `gancho/` (they ran, uncalibrated).

---

## 7. Data

Nothing in `dados/` is committed. Check each licence before shipping any of it in a page.

| Source | For | Licence |
|---|---|---|
| [CMUdict](https://github.com/cmusphinx/cmudict) | pronunciation | permissive (BSD-style, keep the notice) |
| [WordNet 3.0](https://wordnet.princeton.edu/) | classes, meanings | permissive (Princeton, keep the notice) |
| [wordfreq](https://pypi.org/project/wordfreq/) 3.1.1 | word frequency | data CC BY-SA 4.0 — the kind the project keeps out of the repo |
| [wordsegment](https://pypi.org/project/wordsegment/) 1.3.1 | word and word-pair counts | **not checked** for the count files |

# How the English version came to be — session record

Written 2027-01-01, at the user's request ("armazene todo o conhecimento dessa sessão aqui para que ele
não se perca"). `README.md` says how the tool works; this file keeps the path: what was asked, what was
tried, what was wrong, what the user said. The user's words are quoted as written.

---

## 1. The path

1. **The question**: what would an English version of `/exp` take? The layout and the maths carry over;
   the sound engine doesn't, because English spelling doesn't tell the sound. And rhymes are scarce
   (median 5 per word, against 147 in Portuguese), so near rhymes and phrases become the centre.
2. **A song as test material.** The user brought an English lyric. It isn't kept here (someone else's text,
   public repo); only the short snippets used as tests are.
3. **Simulate before writing code**: a throwaway prototype ran the ideas of `exp/`, `frase/`, `gancho/` and `som/`.
4. **Rounds of rating by ear** (§2), which set the scorer.
5. **Rewriting the lyric** with the tool (§4), which led to the talk about sound and sense (§3).
6. **Saved in `en/`**; "já rimou com…" built for the Portuguese app (PR #66, backup in PR #67).
7. **Blind rounds**, and fluency as a second score.
8. **The page**, `en/index.html`.

---

## 2. Rating by ear: what worked as a method

All ratings are in `avaliacoes.tsv`. About the method itself:

- **Guesses beside each pair** make it quick to answer, but silence then counts as agreement: weak evidence.
- **Blind rounds** (no guess, no score) are the real test.
- **Listening first** matters. *want / haunt* was so-so until the user heard it in Google Translate: "Eu estava
  imaginando o som errado. Erro meu aqui. Funciona sim." A rule built on the first answer had to be reversed.
- **Percentages** teach more than yes or no; **putting lines in order** was the easiest to answer and to compare.
- **Asking why** gave the best finds: "Travel é mais grave do que channel"; "Funcionaria num flow um pouco mais
  prosaico"; "Poem in Luck é bem mais lento de falar do que Open It Up".
- The user's first language is Portuguese. For sound it didn't get in the way; for fluency it is information:
  how easy a line is depends on who sings it.

Mistakes of Claude's worth remembering: reading "works, but less than" as a yes; building a rule on one answer;
presenting a verse as made "from the pieces" when half the words were Claude's; treating sound and sense as
opposites; giving corpus numbers before checking that the songs weren't repeated (478 was really 387).

---

## 3. Sound and sense

The approved text is in `docs/VISAO.md`, *When the sound is the meaning*. What led to it:

The user's example, improvised only to show the point about sound ("não contei nem sílabas nem pé poético"):

> The sun is ten feet high / Suzanne walks past — (1) no sound link
>
> The sun is ten feet high / Suzanne walks by — (2) "ela só rimou"
>
> The sun is ten feet high / You said don't but now I might — (3) "cria uma verdade nova a partir do som"

- "Muitas vezes o som é o sentido": a disconnected line, when the sound fits, "se torna verdadeiro e aquilo
  estabelece sentido".
- Not any rhyme: the magic has to be "digna de ser mágica". *coração / razão* spends a powerful resource on
  "um impacto tipo morno".
- But the pair "pode ser utilizado, desde que a música ou a letra consiga fazer com que esse par realmente valha a
  pena ali". Hence wear as neutral information.

Claude's working notes from that talk (not confirmed one by one by the user):

- Rhyme as a bridge, distance in meaning as the river: a perfect bridge over a puddle impresses nobody.
- Sound alone doesn't do it: *is just does not* gets full marks and creates nothing. Each line must stand on its own.
- Order of work: find the leap first, fit the beats later. A beat is easy to fix, a leap is hard to find, so a
  tool shouldn't throw out a line that trips too early.
- Ways to make a worn pair worth it: shift the meaning of the words; prepare the ground; own the cliché.
- The corpus has one *coração / manjericão*: same tired word, same easy ending, and the listener wakes up.
- Four leaps offered and never judged, after *The sun is ten feet high*: *I never learned to lie* · *You kept my
  other eye* · *The phone has changed its mind* · *We paid for every night*.

---

## 4. The lyric rewritten with the tool

New words on the rhythm and sound of the test song. **Who made what**: the tool generated snippets and scored;
Claude picked, joined and wrote most lines. Whole from the tool: *I want to start a final battle*, *I could save
this guy*, *Try one round*, *High blood count*. Averages out of 78: night train 69, war 71, sea 67, combination 76.

**Blocks 1–3, combination** (closest in sound; the images don't connect)

> When you feel it's like a coin fell / When it comes around, loud and bright? / And in the night it was a short time /
> Can it stay in love, dead asleep?
>
> He said the label is a bus stop / We took the way around, gaining ground / I want to start a final battle /
> And you left her, dressed in black
>
> This love I haunt (This love I haunt) / This love I haunt (Try one round) / This love I haunt (This love I haunt) /
> Won't you go? I could wait and cry, wait and cry, wait and cry, wait and cry

**Another second block, which the last blocks continue**

> You read the paper at the bus stop / You took the train around, late in town / I want to start a life and travel /
> And you left her, dressed in black

**Blocks 4–6**

> I was bound to think of it / And it was all for me to take: / To leave the world in the dying dark /
> I was over the love, I was done with town
>
> This love I haunt (This love I haunt) / I feel you left like a winter fog (Gone by nine) /
> Won't you go? It's a love I haunt (It's a love I haunt) / I keep your bed, and it aches at night /
> Make me cry, make me cry, make me cry
>
> I've been out to think of it / It's gone, as if I was drowned / And I could say I leave the world /
> The dying dark will stay

**The night train**

> When you see the light, the noise fell / And we run around, proud and blind / And in the night it was a long drive /
> Will it take us one breath to leave?
>
> We met the neighbors at the bus stop / We took the train around, changing towns / I lost a part of mine in travel /
> When you get there, send a map
>
> The bus I caught (The bus I caught) / The bus I caught (Night comes round) / The bus I caught (The bus I caught) /
> Won't you phone? I could take the ride, take the ride, take the ride, take the ride

**The war**

> When we reach the line, the boys yell / When the guns are loud, proud to fight / And in the night it was a war cry /
> Will it take the young men to sleep?
>
> He said the nation was a young god / We took the safer ground, stayed in town / I want to start a final battle /
> And you met her dressed in black
>
> The gun I dropped (The gun I dropped) / The gun I dropped (High blood count) / The gun I dropped (The gun I dropped) /
> Won't you go? I could fade and die, fade and die, fade and die, fade and die

**The sea**

> Can you hear the tide, the noise swell / When we run aground, drowned in light? / And in the tide there was a warm light /
> Will it wave above, then recede?
>
> We met the sailors at the front dock / We took the bay around, made no sound / I dropped a box of wine and candles /
> And we slept there, left the map
>
> The sun I watch (The sun I watch) / The sun I watch (Tide comes round) / The sun I watch (The sun I watch) /
> Won't you row? I could sail the night, sail the night, sail the night, sail the night

What it taught: version A (natural first) reads like people talking, with a fainter echo; version B (sound counts) lands
harder and reads odder. Ironing everything into one continuous story was Claude's mistake by the measure of §3.
Still to try by singing: *stay the night* for *make me cry*; *lost* for *haunt*.

---

## 5. The other tools, tried in English

Ran once, uncalibrated, code not kept:

- **`gancho/`**: works almost as is. In the test verse, line 2 caught p t l b d n from line 1 and echoed it strongly
  (*table* inside *labels*: 34, when only 5% of random lines pass 31).
- **`som/`**: *beg* → leg, peg · big, bag, bug · bed, bet, bell. Good for a later version.
- **`frase/`**, free order and palette: *beg like a little dog* → *paradise of divorce*; *faith is down* → *cloud in days*.
- **Consonant skeleton**: *diamond* → *demand*; *unravel* → *reveal, marvel*. It rescues words with few rhymes.
- **Meanings**: WordNet is blunter than the user's classification: 36% of its nouns fall in two or more categories,
  against about 7%.

# VISAO.md — what this project is aiming at

This file records the **foundations** of the project: what it is reaching for, when it is needed
and what is needed then. It is a compass, not a rulebook. In the user's words: it is meant to
inform any future change ("pautará qualquer mudança no futuro"), **but not to bind it**
("não que ele vai pautar obrigatoriamente") — it is there to think with about what the project
could do next.

It is being written **in parts**, one question at a time, in conversation with the user
(started 2026-12-19). Each section says how settled it is. Add to it as the conversation goes on;
when something here changes, say so and keep the date, rather than silently rewriting it.

**How to use it:** before proposing a new feature or a big change, read this. Say which moment
(§3) and which need (§4) the change serves, or say plainly that it serves none of them.

---

## 1. The aim (working draft — confirmed in substance, wording open)

Read from the project's history (76 commits, March–December 2026) and confirmed by the user
as what they are after:

> A tool for people who write songs in Brazilian Portuguese, that hears **how words sound
> together at every scale** — from a single sound to the whole song —, knows **what they mean
> and what class they are**, so the right sound comes with the right sense, is **tuned by how
> real Brazilian songwriters rhyme**, and is **at hand at the moment of writing**, on the phone —
> **a mirror, not a judge**.

Alongside **search** runs a second movement: **drift** — words you didn't know you wanted
(🎲 in `frase/` and `gancho/`, zoom navigation in `som/`, `pescar/`).

**On the name:** "um segundo ouvido" (*a second ear*) was offered as a working label. The user
is undecided — "não sei se eu colocaria nessas palavras, porém também não sei se não colocaria".
Leave it open; a name can come after *when* and *what* (§3, §4) are clearer.

Where each part of the aim shows in the history:

| Part of the aim | Evidence |
|---|---|
| sound, at every scale | rhymes (March) → stress-free consonant/vowel skeletons (Nov) → whole lines, `frase/` (Dec 6) → the flow of a verse, `gancho/` (Dec 12) |
| meaning and class | PortiLexicon classes, the *Sentido* filter, and the user's own hand classification of 13,562 nouns — authorial work: the lexicon as the user sees it |
| tuned by real songs | the lyrics corpus from day one; the "songwriters' ruler" (branch `ccr-9a8ae43f-j99vm6`), weights learned from 4,886 lyrics; `gancho/` calibrated against real verses |
| at hand, on the phone | favourites, export, the `+` button, thumb reach, iOS long-press, filters in the user's order of use |
| mirror, not judge | `gancho/` says it in its own text; the tools show and suggest, the writer decides |

---

## 2. The ladder of scales (observation)

Each page is one rung of zoom:

| Scale | The question it answers | Page today |
|---|---|---|
| sound / syllable | what sounds like this sound? | `som/` |
| word | what rhymes, or shares a skeleton, with this sense and class? | `exp/` |
| line | what line sounds like this line? | `frase/` |
| flow (block / song) | which sounds are in the air, and what catches them? | `gancho/` |
| whole lyric | how does this lyric sound? | `song-analysis.html` (Eco Sonoro) |
| repertoire | how do real songwriters do it? | corpus / ESQ (no button in the app), songwriters' ruler (unmerged branch) |
| drift | words found by chance | `pescar/` (PR #55), 🎲, `substantivos/` |

Gaps the ladder shows (2026-12-19):

- **Repertoire is the weakest rung** — the corpus has no entry point and the ruler sits on a
  branch, yet it is what makes the tool *Brazilian* rather than merely phonetic.
- **No front door** — seven rooms, no hallway; `guitorte.github.io/ptbr/` doesn't show the ladder.
- **The rooms barely talk to each other** — `gancho/` phase 3 (links to `frase/`, `exp/`) is planned, not built.
- **The "ear" is split in five** — the phonetic engine is copy-pasted in five files (see CLAUDE.md).
  If the aim is *one* ear, unifying it is the central structural task, not a cleanup.

---

## 3. The moments of need — *when* it is needed

Hypotheses read from the features the user asked for (each feature is the fossil of a moment when
something was missing). Status per moment.

### Moment 1 — Before: no target · **confirmed by the user (2026-12-19)**

Not knowing yet what you are looking for: wanting raw material, words to rub together, an image
to start from. Clues: 🎲, `pescar/`, browsing `substantivos/`, favourites as a word bank.

**The user's note on this moment** (a peculiarity to keep in mind — *not* a request to change
anything now):

> "Todo o projeto é baseado em busca, e essa é uma etapa em que eu não tenho nem a intenção.
> Beleza, eu posso buscar qualquer coisa no universo de palavras, mas o quê? […] Todo o sistema é
> um buscador, e eu não sei o que buscar, e não tenho o que buscar, e o buscador, de certa forma,
> nessa etapa, é inútil. Isso não significa que ele precise ser mudado."

In short: **a search engine presupposes a question; moment 1 has none.** A search is a shopping
list; moment 1 is walking through the street market to see what is there.

Observation that goes with it (checked in the code, 2026-12-19): almost every "drift" feature is
still a search in disguise — it needs a seed first. The 🎲 in `frase/` draws among the endings of
the phrase already typed; the 💡 in `gancho/` asks for at least one written line; `som/` starts
from a word. **Only `pescar/` (PR #55) needs no input at all**: it opens at a random place in a
list. It is the one tool born for moment 1.

### Moment 2 — During: stuck · *being written with the user (2026-12-19)*

First hypothesis (from the features): the line is almost done but has a **hole with a precise
shape** — the word must end in a certain sound, fit a number of syllables, mean something from a
field, slot in as a noun or a verb. Clues: most commits are filters, and filters that combine
(syllables + ending + sense + class).

**The user's correction — this is the main point of moment 2:** there are countless ways of being
stuck, a few of them recurring, and in most of them **the missing thing is the question itself**.

> "Estar travado é algo que parece ter uma questão, mas não tem. […] Nenhum desses momentos de
> estar travado de fato tem uma questão linguística. Todos os momentos de trava são justamente a
> falta da questão. Em qualquer momento, não só na etapa 1. […] Por que eu estou travado? Onde eu
> estou travado? […] Se eu consigo nomear o problema, se eu consigo definir com precisão qual é o
> problema, eu consigo achar uma solução para ele. Agora, a questão de estar travado muitas vezes é
> não saber nem qual é o problema, nem se há um problema."

- The first recurring way of being stuck **loops back to moment 1**: not even knowing *what*.
- Not 100% of cases, but probably most.
- The user's own analogy: knowing five or six ways to put a website online, trying all of them, and
  it still won't go up — the question becomes *where is the error, what should I even look for?*

In short: **getting unstuck is diagnosis, not search.** The "hole with a precise shape" exists only
*after* the diagnosis; the search tools start there.

Analogies discussed (same structure: a vague feeling that something is wrong → it shows up far
from where it lives → the tools *locate*, they don't answer → once named, it is solved):
**debugging** (error at line 200, cause at line 12; the *rubber duck*: explaining aloud makes you
find it — a mirror, not a judge), **medicine** (symptom vs cause; *referred pain*: the knee hurts,
the hip is the problem — in songwriting, line 7 won't come because line 2 is wrong, or the
chorus idea, or the melody), **mixing** ("it's muddy": mute/solo to isolate, a reference track to
compare). Observation, no plan attached: the project's tools all start at "once named"; `gancho/`
comes closest to *locating* (it solos the sound layer of a verse); nothing plays the rubber duck yet.

*Still open in this part:* the other recurring ways of being stuck that the user remembers.

### Moment 3 — During: flowing · *hypothesis*

Not stuck: wanting to keep the weave going — which sounds are still in the air, what would catch
them. Clue: `gancho/`, born from the user's description of flow "in a spiral".

### Moment 4 — After: revising · *hypothesis*

The text exists; wanting to hear it from outside — is the weave holding, does the meter fit, what
repeats. Clues: `gancho/` as a mirror, Eco Sonoro.

### Moment 5 — Outside the writing: studying · *hypothesis*

How do real songwriters do it; what counts as a good imperfect rhyme in samba, in rap.
Clues: the lyrics corpus, the songwriters' ruler.

---

## 4. What is needed — in moment 2 · *hypothesis*

Not "a rhyme" but **a word that fits a hole with many dimensions at once** — a key that has to
match every notch of the lock:

| Notch | Covered? (2026-12-19) |
|---|---|
| sound (ending, skeleton, vowels) | yes, in several modes |
| size (syllables) | yes |
| shape of the stress (where the strong beat falls, to fit a melody) | exists (*Acentuação*), but under "Outros filtros" |
| meaning (semantic field) | nouns only; not verbs or adjectives |
| grammar (class) | yes |
| register and tone (playful, sacred, slang, formal, regional) | no — and for a word like *bumbum*, half the problem |
| sound texture (a sh, an alliteration) | yes; better since the `x/ch/sh` OR (2026-12-19) |

If this holds, the centre of the project is **solving the hole in a line**, with drift, flow,
revision and study around it.

---

## 5. Open questions

Asked 2026-12-19, not yet answered:

1. Scope: songs in general, or narrower (rap and pagode, where `frase/` and `gancho/` were born),
   or broader (poetry, any writing that cares about sound)?
2. Who is it for — the user alone, or other songwriters too? (Weighs on public lyrics, docs
   language, a home page.)
3. Is the user's noun classification a product of its own (a dataset with a name)?
4. The last 2–3 times the app was opened: what was the user doing just before?
5. When writing, does the melody (or beat) exist already, or do the words come first?
   (Decides whether syllables and stress are hard constraints or soft ones.)
6. Where is the user physically when it is needed — desk, out, instrument in the other hand?
7. When the app doesn't solve it, what happens instead — change the line, search elsewhere,
   ask someone, leave a gap?

**A way to find out:** for a week or two, one line per use of any tool —
*where I was · what I was doing · what I typed · what I wanted · did I find it? · what did I do instead?*

---

## 6. Folder structure (proposal on hold)

Discussed 2026-12-19, **paused** until the questions above are clearer. Principle: *the rooms keep
their addresses; the back of the house gets organised* — pages stay where links already point
(`exp/`, `frase/`, `gancho/`, `som/`, `substantivos/`); what changes is the support material
around them: a front door `index.html` showing the ladder, `scripts/` for the builds, `docs/`
for this file, later `corpus/` (after the lyrics decision, branches `claude/letras-privadas` and
`claude/corpus-mais-letras`) and `motor/` (together with unifying the engine). Not renaming
`exp/` or `dic/`: it would break saved links for appearance only.

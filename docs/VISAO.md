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

### When the sound is the meaning · **confirmed by the user (2027-01-01)**

"Muitas vezes o som é o sentido." When the sound fits, it becomes true and establishes meaning,
even between lines that prose would not connect. A rhyme that only continues the scene just
rhymes; one that joins two distant meanings creates a new truth.

But not just any rhyme: the magic has to be "digna de ser mágica". Rhyme is a moment of overload,
and worn pairs like *coração / razão* tend to spend it on words whose impact is "morno". They
aren't forbidden: they can be used when the song makes the pair worth it there.

Metre is a separate question and can be adjusted afterwards.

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
| drift | words found by chance | `pescar/` (PR #55), 🎲, `subs/` |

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

> **Revised 2026-12-19:** these are not stages in a line but **states one cycles through**, in a
> loop over months and across several lyrics at once — see "The loop, as the user lives it" in
> moment 2. Read the list below as states, not as a sequence. The loop itself is **not the problem
> to solve** (it is the weather everyone who writes lives in); the problem is **not finding things
> interesting** — see "The loop is the weather, not the illness".

### Moment 1 — Before: no target · **confirmed by the user (2026-12-19)**

Not knowing yet what you are looking for: wanting raw material, words to rub together, an image
to start from. Clues: 🎲, `pescar/`, browsing `subs/`, favourites as a word bank.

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

#### Forward or backward

> "O problema tem que ser resolvido para frente ou para trás. […] A letra pode ser resolvida para
> frente com o flow ou para trás para chegar melhor naquele ponto. Isso é uma decisão, não é
> necessariamente um problema. Às vezes o problema é decidir entre os dois […]. Às vezes é possível
> identificar […]. Mas normalmente não é claro."

Part of the diagnosis is *which direction* the fix goes — the line that won't come may need
rewriting three lines earlier (the "referred pain" of the analogies above).

#### Situation: the spontaneous scaffold (the first recurring one; loops back to moment 1)

Writing a flow spontaneously is easy — but spontaneity brings up first what the conscious mind
usually censors: sex, taboo, violence. In the user's words (kept as said, at the user's request):

> "É muito fácil você fazer um flow de uma música, por exemplo, escrevendo coisas do tipo, pega no
> meu pau, comeu a vizinha, comeu todo mundo. […] É muito fácil a pessoa estar tentando expressar
> qualquer coisa e a primeira coisa que vem ser dar um tiro em alguém, sabe? Tipo, pega no meu pau,
> tipo, vou comer teu cu."

The user's reference: Keith Johnstone's ***Impro*** (*Impro: Improvisation and the Theatre*), on the
thoughts the inner censor holds back — Johnstone argues that the censor blocks precisely the obscene
and the violent, and that trying to be *original* kills spontaneity (problem 1 below).

> "Pra conseguir estabelecer um flow e a estrutura de palavras e mais ou menos pra onde a coisa
> vai, funciona muito bem. O problema, de fato, agora, então, é que eu posso fazer um flow dessa
> forma, só que como é que eu transformo ele num flow que não vai me dar cadeia, por exemplo?"

That raises two problems:

1. **Starting differently kills the spontaneity.** "Você perde a espontaneidade tentando adivinhar
   qual é a melhor próxima linha possível. O que te deixa sem saber se o problema está na sua
   linha, na linha anterior ou em você não achar uma próxima linha" — back to diagnosis.
2. **Attachment to the scaffold.** The user's example line: *passo noites em claro / duro de pó*.
   The slash marks a change of sonic character, not a line break: the first block more fluid,
   liquid; the second harder, explosive (D, P), "espavitado"; and the R of *duro* links back to
   *claro*. ("Mais ou menos tudo isso teria uma explicação que está embrionária, ou é o que estou
   tateando, naquela parte do flow que você identificou no projeto.") Replacing it — the line
   can't open a song — means finding "uma outra palavra igual a claro que não seja claro, uma outra
   expressão igual a duro de pó que não seja duro de pó […] Ou seja, você está diante de um
   problema impossível. Porque a coisa que você está procurando é justamente a coisa que você
   acaba de escrever." What remains is accepting, or deciding how, that the spontaneous flow worked
   but "só pode ser aquilo que você fez".

And that **reopens moment 1**, deeper: what do I want to say? Does this have a message?
"Como é que eu faço nonsense, literalmente, a não ter sentido, mas parecer que ele tem sentido?"

#### The bottom line (user, 2026-12-19)

> "Se você sabe mais ou menos o que você quer fazer na música, para que a música é, para quem a
> música é, ou se você já tem a ideia bem amarrada na cabeça, dá pra escrever uma letra em, sei lá,
> 15 minutos. E aí, mais tarde, ir aperfeiçoando […]. O problema é que a maior parte do tempo não se
> tem nada. Não há nada a ser dito, não há nada que você queira dizer, não há nenhuma mensagem, nada
> parece ser interessante, e mesmo que você saiba quais são todas as estruturas disponíveis no
> gênero […], isso, embora pareça ajudar, não ajuda porra nenhuma."

These problems "parecem ridículos, mas são basicamente 100% dos problemas que tem na hora de
escrever".

Observations, no plan attached:

- The scaffold is a classic songwriting practice, and so is its cost: McCartney wrote the melody of
  *Yesterday* singing "scrambled eggs" as a placeholder; the final lyric kept the **shape** (three
  syllables, stress on the first), not the sounds.
- The user described the line at a level **above the sounds** — a fluid block, then an explosive
  one, an R stitching them — its *character*, not its letters. The search tools only look for the
  *same sounds*, which is why the search hands back what was already written. That level of
  description is what `gancho/` gropes toward ("embrionária").

#### The main situations of being stuck (user, 2026-12-19 — the user is still weighing whether these cover it; a 4th came right after)

1. **Not knowing where to start.**
2. **Adapting a lyric or a flow that already exists** (the spontaneous scaffold above).
3. **What flow is possible here? What is a good flow?** — "Eu tenho essa frase aqui que tem um flow
   legal, mas beleza, o que eu faço com isso? Porque aí o problema não está só na próxima linha,
   está nas próximas. Então, beleza, eu posso resolver uma segunda linha, mas pra onde ela vai? […]
   Como é que eu vario isso? Esse é um terceiro problema, mas ele ainda é estar travado, mas me
   parece que ele está diluído nos outros dois."

4. **Living up to a powerful line** (added by the user right after) — the line is the destination:

   > "Às vezes você tem uma linha, você tem uma ideia, você tem um gancho, uma expressão que ela
   > poderia muito bem ser o título de uma música, que por si só […] é uma linha poderosa […]. A
   > questão é, como é que eu chego nisso? […] Como é que eu faço isso de forma que seja à altura
   > dessa linha e eu não cague isso? Porque quando você tem uma expressão boa, o trabalho da letra
   > não é você achar uma letra boa, é você não cagar. E conseguir chegar naquela expressão de uma
   > maneira que você não tenha cagado ela no meio do caminho."

   The inverse of the scaffold: there the line is good in sound but can't stay; here it is so good
   it *must* stay, and everything has to rise to it. The direction is known — **backward** — and it
   is still hard: knowing the direction doesn't settle being stuck; the missing question is *what
   leads to this line*. Analogy: the **punchline** — the setup must lead to it, not give it away,
   and not compete with it; the danger is in the middle of the road (a verse that spends the line
   early, a weaker image that cheapens it, a showier line that steals its moment). Known practice:
   Nashville's **"title first"**; Pat Pattison's **"boxes"** (*Writing Better Lyrics*) — each verse
   moves the story so the hook comes back meaning something new.

   **The user's sharpening** (2026-12-19): the punchline analogy assumes a setup exists.

   > "O problema aqui é que você tem a punchline, mas você não tem o resto. Você tem a surpresa,
   > você tem o twist, mas você não tem o plot."

   A twist is only a twist *relative to* an expectation the plot built; alone, the line's force is
   potential, waiting for a context to overturn. So the question behind "what leads to this line"
   may be: **what does this line overturn, answer or reveal?** — inventing the plot backward, from
   the twist. Anchor: Edgar Allan Poe, *The Philosophy of Composition* (1846), says he wrote
   *The Raven* from the end — the effect and the refrain "Nevermore" first, then the poem built
   backward so the word lands with full weight; mystery writers likewise start from the solution
   and plant the clues.

#### The bad intention: "I want to write a good lyric" (user, 2026-12-19)

Back to intention: sometimes there is none at all (just exploring); sometimes there is one, and it
is the worst kind.

> "Tem momentos que você tem uma intenção que ela é completamente merda, porque a sua intenção é:
> eu quero fazer uma letra boa. É só isso […]. O que significa fazer uma letra boa? Bom, esse é o
> problema […], você não tem a mínima ideia do que é uma letra boa. Mas você sabe que uma letra boa,
> para ser boa, ela tem que ser uma letra que ninguém mais fez. Ou seja, boa sorte. Você está
> tentando definir um critério de que é uma letra boa, mas esse critério tem que gerar uma coisa
> que é novidade."

The problem, as discussed (to be confirmed by the user): **a judgement disguised as an intention.**

1. **A criterion, not a direction** — "good" says how to judge a lyric once it exists, not how to
   make one (setting off for "a nice place").
2. **A negative criterion** — "nobody has done it" only eliminates; the infinite minus the known is
   still infinite: no gradient, no warmer/colder.
3. **The new can't be specified in advance** — Meno's paradox (Plato): how do you search for what
   you don't know? It collides with the project's nature: a search engine needs a query, and "the
   new" is a self-contradictory query.
4. **Aiming at it directly sabotages it** — originality behaves like what Jon Elster calls "states
   that are essentially by-products" (sleep, spontaneity): the harder you try, the further it gets.
   Johnstone again: trying to be original kills spontaneity. The intention seats the judge before
   the writer — the inner censor dressed as a goal.

The contrast is the user's own: knowing *what the song is for, for whom, what the idea is* gets a
lyric written in 15 minutes. Those are **generative** intentions (about subject, function,
audience: they point somewhere). "Make it good" is **evaluative** (about quality: it points
nowhere). The problem is not lacking an intention but having one of the wrong kind.

**Can an evaluative intention become a generative one? The user's answer: no.**

> "Eu diria que não. Pela minha experiência, pela experiência da maioria das pessoas que eu
> conheço, é você ter critérios de análise, você saber mais ou menos o que funciona e o que não
> funciona, o que faz uma letra ser boa ou não, é completamente irrelevante e você só vai saber isso
> depois que você fez a letra. Seja pelo fato de você ter gostado dela, mais alguém ter gostado, ela
> ter funcionado. […] Mas, quando você está escrevendo a letra, na maior parte do tempo você não tem
> a mínima ideia, tanto que você está todo o tempo mexendo naquela letra, sempre insatisfeito."

*(Corrected 2026-12-19: the voice transcription had "relevante"; the user meant **irrelevante** —
having criteria is irrelevant while writing; they only show up after the lyric exists.)*

#### The loop, as the user lives it (verbatim, 2026-12-19)

> Vou trocar essa coisinha aqui. Não, agora eu vou trocar aquela coisinha ali. Vou adicionar esse
> negócio, porque tem uma ideia. Eu quero adicionar uma ideia nova. Ah, mas para adicionar essa
> ideia nova, agora a letra não faz tanto sentido, mas agora eu estou apegado nessa ideia nova.
> Então eu vou ter que trocar uma coisinha lá no início. Mas se eu trocar o início, eu gostei
> daquele início. Então eu tô no problema, porque eu quero a ideia nova e eu quero o mesmo início.
> Só que os dois não fazem sentido. Vou adicionar mais uma coisinha, vou tirar uma coisinha agora.
> Não gostei dessa letra. Essa letra é horrível, sou um fracasso, sou uma piada, sou péssimo. Vou
> deixar isso aqui pra fazer depois. Vou fazer uma outra letra agora. Já sei, vou mudar
> completamente o sentido daquela letra. 4 meses depois você volta a essa mesma letra. E aí você
> se lembra por que você travou. Vou mudar mais uma coisinha. Vou cortar essa linha. Ah, eu tava
> apegado nisso aqui. Agora que eu me lembrei que eu estava apegado nisso aqui, eu estou apegado
> de novo. Mas vou adicionar mais uma coisinha para comunicar. Vou adicionar uma coisinha. Vou
> mudar o título da letra agora. O refrão tá uma merda, mas se eu mexer no refrão, eu vou ter que
> escrever o refrão de novo. Eu vou ter que escrever, aí vou ter que pensar, aí vou ter que
> trabalhar. Isso é horrível. Eu estou há 6 meses preso nessa letra, mas pensando e travado o
> tempo todo. Mas a ideia de pensar, trabalhar e ter que fazer é horrível. Vou editar o refrão.
> Como é que eu sei que o refrão ficou bom? Porque eu gostava do outro. Só que o outro era ruim,
> mas eu gostava dele. Mas ele era ruim. Esse outro novo agora pode funcionar melhor, parece
> funcionar melhor. Mas eu ainda estou apegado no anterior. E se eu fizesse um concurso público?
> Se eu fizesse uma faculdade de medicina, será que dá tempo ainda? Será que as pessoas me levam a
> sério como letrista? Eu não sei se eu me levo a sério como letrista ou não me levo a sério como
> letrista. Vou tirar mais uma coisinha dessa letra. Vou deletar todas as letras que eu já
> publiquei e vou tirar todas as minhas músicas online. Olha, uma deu certo, eu sou um gênio. Vou
> editar uma coisinha aqui. Não, essa letra está ruim. Aquela letra está ruim também. As pessoas
> gostaram daquela, deu certo, mas as pessoas gostam das coisas erradas. Opa, me lembrei de uma
> coisinha que eu vou adicionar naquela outra letra.

What it shows (reading discussed with the user):

- **The unit of work is the "little thing"** — swap, add, cut a *coisinha*; the big job ("vou ter
  que pensar, vou ter que trabalhar. Isso é horrível") keeps being postponed *by* the little ones.
  Tinkering feels like work and works as a way to avoid the real one.
- **Attachments that clash** — the new idea *and* the old opening, which don't make sense together.
  Stuck not for lack of material but because two loved things won't fit side by side.
- **Time doesn't dissolve attachment, it reactivates it** — back after four months, you remember
  why you got stuck, and get attached again.
- **The inner judge is biased** — "Como é que eu sei que o refrão ficou bom? Porque eu gostava do
  outro. Só que o outro era ruim, mas eu gostava dele": judgement mixed with habit.
- **The verdict on the lyric slides into a verdict on oneself, and swings** — "sou um fracasso" →
  concurso público, medicina → "eu sou um gênio" → "as pessoas gostam das coisas erradas". Outside
  opinion isn't trusted either way.
- **Never one lyric at a time** — lyrics cross-pollinate, on a scale of months.

**Consequence — §3 revised (2026-12-19; the user then added that the loop is not the problem, see
below):** the moments are not stages in a line (before → during →
after) but **states one cycles through**, in a loop with no exit condition: "good" is known only
afterwards, so "done" is never defined (the line usually attributed to Paul Valéry: a poem is never
finished, only abandoned). A spiral — the same shape the user gave flow in `gancho/`. And this is
the strongest argument for **mirror, not judge** (§1): the writer already carries a harsh, unstable
judge inside; a tool that judged would add one more voice to it.

#### The loop is the weather, not the illness (user, 2026-12-19)

> "Esse looping é uma bosta, mas é que ele não tem que ser resolvido. Eu não conheço um único ser
> humano que escreva letras que não passe por esse mesmo processo e que no fundo seja justamente
> por causa desse processo que eu consigo escrever as coisas. Ou seja, esse processo é uma bosta,
> mas eu não sei se ele pode ser melhorado ou se ele deve ser melhorado, porque o conflito, a
> tensão, a incerteza, várias questões assim fazem parte da coisa. Então isso é meio que o dia a
> dia. Ele é a sensação geral do problema, mas ele não é exatamente o problema. O problema é você
> não conseguir achar as coisas interessantes. O problema é você não ter a ideia. O problema é você
> nunca chegar a: isso aqui parece ser interessante, sabe? […] O processo ser bosta é simplesmente o
> fato de o processo ser bosta."

This **corrects** the reading above: the loop is not the thing to fix. It is the climate everyone
who writes lives in, and partly *why* things get written (a sailor doesn't fix the sea). **The
problem is not finding things interesting** — not having the idea, never reaching "this looks
interesting".

**Good vs interesting** (reading discussed with the user):

| | good | interesting |
|---|---|---|
| when | *after* — a verdict on the finished lyric | *during* — a spark along the way |
| what it does | judges | pulls: you want to follow it |
| kind | evaluative | generative |

The evaluative intention can't be converted (the user's answer above) — and "interesting" may be
the generative signal it lacks: a different word because it is a different thing. The problem is
not a missing criterion but a missing **encounter** with the interesting.

Observations, no plan attached:

- **The loop is not to be optimised** — no "more efficient process", progress bars, streaks,
  productivity goals. The tool shouldn't try to cure the weather.
- **Where the tool could act is the encounter with the interesting** — back to moment 1, drift,
  `pescar/`.

Observation: the first three read as **start**, **transform** and **develop**. The third is what musicians
know as having a riff but no song — a motif that needs repetition, variation and contrast to become
a structure. All three come back to the missing question of §3: what to say, and where it goes.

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
(`exp/`, `frase/`, `gancho/`, `som/`, `subs/`; the last one is the one exception so far: the user
renamed it from `substantivos/` on 2026-12-20); what changes is the support material
around them: a front door `index.html` showing the ladder, `scripts/` for the builds, `docs/`
for this file, later `corpus/` (after the lyrics decision, branches `claude/letras-privadas` and
`claude/corpus-mais-letras`) and `motor/` (together with unifying the engine). Not renaming
`exp/` or `dic/`: it would break saved links for appearance only.

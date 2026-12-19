# Verb layers — how much each part of the conjugation weighs (2026-12-19)

Question behind it: some groups of words add value to the dictionary but also make it much more
cluttered. Before deciding what to include, how big is each "layer" of the conjugation?
Counted by `camadas.py` (this folder), from the 2,844 regular verbs of `verbos-infinitivo.txt`.

## The short answer

The clutter is mostly **not in the dictionary**. The 2,844 regular verbs could generate
**148,253 forms**; the default base (48,298 words) has **15,237** of them — **9,157 only verbs**,
6,080 also nouns/adjectives (`casas`, `contas`, `animado`), which stay in any case. `palavras.txt`
has almost no conjugated forms (3,223 verb-only, mostly infinitives). So the decision is less about
cleaning up and more about **whether, and which forms, to generate**.

## Layer by layer

Forms that belong **only** to that layer (a form shared between layers — `amamos`, `amaram`,
`amar` — is counted in none).

| Layer | Possible | In the base, verb only | Also noun/adjective (stays) |
|---|---|---|---|
| **vós** (all tenses) | 28,043 | 10 | 71 |
| **tu** (all tenses) | 25,133 | 36 | 367 |
| mais-que-perfeito (`amara`) | 11,280 | 33 | 3 |
| imperfeito do subjuntivo (`amasse`) | 14,082 | 157 | 1 |
| futuro do pretérito (`amaria`) | 14,220 | 208 | 37 |
| futuro do subjuntivo / inf. pessoal (`amarmos`) | 11,369 | 257 | 23 |
| futuro do presente (`amarei`) | 17,055 | 324 | 4 |
| **nós** (all tenses) | 22,610 | 333 | 0 |
| presente do subjuntivo | 13,466 | 501 | 348 |
| pretérito imperfeito | 14,108 | 554 | 27 |
| gerúndio (`amando`) | 2,844 | 728 | 19 |
| presente do indicativo | 10,941 | 838 | 877 |
| pretérito perfeito | 11,026 | 1,109 | 5 |
| particípio fem./pl. (`amada`, `amados`) | 8,526 | 23 | 2,114 |
| particípio masc. sg. (`amado`) | 2,842 | 9 | 1,768 |

Outside the table: **verb + pronoun** (`guardá-lo`, `afastando-se`) 658 in the base, 0 in
`palavras.txt`; **irregular verbs and families** (119: `ser`, `ter`, `manter`…) 945 forms in the
base; **infinitives** 2,932.

## What it shows

- **tu and vós are where the clutter would come from**: 53k forms if generated, 46 in the base
  today. Removing them changes nothing; adding them doubles the bulk.
- What the base has is **news-text past tense**: perfect (`passou`), gerund, present, imperfect.
  The mais-que-perfeito shows up only in journalistic writing (`crescera`, `acontecera`).
- **Participles barely live as verbs** — only 9 masculine-singular ones are not also adjectives.
  Supports treating them as `adj` (decision still open).
- Example, `amar`: 52 distinct forms, 14 in the base (`amo ama amamos amam amou amaram amarei
  ame amasse amar amando amado amada amados`); `amei`, `amava`, `amas` are missing. Family:
  ~25 related words (`amor`, `amante`, `amável`, `amoroso`, `amavelmente`, `desamor`,
  `enamorado`…; same Latin root: `amigo`, `amizade`, `inimigo`). Look-alikes that are *not*
  family: `amarelo`, `amargo`, `amarrar`, `amassar`, `amadurecer`, `amanhã`.

## Options considered (no decision yet)

1. **Keep the base as it is** — ~10.8k verb-only forms (~22% of the base) + 2,932 infinitives.
2. **Group by infinitive** — show `amar` with its forms folded under it; less clutter, though the
   conjugated forms still rhyme on their own.
3. **Generate a "spoken" set** — per verb, only what people say and sing: eu/você/nós/vocês in
   present, perfect and imperfect, plus the gerund (~30 forms per verb). Fills gaps like
   `amei`, `amava`.
4. **Generate everything** — correct, but +130k forms and the most cluttered.

Caveats: layering is exact for regular verbs only; irregulars count in the total. Shared forms are
in no single row, so each row is "what dropping only that layer would remove".

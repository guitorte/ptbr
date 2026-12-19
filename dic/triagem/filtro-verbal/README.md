# dic/triagem/filtro-verbal/ — verb lists and the grammar filter (2026-12-19)

A record of the work done on 2026-12-19, kept so it doesn't have to be redone. **Nothing here is
loaded by the app.** It all refers to the default base of `exp/` (`k-palavras.txt` +
`acrescimos.txt`, 48,298 words) and to `dic/substantivos-sentidos.csv` as it was on that day.

## Files

| File | What it is | Count |
|------|-----------|-------|
| `verbos-exp.txt` | Exactly what the **Verbo** filter of `exp/` shows: every word that *can* be a verb form (PortiLexicon classes, plus `calcClasse`'s ending guess for the ~11% the lexicon doesn't know). Includes homographs (`casa`, `governo`, `para`) and 324 guesses, some of them typos | 19,486 |
| `verbos-infinitivo.txt` | Only infinitives: words of the Verbo list that PortiLexicon has as `VerbForm=Inf` with form = lemma. All end in `r`; `fizer`/`quiser`/`puder` (future subjunctive) are out, `ser`/`ter`/`ir`/`pôr` in. The 262 `-r` words known only through the guess (`clicar`, `digitalizar`, but also `acbar`, `affair`) are left out | 2,932 |
| `palavras-sem-categoria.txt` | Words of the base that are **not in the CSV at all** (any section, section 5 "Ruídos" included) | 23,404 |
| `substantivos-sem-categoria.txt` | Of those, the ones the app treats as nouns (`classes` includes `sub`) | 872 |
| `substantivos-revisados.tsv` | `palavra<TAB>código[ código]` for the 2,890 words of a first, wrong "nouns without category" list (it ignored section 5, so 2,018 of them were already in the CSV). The user had them labelled (Gemini); Claude revised the labels: CSV wins where the word is in it (+6 suggested second codes: `vinha lug`, `pus obj`, `surdina obj`, `xingo aca`, `prós con`, `contras con`), person nouns `adj → pes` following the CSV (`-ista`, conditions, `glutão`…), ~40 plain errors fixed (`anu`/`jia` → `ser`, `cabido` → `ins`, `arcano` → `con`, `ola` is not a typo, English → `err`), `melódica`/`melódico` added | 2,890 |
| `revisao-mudancas.txt` | Every change of that revision, `palavra: antes → depois (motivo)` | 223 |
| `filtro-verbal.txt` | The 23,404 uncategorized words split by **grammatical deduction** (below), readable, A–Z per section, infinitive in parentheses | 23,404 |
| `filtro-verbal.tsv` | The same, `palavra<TAB>balde<TAB>infinitivo(s)` | 23,404 |
| `filtro-adjetivos.txt` / `.tsv` | 2nd step: the `nao` pile's adjective-only words, split by ending (below) | 3,997 |
| `conjuga.py` | The conjugator | |
| `filtro_verbal.py` | Rebuilds every file above except the two revision files and the adjective step | |
| `camadas-verbais.md` | How much each layer of the conjugation weighs (vós, tu, each tense, participles) and the options for what to include — a note for a decision not yet taken | |
| `camadas.py` | Rebuilds the counts of `camadas-verbais.md` | |
| `filtro_adjetivos.py` | Rebuilds the adjective step from `filtro-verbal.tsv` (run after `filtro_verbal.py`) | |

Rebuild (from the repo root):

```bash
git clone --depth 1 https://github.com/LuceleneL/portilexicon-ud /tmp/portilexicon-ud
python3 dic/triagem/filtro-verbal/filtro_verbal.py /tmp/portilexicon-ud
```

## The grammar filter

Generation, not analysis: every form of every accepted infinitive is generated, then looked up.

1. **Infinitives** — the 2,932 above + the irregular table, plus PortiLexicon lemmas that have at
   least one *unmistakably verbal* form in the base (`-aram`, `-ando`, `-ávamos`, `-ou`, `-ava`…;
   ~100 verbs such as `adensar`). Without that evidence a lemma is not used: PortiLexicon has
   thousands of rare lemmas that make nouns look like verbs (`abade` ← `abadar`).
2. **Regular conjugation** — every tense and person of `-ar`/`-er`/`-ir`, gerund, participle
   (4 forms), with spelling changes: `ficar → fiquei`, `pagar → paguei`, `começar → comecei`,
   `conhecer → conheço`, `proteger → protejo`, `seguir → sigo`; vowel alternation in `-ir`
   (`sentir → sinto`, `dormir → durmo`, `subir → sobe`); `-ear → -eio`; hiatus accents
   (`incluído`, `saímos`, `construíam`; the unaccented forms are not generated); `-uzir → traduz`;
   `-air → saio`; irregular participles (`aberto`, `escrito`, `preso`, `morto`, `pago`…).
3. **Irregulars** — table for `ser estar ter haver ir vir fazer dizer trazer poder querer saber
   caber ver dar pôr ler crer rir valer` + partial ones (`perder`, `pedir`, `ouvir`…); families
   inherit by prefix (`manter`, `compor`, `desfazer`, `prever`, `intervir`), personal infinitives
   included (`dizerem`, `darmos`).
4. **Clitics** — `amá-lo`, `fazê-lo`, `pô-lo`, `manteve-se`, `dar-lhe-ei`.
5. **Piles**, using PortiLexicon's classes for the word:

| Pile (`balde`) | Rule | Count | Suggested label |
|---|---|---|---|
| `vrb` | a finite form, infinitive, gerund or clitic form, and the word can't be a noun or adjective | 10,527 | `vrb` (section 5) |
| `part` | only a participle reading, not a noun | 3,178 | `adj` (section 5 "Adjetivos e particípios") |
| `amb_sub` | verb form that can also be a noun | 191 | human check; may get a meaning |
| `amb_adj` | verb form that can also be an adjective | 167 | human check |
| `nao` | no verb reading | 9,341 | next step |

**Check against PortiLexicon** (on the 23,404): agrees on 13,407; the filter adds 637 clitic forms
PortiLexicon doesn't list; PortiLexicon has 895 the filter rejects — mostly adjectives it
over-generates as verbs (`vasto`, `maduro`, `apto`) and participles of verbs with no other form in the base.

Known noise: a few typos read as rare verbs (`abandou` ← `abandar`). The `nao` pile is mostly
adjectives (~4,000), adverbs (~1,600, half in `-mente`) and words no lexicon knows (2,870: typos,
foreign words, demonyms like `londrinenses`).

## 2nd step: adjectives by PortiLexicon class (2026-12-19)

`filtro_adjetivos.py` takes the `nao` pile (9,341) and keeps the words PortiLexicon gives as
**adjective and nothing else** (code `a`): 3,997. They are split by ending, because the CSV shows
that PortiLexicon's "adjective only" misses many noun readings — of the 347 `a`-only words already
in the CSV, 345 were classified as nouns (`abusador`, `acreano`, `anabolizante`, `ansiolítico`):

| Pile (`pilha`) | Rule | Count | Suggestion |
|---|---|---|---|
| `adj` | no noun-prone ending | 2,403 | `adj` |
| `adj_conf` | `-ante/-ente`, `-ico`, `-ário/-eiro`, `-ado/-ido`: almost always adjectives, sometimes nouns (`siderúrgica`, `refratário`) | 1,314 | check |
| `pes_conf` | `-dor/-tor/-triz`, `-ista`, demonyms (`-ense`, `-ano`, `-ês`…): the CSV usually puts these in Pessoas, but some are plain adjectives (`desanimador`, `otimista`) | 280 | check |

Left out on purpose: code `av` (616; PortiLexicon also says verb, the conjugator didn't confirm
it). In the CSV those are nearly all action nouns (`cavalgada`, `chicotada`, `baforada`).
Known misses in `adj`: a few nouns with no telling ending (`cômoda`, `vestal`).

## Written into the CSV (2026-12-19)

The 872 words of `substantivos-revisados.tsv` that had no CSV row — every noun of the base without
a category — were inserted into `dic/substantivos-sentidos.csv` (876 rows, `sugestão Claude`,
alphabetical position, existing lines untouched) and `sentidos.txt` was rebuilt: **166 words gained
a meaning** (125 Pessoas, 11 Conceitos, 8 Objetos, 7 Tempo/artes, 4 Corpo/seres, 4 Ações, 3
Instituições, 2 Relações, 1 Lugar, 1 Doença) and **706 went to section 5** (636 adj, 62 vrb, 8 err).
`substantivos-sem-categoria.txt` (872) is now a historical list. Not written: the 6 suggested
second codes for words already in the CSV (`vinha lug`, `pus obj`, `surdina obj`, `xingo aca`,
`prós con`, `contras con`), and the filter piles (`filtro-verbal`, `filtro-adjetivos`).

## Not done yet

- Deciding which verb forms belong in the dictionary at all — see `camadas-verbais.md`.

- Writing any of this into the CSV (section 5 rows for the `vrb`/`part` piles) — waiting for the
  user's decision on participles → `adj`.
- The next filters for the `nao` pile: adjective endings, `-mente` adverbs, typo detection
  (missing accent `sabado`, `obsessao`; words glued together `econômicae`).

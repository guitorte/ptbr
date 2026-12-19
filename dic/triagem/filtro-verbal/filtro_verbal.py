#!/usr/bin/env python3
"""
filtro_verbal.py — refaz as listas de dic/triagem/filtro-verbal/ a partir dos dados do repositório.

    git clone --depth 1 https://github.com/LuceleneL/portilexicon-ud /tmp/portilexicon-ud
    python3 dic/triagem/filtro-verbal/filtro_verbal.py /tmp/portilexicon-ud

Rodar na raiz do repositório. Lê dic/k-palavras.txt, dic/acrescimos.txt, dic/classes-comum.txt,
dic/substantivos-sentidos.csv e, do PortiLexicon-UD, VERB.tsv e AUX.tsv. Escreve nesta pasta:

  verbos-exp.txt                 o que o filtro "Verbo" do exp/ mostra na base padrão
  verbos-infinitivo.txt          só os infinitivos (todos terminam em r)
  palavras-sem-categoria.txt     palavras da base que não estão no CSV (em nenhuma seção)
  substantivos-sem-categoria.txt as que, dessas, o app trata como substantivo
  filtro-verbal.txt / .tsv       as sem categoria separadas por dedução gramatical (ver README.md)

A conjugação está em conjuga.py, ao lado.
"""
import collections, csv, json, os, re, sys, unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from conjuga import conjugar, partes_encliticas, IRR  # noqa: E402

if len(sys.argv) < 2 or not os.path.exists(os.path.join(sys.argv[1], 'VERB.tsv')):
    sys.exit('uso: python3 dic/triagem/filtro-verbal/filtro_verbal.py <pasta do clone do PortiLexicon-UD>')
PL = sys.argv[1]
DIC = 'dic'


def ler(nome):
    with open(os.path.join(DIC, nome), encoding='utf-8') as f:
        return f.read()


# ── Base padrão: mesma limpeza de _listaBaseComum (exp/index.html) ───────
ENTRADA_OK = re.compile(r"^[a-zà-öø-ÿ'\-]+$")
LETRA = re.compile(r'[a-zà-öø-ÿ]')
LIXO_BASE = re.compile(r"^['-]|['-]$|--|^[a-zà-öø-ÿ]-(?:[oa]s?|l[oa]s?|n[oa]s?|vos|me|te|se|lhes?)$")
texto = ler('k-palavras.txt') + '\n' + '\n'.join(l for l in ler('acrescimos.txt').split('\n') if not l.startswith('#'))
BASE, vistas = [], set()
for bruto in re.split(r'\r?\n', texto):
    w = bruto.strip()
    if (len(w) < 2 or w != w.lower() or not ENTRADA_OK.match(w) or not LETRA.search(w)
            or LIXO_BASE.search(w) or w in vistas):
        continue
    vistas.add(w)
    BASE.append(w)

# ── Classes: classes-comum.txt + palpite pela terminação (calcClasse) ────
LEX = {}
for linha in re.split(r'\r?\n', ler('classes-comum.txt')):
    if not linha or linha[0] == '#':
        continue
    cod, ws = linha.split('\t', 1)
    for w in ws.split(' '):
        if w:
            LEX[w] = cod
COD = {'s': 'sub', 'a': 'adj', 'v': 'vrb', 'd': 'adv', 'o': 'outro'}


def calc_classe(p):
    """Cópia de calcClasse (exp/index.html) — só vale para palavras que o léxico não conhece."""
    n = len(p)
    regras = [
        (r'mente$', 0, 'adv'), (r'(?:ção|são|xão)$', 0, 'sub'), (r'(?:dade|tude)$', 0, 'sub'),
        (r'(?:ismo|ista)$', 0, 'sub'), (r'(?:eiro|eira)$', 0, 'sub'), (r'(?:agem|igem)$', 0, 'sub'),
        (r'mento$', 0, 'sub'), (r'(?:ência|ância|encia|ancia)$', 0, 'sub'), (r'(?:ança|ença)$', 0, 'sub'),
        (r'eza$', 0, 'sub'), (r'ura$', 4, 'sub'),
        (r'(?:logia|grafia|nomia|metria|fobia|filia|cracia|terapia|scopia|algia|mania|latria|genia)$', 0, 'sub'),
        (r'(?:oso|osa|ivo|iva)$', 0, 'adj'), (r'(?:ável|ível)$', 0, 'adj'), (r'vel$', 5, 'adj'),
        (r'nte$', 5, 'adj'), (r'(?:ório|ória)$', 0, 'adj'), (r'(?:olar|unar)$', 4, 'adj'),
        (r'(?:ular|onal|inal|eral|ival|ural)$', 5, 'adj'),
        (r'(?:ando|endo|indo)$', 0, 'vrb'), (r'(?:asse|esse|isse)$', 0, 'vrb'), (r'(?:aria|eria|iria)$', 0, 'vrb'),
        (r'(?:aram|eram|iram)$', 0, 'vrb'), (r'ava$', 4, 'vrb'), (r'rria$', 0, 'vrb'),
        (r'ir$', 3, 'vrb'), (r'er$', 3, 'vrb'), (r'ar$', 3, 'vrb'),
    ]
    for rx, minimo, classe in regras:
        if re.search(rx, p) and n > minimo:
            return classe
    return 'outro'


def classes(w):
    cod = LEX.get(w)
    return [COD[c] for c in cod] if cod else [calc_classe(w)]


# ── CSV do usuário: qualquer seção conta como "já categorizada" ──────────
with open(os.path.join(DIC, 'substantivos-sentidos.csv'), encoding='utf-8-sig') as f:
    NO_CSV = {r['Palavra'] for r in csv.DictReader(f)}

# ── Infinitivos confirmados pelo PortiLexicon (forma = lema, VerbForm=Inf) ─
INF_LEX, LEMAS = set(), set()
for arq in ('VERB.tsv', 'AUX.tsv'):
    with open(os.path.join(PL, arq), encoding='utf-8') as f:
        for linha in f:
            c = linha.rstrip('\n').split('\t')
            if len(c) < 3:
                continue
            forma, lema = unicodedata.normalize('NFC', c[0]), unicodedata.normalize('NFC', c[1])
            if lema.endswith(('ar', 'er', 'ir', 'or', 'ôr')):
                LEMAS.add(lema)
            if forma == lema and 'VerbForm=Inf' in c[2]:
                INF_LEX.add(forma)

verbos_exp = [w for w in BASE if 'vrb' in classes(w)]
infinitivos = [w for w in verbos_exp if w in INF_LEX and w.endswith('r')]
sem_cat = [w for w in BASE if w not in NO_CSV]
subst_sem_cat = [w for w in sem_cat if 'sub' in classes(w)]

# ── Filtro verbal ──────────────────────────────────────────────────────
# Infinitivos aceitos: os da base + lemas do PortiLexicon com ao menos uma forma
# inequivocamente verbal na base (-aram, -ando, -ávamos, -ou…).
BASE_SET = set(BASE)
INEQ = ('ndo', 'aram', 'eram', 'iram', 'avam', 'assem', 'essem', 'issem', 'ariam', 'eriam', 'iriam',
        'arão', 'erão', 'irão', 'ássemos', 'êssemos', 'íssemos', 'aríamos', 'eríamos', 'iríamos',
        'ávamos', 'íamos', 'aste', 'este', 'iste')


def inequivoca(f):
    return (f.endswith(INEQ) or (f.endswith(('ou', 'iu')) and len(f) >= 5)
            or (f.endswith('eu') and len(f) >= 6) or (f.endswith(('ava', 'avas')) and len(f) >= 7))


aceitos = set(infinitivos) | set(IRR)
for lema in LEMAS - aceitos:
    if any(f in BASE_SET and (e - {'part'}) and inequivoca(f) for f, e in conjugar(lema).items()):
        aceitos.add(lema)

IDX = collections.defaultdict(lambda: collections.defaultdict(set))
for inf in aceitos:
    for f, et in conjugar(inf).items():
        IDX[f][inf] |= et

baldes = collections.defaultdict(list)
for w in sem_cat:
    hits = {i: set(e) for i, e in IDX[w].items()} if w in IDX else {}
    for c in partes_encliticas(w):
        if c in IDX:
            for i in IDX[c]:
                hits.setdefault(i, set()).update({'fin', 'encl'})
    cod = LEX.get(w, '')
    tags = set().union(*hits.values()) if hits else set()
    verbal = bool(tags & {'fin', 'inf', 'ger', 'encl'})
    if not hits: b = 'nao'
    elif 's' in cod: b = 'amb_sub'
    elif not verbal: b = 'part'
    elif 'a' in cod and 'part' in tags: b = 'part'
    elif 'a' in cod: b = 'amb_adj'
    else: b = 'vrb'
    baldes[b].append((w, sorted(hits)))


# ── Saída ──────────────────────────────────────────────────────────────
def sem_acento(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))


def chave(w):
    return (sem_acento(w).lower(), w)


def letras(itens, rotulo=lambda x: x):
    g = collections.OrderedDict()
    for it in sorted(itens, key=lambda x: chave(x if isinstance(x, str) else x[0])):
        w = it if isinstance(it, str) else it[0]
        g.setdefault(sem_acento(w[0]), []).append(rotulo(it))
    return '\n\n'.join(f'{l}\n\n' + ', '.join(ws) for l, ws in sorted(g.items()))


def escreve(nome, conteudo):
    with open(os.path.join(AQUI, nome), 'w', encoding='utf-8') as f:
        f.write(conteudo.rstrip('\n') + '\n')
    print(nome)


escreve('verbos-exp.txt', letras(verbos_exp))
escreve('verbos-infinitivo.txt', letras(infinitivos))
escreve('palavras-sem-categoria.txt', letras(sem_cat))
escreve('substantivos-sem-categoria.txt', letras(subst_sem_cat))

SECOES = [
    ('vrb', '1. VERBOS — formas conjugadas, infinitivos, gerúndios e verbo + pronome (sugestão: vrb)', True),
    ('part', '2. PARTICÍPIOS — sem leitura de substantivo (sugestão: adj, como a seção 5 do CSV)', True),
    ('amb_sub', '3. VERBO OU SUBSTANTIVO — precisam de olho humano (podem ganhar categoria de sentido)', True),
    ('amb_adj', '4. VERBO OU ADJETIVO — precisam de olho humano', True),
    ('nao', '5. NÃO VERBAIS — adjetivos, advérbios, erros, estrangeirismos etc. (próxima etapa)', False),
]


def anotado(it):
    w, infs = it
    outros = [i for i in infs if i != w]
    return f"{w} ({'/'.join(outros)})" if outros else w


fmt = lambda n: f'{n:,}'.replace(',', '.')
partes = [f'Filtro verbal da lista de palavras sem categoria ({fmt(len(sem_cat))} palavras)\n'
          'Entre parênteses: o infinitivo de que a forma foi deduzida.']
for k, titulo, anota in SECOES:
    partes.append(f'==== {titulo} · {fmt(len(baldes[k]))} ====\n\n' + letras(baldes[k], anotado if anota else lambda x: x[0]))
escreve('filtro-verbal.txt', '\n\n'.join(partes))
linhas = ['# palavra\tbalde\tinfinitivo(s) — baldes: vrb, part, amb_sub, amb_adj, nao (ver README.md)']
for k, _, _ in SECOES:
    for w, infs in sorted(baldes[k], key=lambda x: chave(x[0])):
        linhas.append(f"{w}\t{k}\t{' '.join(infs)}")
escreve('filtro-verbal.tsv', '\n'.join(linhas))

print(json.dumps({'base': len(BASE), 'verbos_exp': len(verbos_exp), 'infinitivos': len(infinitivos),
                  'sem_categoria': len(sem_cat), 'substantivos_sem_categoria': len(subst_sem_cat),
                  **{k: len(v) for k, v in baldes.items()}}, ensure_ascii=False))

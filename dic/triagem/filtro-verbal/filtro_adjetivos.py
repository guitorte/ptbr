#!/usr/bin/env python3
"""
filtro_adjetivos.py — 2ª etapa: adjetivos pela classe do PortiLexicon, na pilha "nao" do filtro verbal.

    python3 dic/triagem/filtro-verbal/filtro_adjetivos.py

Rodar na raiz do repositório, depois de filtro_verbal.py. Lê filtro-verbal.tsv (pilha `nao`)
e dic/classes-comum.txt. Pega só as palavras que o PortiLexicon dá como adjetivo e nada mais
(código `a`) e as divide pela terminação:

  adj        nenhuma terminação que costume virar substantivo            → sugestão adj
  adj_conf   -ante/-ente, -ico, -ário/-eiro, -ado/-ido: quase sempre
             adjetivo, às vezes substantivo (siderúrgica, coletor)        → conferir
  pes_conf   -dor/-tor/-triz, -ista, gentílicos (-ense, -ano, -ês…):
             o CSV costuma pôr esses em Pessoas (abusador, comunista,
             acreano), mas há adjetivos puros (desanimador, otimista)     → conferir

Ficam de fora as palavras com código `av` (o PortiLexicon também diz verbo, a conjugação não
confirmou): no CSV elas são quase todas substantivos de ação (cavalgada, chicotada, baforada).

Escreve filtro-adjetivos.txt e filtro-adjetivos.tsv nesta pasta.
"""
import collections, os, re, unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))

nao = []
with open(os.path.join(AQUI, 'filtro-verbal.tsv'), encoding='utf-8') as f:
    for linha in f:
        if linha.startswith('#'):
            continue
        w, balde = linha.rstrip('\n').split('\t')[:2]
        if balde == 'nao':
            nao.append(w)

LEX = {}
with open(os.path.join('dic', 'classes-comum.txt'), encoding='utf-8') as f:
    for linha in f:
        if linha.startswith('#') or '\t' not in linha:
            continue
        cod, ws = linha.rstrip('\n').split('\t', 1)
        for w in ws.split():
            LEX[w] = cod

# Terminações que costumam formar substantivo, na ordem em que são testadas
PES = [
    ('agente -dor/-tor/-triz', r'(dor|dora|dores|doras|tor|tora|tores|toras|triz|trizes)$'),
    ('-ista', r'istas?$'),
    ('gentílico', r'(ense|enses|ês|esa|eses|esas|ano|ana|anos|anas|ino|ina|inos|inas|eno|ena|enos|enas|ita|itas)$'),
]
CONF = [
    ('-ante/-ente/-inte', r'(ante|antes|ente|entes|inte|intes)$'),
    ('-ico/-ica', r'(ico|ica|icos|icas)$'),
    ('-ário/-eiro', r'(ário|ária|ários|árias|eiro|eira|eiros|eiras)$'),
    ('-ado/-ido', r'(ado|ada|ados|adas|ido|ida|idos|idas)$'),
]

linhas = []   # (palavra, pilha, terminação)
for w in nao:
    if LEX.get(w) != 'a':
        continue
    for rot, rx in PES:
        if re.search(rx, w):
            linhas.append((w, 'pes_conf', rot)); break
    else:
        for rot, rx in CONF:
            if re.search(rx, w):
                linhas.append((w, 'adj_conf', rot)); break
        else:
            linhas.append((w, 'adj', ''))


def sem_acento(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))


def chave(w):
    return (sem_acento(w).lower(), w)


def letras(ws):
    g = collections.OrderedDict()
    for w in sorted(ws, key=chave):
        g.setdefault(sem_acento(w[0]), []).append(w)
    return '\n\n'.join(f'{l}\n\n' + ', '.join(v) for l, v in sorted(g.items()))


fmt = lambda n: f'{n:,}'.replace(',', '.')
por = collections.defaultdict(list)
for w, p, t in linhas:
    por[(p, t)].append(w)

total = len(linhas)
partes = [f'Filtro de adjetivos (2ª etapa) — palavras da pilha "não verbais" que o PortiLexicon dá só como adjetivo '
          f'({fmt(total)} de {fmt(len(nao))})']
n_adj = len(por[('adj', '')])
partes.append(f'==== 1. ADJETIVOS — sem terminação que costume virar substantivo (sugestão: adj) · {fmt(n_adj)} ====\n\n'
              + letras(por[('adj', '')]))
n = sum(len(v) for (p, _), v in por.items() if p == 'adj_conf')
partes.append(f'==== 2. ADJETIVOS A CONFERIR — quase sempre adjetivo, às vezes substantivo · {fmt(n)} ====')
for rot, _ in CONF:
    partes.append(f'-- {rot} · {fmt(len(por[("adj_conf", rot)]))} --\n\n' + letras(por[('adj_conf', rot)]))
n = sum(len(v) for (p, _), v in por.items() if p == 'pes_conf')
partes.append(f'==== 3. PODEM SER PESSOAS — o CSV costuma pôr estas terminações em Pessoas · {fmt(n)} ====')
for rot, _ in PES:
    partes.append(f'-- {rot} · {fmt(len(por[("pes_conf", rot)]))} --\n\n' + letras(por[('pes_conf', rot)]))

with open(os.path.join(AQUI, 'filtro-adjetivos.txt'), 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(partes) + '\n')
with open(os.path.join(AQUI, 'filtro-adjetivos.tsv'), 'w', encoding='utf-8') as f:
    f.write('# palavra\tpilha\tterminação — pilhas: adj, adj_conf, pes_conf (ver README.md)\n')
    for w, p, t in sorted(linhas, key=lambda x: ({'adj': 0, 'adj_conf': 1, 'pes_conf': 2}[x[1]], chave(x[0]))):
        f.write(f'{w}\t{p}\t{t}\n')

print({'nao': len(nao), 'so_adjetivo': total,
       **{p: sum(len(v) for (q, _), v in por.items() if q == p) for p in ('adj', 'adj_conf', 'pes_conf')}})

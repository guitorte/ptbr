#!/usr/bin/env python3
"""
camadas.py — conta as "camadas" da conjugação (vós, tu, cada tempo, particípios…) no dicionário.

    python3 dic/triagem/filtro-verbal/camadas.py

Rodar na raiz do repositório. Gera todas as formas dos verbos regulares de verbos-infinitivo.txt
(conjuga.py) com etiqueta de tempo e pessoa, e conta, por camada, quantas formas existem em tese,
quantas estão na base padrão e no palavras.txt, separando as que também são substantivo/adjetivo/
advérbio (PortiLexicon ou CSV) — essas ficam no dicionário de qualquer jeito. Uma forma só conta
numa camada se todas as suas leituras caem nela (amamos = presente e perfeito: não conta em nenhuma).
Verbos irregulares e suas famílias entram só no total. Resultado de 2026-12-19: camadas-verbais.md.
"""
import sys, re, collections, csv
sys.path.insert(0,'dic/triagem/filtro-verbal')
import conjuga
from conjuga import DES, NOMINAIS, _ortografia, conjugar, IRR, PREFIXOS_FAMILIA
ENT=re.compile(r"^[a-zà-öø-ÿ'\-]+$")
LIXO=re.compile(r"^['-]|['-]$|--|^[a-zà-öø-ÿ]-(?:[oa]s?|l[oa]s?|n[oa]s?|vos|me|te|se|lhes?)$")
txt=open('dic/k-palavras.txt',encoding='utf-8').read()+'\n'+'\n'.join(l for l in open('dic/acrescimos.txt',encoding='utf-8').read().split('\n') if not l.startswith('#'))
BASE=set(w.strip() for w in txt.split('\n') if len(w.strip())>=2 and w.strip()==w.strip().lower() and ENT.match(w.strip()) and not LIXO.search(w.strip()))
FULL=set(l.strip() for l in open('dic/palavras.txt',encoding='utf-8'))
print('base',len(BASE),'completo',len(FULL), 'união',len(BASE|FULL))
lex={}
for f in ('dic/classes-comum.txt','dic/classes-completo.txt'):
    for l in open(f,encoding='utf-8'):
        if l.startswith('#') or '\t' not in l: continue
        c,ws=l.rstrip('\n').split('\t',1)
        for w in ws.split(): lex[w]=c
cs=set(r['Palavra'] for r in csv.DictReader(open('dic/substantivos-sentidos.csv',encoding='utf-8-sig')))
# verbos: infinitivos da base (arquivo) — regulares só
def lista(p):
    t=open(p,encoding='utf-8').read(); return [w for b in t.split('\n\n')[1::2] for w in b.strip().split(', ')]
infs=lista('dic/triagem/filtro-verbal/verbos-infinitivo.txt')
irr=set(IRR)
for b,ps in PREFIXOS_FAMILIA.items():
    for p in ps: irr.add(p+b.rstrip('_').replace('ô','o'))
reg=[i for i in infs if i not in irr and not i.endswith(('or','ôr'))]
PESS=['1s','2s','3s','1p','2p','3p']
TEMPO={'pi':'pres.ind','pp':'perf','ii':'imperf','mq':'mais-que-perf','fp':'fut.pres','fpt':'fut.pret','sp':'pres.subj','si':'imperf.subj','sf':'fut.subj/inf.pessoal'}
slots=collections.defaultdict(set)   # forma -> {(tempo,pessoa)}
for inf in reg:
    conj=inf[-2:];R=inf[:-2]
    full=conjugar(inf)   # para respeitar alternâncias/ortografia, aceitamos só formas que conjugar() gera
    for t,ds in DES[conj].items():
        if t=='imp': continue
        for i,d in enumerate(ds):
            f=_ortografia(R,d,conj)+d
            if f in full: slots[f].add((TEMPO[t],PESS[i]))
    for d,p in (('a' if conj=='ar' else 'e','2s'),(DES[conj]['imp'][0],'2p')):
        f=_ortografia(R,d,conj)+d
        if f in full: slots[f].add(('imperativo',p))
    ger,part=NOMINAIS[conj]
    slots[R+ger].add(('gerúndio','-'))
    slots[R+part].add(('particípio','masc.sg'))
    for s,p in ((part[:-1]+'a','fem.sg'),(part+'s','masc.pl'),(part[:-1]+'as','fem.pl')):
        slots[R+s].add(('particípio',p))
    slots[inf].add(('infinitivo','-'))
    for f,e in full.items():   # formas extras (alternância -ir, -ear, acento de hiato) sem etiqueta fina
        if f not in slots: slots[f].add(('outras','?'))
nomes=lambda w: bool(set(lex.get(w,''))&set('sad')) or w in cs   # também substantivo/adjetivo/advérbio
def cam(nome,pred):
    # formas cujas TODAS as leituras caem na camada
    fs=[f for f,s in slots.items() if all(pred(t,p) for t,p in s)]
    so=[f for f in fs if not nomes(f)]
    return nome,len(fs),sum(f in BASE for f in so),sum(f in FULL for f in so),sum(f in BASE for f in fs if nomes(f)),so
L=[
 ('vós (2ª plural), todos os tempos', lambda t,p:p=='2p'),
 ('tu (2ª singular), todos os tempos', lambda t,p:p=='2s'),
 ('tu + vós', lambda t,p:p in('2s','2p')),
 ('mais-que-perfeito simples (amara)', lambda t,p:t=='mais-que-perf'),
 ('futuro do pretérito (amaria)', lambda t,p:t=='fut.pret'),
 ('futuro do presente (amarei)', lambda t,p:t=='fut.pres'),
 ('pret. imperfeito do subjuntivo (amasse)', lambda t,p:t=='imperf.subj'),
 ('futuro do subj./inf. pessoal (amarmos)', lambda t,p:t=='fut.subj/inf.pessoal'),
 ('nós (1ª plural), todos os tempos', lambda t,p:p=='1p'),
 ('particípio fem./plural (amada, amados)', lambda t,p:t=='particípio' and p!='masc.sg'),
 ('gerúndio (amando)', lambda t,p:t=='gerúndio'),
 ('presente do indicativo', lambda t,p:t=='pres.ind'),
 ('pretérito perfeito', lambda t,p:t=='perf'),
 ('pretérito imperfeito', lambda t,p:t=='imperf'),
 ('presente do subjuntivo', lambda t,p:t=='pres.subj'),
 ('imperativo (só as formas próprias)', lambda t,p:t=='imperativo'),
 ('infinitivo', lambda t,p:t=='infinitivo'),
 ('particípio masc. sing.', lambda t,p:t=='particípio' and p=='masc.sg'),
 ('qualquer forma (total)', lambda t,p:True),
]
print('verbos regulares',len(reg),'formas geradas',len(slots),'| na base',sum(f in BASE for f in slots),'| no completo',sum(f in FULL for f in slots))
print(f"{'camada':45} {'geradas':>8} {'só-verbo na base':>16} {'só-verbo no completo':>20} {'protegidas (subst/adj) na base':>30}")
out={}
for nome,pred in L:
    n,g,b,c,prot,so=cam(nome,pred); out[n]=so
    print(f"{n:45} {g:8} {b:16} {c:20} {prot:30}")
# exemplos na base
import random;random.seed(1)
for n in ('vós (2ª plural), todos os tempos','tu (2ª singular), todos os tempos','mais-que-perfeito simples (amara)'):
    ex=[f for f in out[n] if f in BASE];print(n,'ex. na base:',random.sample(ex,min(15,len(ex))))
# pronomes átonos
hif=[w for w in BASE if '-' in w and re.search(r'-(o|a|os|as|lo|la|los|las|no|na|nos|nas|me|te|se|lhe|lhes|vos)(-|$)',w)]
hifF=[w for w in FULL if '-' in w and re.search(r'-(o|a|os|as|lo|la|los|las|no|na|nos|nas|me|te|se|lhe|lhes|vos)(-|$)',w)]
print('verbo+pronome (hífen): base',len(hif),'completo',len(hifF),random.sample(hif,10))
# irregulares e famílias: formas na base
irrf=set()
for i in irr:
    for f in conjugar(i): irrf.add(f)
print('irregulares+famílias: verbos',len(irr),'formas',len(irrf),'na base',sum(f in BASE for f in irrf))

#!/usr/bin/env python3
"""Downloads the public sources and builds en/dados/ (not committed: see README, "Data").

    pip install msgpack
    python3 en/preparar.py

Makes:  dados/base.json      [word, [pronunciations], rank, classes, WordNet noun categories]
        dados/unigrams.txt   word counts         (from the wordsegment package)
        dados/bigrams.txt    word-pair counts    (idem)
"""
import collections, gzip, io, json, os, re, subprocess, sys, tarfile, tempfile, urllib.request, zipfile
import msgpack

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'dados')
CMU = 'https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict'
WN = 'https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz'
MAX_RANK = 60000

def get(url):
    with urllib.request.urlopen(url, timeout=120) as r:
        return r.read()

def wheel(name):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([sys.executable, '-m', 'pip', 'download', '-q', '--no-deps', name, '-d', d], check=True)
        with open(os.path.join(d, os.listdir(d)[0]), 'rb') as f:
            return zipfile.ZipFile(io.BytesIO(f.read()))

os.makedirs(OUT, exist_ok=True)

seg = wheel('wordsegment==1.3.1')
for n in ('unigrams.txt', 'bigrams.txt'):
    with open(os.path.join(OUT, n), 'wb') as f:
        f.write(seg.read('wordsegment/' + n))

freq = msgpack.loads(gzip.decompress(wheel('wordfreq==3.1.1').read('wordfreq/data/large_en.msgpack.gz')), raw=False)

pron = collections.defaultdict(list)
for l in get(CMU).decode('utf8').splitlines():
    q = l.split('#')[0].split()
    if q:
        pron[re.sub(r'\(\d+\)$', '', q[0])].append(' '.join(q[1:]))

nouns, pos = collections.defaultdict(list), collections.defaultdict(set)
with tarfile.open(fileobj=io.BytesIO(get(WN))) as wn:
    for f, p in (('noun', 'n'), ('verb', 'v'), ('adj', 'a'), ('adv', 'r')):
        for l in wn.extractfile('dict/data.' + f).read().decode('latin1').splitlines():
            if l.startswith(' '):
                continue                                  # licence header
            q = l.split()
            for i in range(int(q[3], 16)):
                w = q[4 + 2 * i].split('(')[0]
                if w != w.lower():
                    continue                              # proper names
                pos[w].add(p)
                if p == 'n':
                    nouns[w].append(int(q[1]))

def lemmas(w):
    c = [w]
    for a, r in (('s', ''), ('es', ''), ('ies', 'y'), ('ed', ''), ('ed', 'e'), ('ing', ''), ('ing', 'e'),
                 ('er', ''), ('est', ''), ('ied', 'y')):
        if w.endswith(a) and len(w) - len(a) > 2:
            x = w[:-len(a)] + r
            c.append(x)
            if x[-1:] == x[-2:-1]:
                c.append(x[:-1])
    return [x for x in c if x in pos]

SHORT = set('a i an as at be by do go he if in is it me my no of on or so to up us we am'.split())
base, r = [], 0
for bucket in freq[1:]:
    for w in bucket:
        if not re.fullmatch(r"[a-z]+(?:'[a-z]+)?", w) or w not in pron:
            continue
        r += 1
        if r > MAX_RANK:
            break
        L = lemmas(w)
        if (not L and r > 400) or (len(w) < 3 and w not in SHORT):
            continue
        base.append([w, pron[w], r, ''.join(sorted({p for x in L for p in pos[x]})), sorted(set(nouns.get(w, [])))])
with open(os.path.join(OUT, 'base.json'), 'w') as f:
    json.dump(base, f)
print(len(base), 'words in', OUT)

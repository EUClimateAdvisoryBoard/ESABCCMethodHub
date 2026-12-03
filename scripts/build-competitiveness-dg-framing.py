#!/usr/bin/env python3
"""Term-salience counts for M · 56 v3 ("How DG GROW and DG TRADE think").

For each planning document of DG GROW and DG TRADE (strategic plans,
management plans, annual activity reports, mission letters, the Commission
Work Programme), this script counts how often each term group in
beta/modules/competitiveness/framing-vocab.json appears per 10,000 words of
the full document text. The page shows these as a salience table, so the
numbers must be reproducible from the public documents:

    python3 -I scripts/build-competitiveness-dg-framing.py DOCS.json CACHE_DIR > counts.json

DOCS.json is a list of {"id", "url", "textFile"?}. If textFile exists it is
used as-is. Otherwise the URL is downloaded into CACHE_DIR and converted with
`pdftotext -layout` (PDF) or a crude tag strip (HTML). Downloads are untrusted
data: they are written only into CACHE_DIR and never executed.

Matching is case-insensitive at word boundaries, with the same regular
expressions as model.ts (frameHits) uses, including the per-group veto
phrases (for example 'investment climate', which is not about climate). A document whose text comes back
empty or under 500 words is reported with "error" rather than silently
counted as zero, so that a failed fetch cannot masquerade as "this DG never
mentions climate".
"""
import json
import os
import re
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
VOCAB_PATH = os.path.join(HERE, '..', 'beta', 'modules', 'competitiveness', 'framing-vocab.json')
MIN_WORDS = 500


def load_text(doc, cache):
    tf = doc.get('textFile')
    if tf and os.path.isfile(tf):
        return open(tf, encoding='utf-8', errors='ignore').read()
    os.makedirs(cache, exist_ok=True)
    raw = os.path.join(cache, re.sub(r'[^a-z0-9-]', '_', doc['id'].lower()))
    req = urllib.request.Request(doc['url'], headers={'User-Agent': 'methodhub-research/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r, open(raw, 'wb') as f:
        f.write(r.read())
    head = open(raw, 'rb').read(5)
    if head.startswith(b'%PDF'):
        out = raw + '.txt'
        subprocess.run(['pdftotext', '-layout', raw, out], check=True)
        return open(out, encoding='utf-8', errors='ignore').read()
    html = open(raw, encoding='utf-8', errors='ignore').read()
    html = re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>', ' ', html)
    return re.sub(r'<[^>]+>', ' ', html)


def main():
    docs_path, cache = sys.argv[1], sys.argv[2]
    vocab = json.load(open(VOCAB_PATH))['salience']
    docs = json.load(open(docs_path))
    out = {}
    for d in docs:
        try:
            text = load_text(d, cache)
        except Exception as e:  # loud, not zero
            out[d['id']] = {'error': f'fetch failed: {e}'}
            continue
        text = text.replace('­', '').replace('ﬁ', 'fi').replace('ﬂ', 'fl')
        words = len(re.findall(r"[A-Za-z][A-Za-z'-]+", text))
        if words < MIN_WORDS:
            out[d['id']] = {'error': f'only {words} words extracted'}
            continue
        per10k = {}
        for key, g in vocab.items():
            t = text
            for v in g.get('vetoes', []):
                t = re.sub(r'\b(?:%s)\b' % v, ' ', t, flags=re.I)
            n = sum(len(re.findall(r'\b(?:%s)\b' % p, t, flags=re.I)) for p in g['patterns'])
            per10k[key] = round(n / words * 10000, 1)
        out[d['id']] = {'words': words, 'per10k': per10k}
    json.dump(out, sys.stdout, indent=2)


if __name__ == '__main__':
    main()

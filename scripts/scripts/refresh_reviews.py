#!/usr/bin/env python3
"""Refresh the saved review examples in reviews-data.js.

Pulls recent public posts about each saved tool from Hacker News (Algolia
API), Lemmy, Stack Exchange and Bluesky, merges them with the examples
already saved, and rewrites reviews-data.js. Reddit is not refreshed here:
its terms restrict automated collection, so the Reddit quotes stay as
manually collected examples. Any source that cannot be reached is skipped
and its saved items are kept unchanged.
"""
import json, re, sys, time, datetime, html, urllib.request, urllib.parse

PATH = 'reviews-data.js'
CAP = 20
WIN_DAYS = 730

UA = {'User-Agent': 'review-examples-refresh/1.0 (GitHub Actions, public portfolio demo)'}

EVL = re.compile(r'\b(love|hate|slow|fast|expensive|buggy|clunky|annoying|frustrat\w*|worth|better|worse|switched|recommend\w*|reliable|intuitive|great|terrible|awful|painful|bloated|laggy|snappy|overpriced|cheap|steep|simple|powerful|lacks?|missing|crash\w*|bugs?|good|bad|problem|issue|useful|easy|hard|support|price|pricing)\b', re.I)
SKIP = re.compile(r'Willing to relocate|Remote:|Location:|resume|is hiring|we.re hiring', re.I)

def name_re(name):
    return re.compile(r'(?<![@\w.\-])' + re.escape(name) + r'(?![\w@]|\.(?:com|co|org|net|io)\b)', re.I)

def strip_html(s):
    s = re.sub(r'<p>', ' ', s or '')
    s = html.unescape(re.sub(r'<[^>]+>', '', s))
    s = re.sub(r'!\[[^\]]*\]\([^)]*\)', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def pick(text, nre):
    if not text or not nre.search(text) or SKIP.search(text):
        return None
    sents = re.split(r'(?<=[.!?])\s+', text)
    keep = [x for x in sents if 45 <= len(x) <= 300 and EVL.search(x) and nre.search(x)]
    return ' '.join(keep[:2]) if keep else None

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.load(r)

def hn(name, nre, cut, cutd):
    enc = urllib.parse.quote
    nf = '&numericFilters=' + enc('created_at_i>' + str(cut))
    urls = ['https://hn.algolia.com/api/v1/search_by_date?tags=comment&hitsPerPage=100' + nf + '&query=' + enc(name),
            'https://hn.algolia.com/api/v1/search?tags=comment&hitsPerPage=100' + nf + '&query=' + enc(name)]
    urls += ['https://hn.algolia.com/api/v1/search?tags=comment&hitsPerPage=50' + nf + '&query=' + enc(name + ' ' + w)
             for w in ('slow', 'expensive', 'love', 'hate', 'bug')]
    out, seen = [], set()
    for u in urls:
        for h in get(u).get('hits', []):
            d = (h.get('created_at') or '')[:10]
            if d < cutd or h['objectID'] in seen:
                continue
            t = pick(strip_html(h.get('comment_text')), nre)
            if t:
                seen.add(h['objectID'])
                out.append({'s': 'Hacker News', 'u': 'https://news.ycombinator.com/item?id=' + h['objectID'], 'd': d, 't': t})
        time.sleep(0.5)
    return out

def lemmy(name, nre, cutd):
    enc = urllib.parse.quote
    out, seen = [], set()
    for sort in ('New', 'TopYear'):
        for c in get('https://lemmy.world/api/v3/search?type_=Comments&sort=' + sort + '&limit=40&q=' + enc(name)).get('comments', []):
            cm = c.get('comment') or {}
            d = (cm.get('published') or '')[:10]
            if d < cutd or cm.get('id') in seen:
                continue
            t = pick(strip_html(cm.get('content')), nre)
            if t:
                seen.add(cm.get('id'))
                out.append({'s': 'Lemmy', 'u': cm.get('ap_id'), 'd': d, 't': t})
        time.sleep(0.5)
    return [x for x in out if x['u']]

def stackex(name, nre, cutd):
    enc = urllib.parse.quote
    out, seen = [], set()
    for site, label in (('stackoverflow', 'Stack Overflow'), ('superuser', 'Super User')):
        d0 = get('https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&pagesize=40&filter=withbody&site=' + site + '&q=' + enc(name))
        for q in d0.get('items', []):
            d = datetime.datetime.utcfromtimestamp(q['creation_date']).date().isoformat()
            if d < cutd or q['link'] in seen:
                continue
            t = pick(strip_html(q.get('body')), nre)
            if t:
                seen.add(q['link'])
                out.append({'s': label, 'u': q['link'], 'd': d, 't': t})
        time.sleep(0.5)
    return out

def bluesky(name, nre, cutd):
    enc = urllib.parse.quote
    out = []
    for p in get('https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?limit=50&sort=latest&q=' + enc('"' + name + '"')).get('posts', []):
        rid = (p.get('uri') or '').split('/')[-1]
        author = p.get('author') or {}
        u = ('https://bsky.app/profile/' + author['handle'] + '/post/' + rid) if author.get('handle') and rid else None
        d = (p.get('indexedAt') or '')[:10]
        if not u or d < cutd:
            continue
        t = pick(strip_html((p.get('record') or {}).get('text')), nre)
        if t:
            out.append({'s': 'Bluesky', 'u': u, 'd': d, 't': t})
    return out

def main():
    raw = open(PATH, encoding='utf-8').read()
    data = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
    cut = int(time.time()) - WIN_DAYS * 86400
    cutd = datetime.datetime.utcfromtimestamp(cut).date().isoformat()
    total_new = 0
    for name, items in data['tools'].items():
        nre = name_re(name)
        seen = {it.get('u') for it in items}
        fresh, errs = [], []
        for label, fn in (('Hacker News', lambda: hn(name, nre, cut, cutd)),
                          ('Lemmy', lambda: lemmy(name, nre, cutd)),
                          ('Stack Exchange', lambda: stackex(name, nre, cutd)),
                          ('Bluesky', lambda: bluesky(name, nre, cutd))):
            try:
                fresh += fn()
            except Exception as e:
                errs.append(label + ': ' + str(e))
        add = []
        for f in fresh:
            if f.get('u') and f['u'] not in seen:
                seen.add(f['u'])
                add.append(f)
        merged = items + add
        merged.sort(key=lambda it: it.get('d', ''), reverse=True)
        reddit = [it for it in merged if (it.get('s') or '').startswith('Reddit')][:8]
        rest = [it for it in merged if not (it.get('s') or '').startswith('Reddit')][:CAP - len(reddit)]
        kept = reddit + rest
        kept.sort(key=lambda it: it.get('d', ''), reverse=True)
        data['tools'][name] = kept
        total_new += len(add)
        print('%s: %d new (%s)' % (name, len(add), '; '.join(errs) if errs else 'all sources ok'), flush=True)
    if total_new == 0:
        print('No new comments found anywhere; leaving reviews-data.js unchanged')
        return
    data['retrieved'] = datetime.date.today().isoformat()
    with open(PATH, 'w', encoding='utf-8') as f:
        f.write('window.REVIEWS=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('Updated retrieved to', data['retrieved'])

if __name__ == '__main__':
    main()

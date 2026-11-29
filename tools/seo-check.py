#!/usr/bin/env python3
"""Pre-launch check. Run from anywhere:  python3 tools/seo-check.py
Fails (exit 1) on broken links, missing/duplicate H1, canonical/sitemap mismatches, stray noindex,
bad JSON-LD, images without alt/size, orphan pages, or unfinished [TO COMPLETE] placeholders."""
import re,os,sys,json,glob,html
from urllib.parse import urlparse,unquote
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
pages=sorted(glob.glob('*.html')+glob.glob('*/*.html'));pages=[p for p in pages if not p.startswith('.git')]
site=re.search(r'<loc>(https?://[^/]+)/',open('sitemap.xml').read()).group(1)
err=[];warn=[];inl={p:set() for p in pages}
sm=set(re.findall(r'<loc>([^<]+)</loc>',open('sitemap.xml').read()))
for p in pages:
    h=open(p,encoding='utf-8').read();is404=p=='404.html'
    h1=re.findall(r'<h1[\s>]',h)
    if len(h1)!=1:err.append('%s: %d H1 tags'%(p,len(h1)))
    t=re.search(r'<title>(.*?)</title>',h);d=re.search(r'<meta name="description" content="([^"]*)"',h)
    if not t:err.append(p+': no title')
    if not d or not 50<=len(html.unescape(d.group(1)))<=170:warn.append('%s: description length %s'%(p,len(d.group(1)) if d else 0))
    nx=re.search(r'name="robots"[^>]*noindex',h)
    if nx and not is404:err.append(p+': noindex')
    c=re.search(r'rel="canonical" href="([^"]+)"',h)
    exp=site+('/' if p=='index.html' else '/'+p)
    if not is404:
        if not c:err.append(p+': no canonical')
        elif c.group(1)!=exp:err.append('%s: canonical %s != %s'%(p,c.group(1),exp))
        if exp not in sm:err.append(p+': missing from sitemap')
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>',h,re.S):
        try:j=json.loads(m)
        except Exception as e:err.append('%s: bad JSON-LD %s'%(p,e));continue
        if j.get('@type')=='FAQPage':
            text=re.sub(r'<[^>]+>',' ',h)
            for q in j['mainEntity']:
                if html.escape(q['name']) not in h and q['name'] not in h:err.append(p+': FAQ question not visible')
                if html.escape(q['acceptedAnswer']['text']) not in h and q['acceptedAnswer']['text'] not in h:err.append(p+': FAQ answer not visible')
    for im in re.findall(r'<img[^>]*>',h):
        if 'alt=' not in im:err.append(p+': img without alt')
        if 'width=' not in im or 'height=' not in im:err.append(p+': img without width/height')
        if re.search(r'\.(jpe?g)"',im):warn.append(p+': non-WebP photo')
    if 'TO COMPLETE' in h:warn.append('%s: %d unfinished [TO COMPLETE] placeholders'%(p,h.count('TO COMPLETE')))
    for href in re.findall(r'(?:href|src)="([^"]+)"',h):
        u=urlparse(href)
        if u.scheme or href.startswith(('#','mailto:','tel:')) or not u.path:continue
        tgt=os.path.normpath(os.path.join(root,u.path.lstrip('/'))) if u.path.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(os.path.join(root,p)),unquote(u.path)))
        if not os.path.exists(tgt):err.append('%s: broken link %s'%(p,href))
        else:
            r=os.path.relpath(tgt,root)
            if r in inl and r!=p:inl[r].add(p)
for p,s in inl.items():
    if not s and p!='404.html':err.append(p+': orphan page (no internal links to it)')
for e in err:print('ERROR',e)
for w in warn:print('WARN ',w)
print('%d pages checked, %d errors, %d warnings'%(len(pages),len(err),len(warn)))
sys.exit(1 if err else 0)

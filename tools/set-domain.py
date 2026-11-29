#!/usr/bin/env python3
"""Change the site address everywhere (canonicals, sitemap, robots, social tags, schema).
Usage: python3 tools/set-domain.py https://www.yourdomain.com"""
import sys,os,glob,re
new=sys.argv[1].rstrip('/') if len(sys.argv)>1 else sys.exit(__doc__)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
old=re.search(r'<loc>(https?://[^/]+)/',open(os.path.join(root,'sitemap.xml')).read()).group(1)
n=0
for f in glob.glob(root+'/**/*',recursive=True):
    if '/.git/' in f or not f.endswith(('.html','.xml','.txt')):continue
    t=open(f,encoding='utf-8').read()
    if old in t:open(f,'w',encoding='utf-8').write(t.replace(old,new));n+=1
print('%s -> %s in %d files'%(old,new,n))

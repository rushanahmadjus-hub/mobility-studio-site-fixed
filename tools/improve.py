#!/usr/bin/env python3
"""One-shot, idempotent site improvements (SEO, accessibility, performance).
Run from anywhere:  python3 tools/improve.py        then:  python3 tools/seo-check.py

What it does
  SEO   breadcrumb trail wrapped in a labelled navigation landmark (div role=navigation; NOT <nav>, the site CSS styles bare nav) with aria-current on the last item,
        @id on every BreadcrumbList, titles kept to <=60 chars, descriptions <=160 chars,
        og:title / twitter:title / og:description kept in sync, og:image:alt + twitter:image:alt,
        sitemap lastmod refreshed.
  Perf  hero image on service pages gets fetchpriority=high, every <img> gets decoding=async.
  A11y  see the marked block appended to assets/styles.css (contrast, tap targets, small text).
Domain-independent: reads the site address from sitemap.xml, so tools/set-domain.py keeps working."""
import re, os, glob, json, html, datetime, sys

for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception: pass

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
TODAY = datetime.date.today().isoformat()
BRAND = "The Mobility Studio™"
pages = sorted(glob.glob("*.html") + glob.glob("*/*.html"))

def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8", newline="").write(s)
def esc(s): return html.escape(s, quote=True)

# ---- hand-edited copy (kept short enough for search results) -------------------------------------
HOME_TITLE = "The Mobility Studio™ | Physio, Chiropractic, Pilates & Yoga"
DESC_FIX = {
    "Physiotherapy, chiropractic, rehab, strength, Pilates, yoga, massage and aquatic therapy in one studio. Start with an assessment and get guided to what you need.":
    "Physiotherapy, chiropractic, rehab, strength, Pilates, yoga, massage and aquatic therapy in one studio. Start with an assessment and get guided.",
    "Individual sessions, Pilates and yoga programmes, gym membership, rehabilitation and aquatic programmes at The Mobility Studio™. Ask about the right option for you.":
    "Individual sessions, Pilates and yoga programmes, gym membership, rehabilitation and aquatic programmes at The Mobility Studio™. Find the right option.",
}
OG_ALT = "The Mobility Studio™ logo: a T and M monogram with a stylised green spine"

def shorten_title(t):
    if len(t) <= 60: return t
    if t.startswith("The Mobility Studio™ |"): return HOME_TITLE
    t2 = t.replace(": causes, assessment and care", ": causes and care")
    if len(t2) > 60: t2 = t2.replace("| The Mobility Studio™", "| Mobility Studio™")
    return t2

changed = 0
for p in pages:
    s0 = s = rd(p)
    is404 = p == "404.html"

    # 1. title + social titles
    m = re.search(r"<title>(.*?)</title>", s, re.S)
    old_t = m.group(1); new_t = esc(shorten_title(html.unescape(old_t)))
    if new_t != old_t:
        s = s.replace(f"<title>{old_t}</title>", f"<title>{new_t}</title>")
        s = s.replace(f'property="og:title" content="{old_t}"', f'property="og:title" content="{new_t}"')
        s = s.replace(f'name="twitter:title" content="{old_t}"', f'name="twitter:title" content="{new_t}"')

    # 2. descriptions (meta + og + twitter share the same string)
    for old_d, new_d in DESC_FIX.items():
        s = s.replace(esc(old_d), esc(new_d)).replace(old_d, new_d)

    # 3. og:image:alt / twitter:image:alt
    if 'property="og:image"' in s and 'og:image:alt' not in s:
        s = re.sub(r'(<meta property="og:image:height" content="\d+">)',
                   r'\1<meta property="og:image:alt" content="%s">' % esc(OG_ALT), s, count=1)
        if 'og:image:alt' not in s:
            s = re.sub(r'(<meta property="og:image" content="[^"]*">)',
                       r'\1<meta property="og:image:alt" content="%s">' % esc(OG_ALT), s, count=1)
    if 'name="twitter:image"' in s and 'twitter:image:alt' not in s:
        s = re.sub(r'(<meta name="twitter:image" content="[^"]*">)',
                   r'\1<meta name="twitter:image:alt" content="%s">' % esc(OG_ALT), s, count=1)

    # 4. visible breadcrumb: labelled landmark + aria-current on the current page
    if 'class="crumb"' in s and 'aria-label="Breadcrumb"' not in s:
        def fix_crumb(m):
            inner = m.group(1)
            inner = re.sub(r"(\s/\s)([^<>/][^<]*?)\s*$", r'\1<span aria-current="page">\2</span>', inner)
            return '<div role="navigation" aria-label="Breadcrumb"><p class="crumb">%s</p></div>' % inner
        s = re.sub(r'<p class="crumb">(.*?)</p>', fix_crumb, s, count=1, flags=re.S)

    # migrate an earlier <nav> wrapper: the site CSS styles bare `nav` (hidden / overlay on mobile), so use a landmark div
    s = re.sub(r'<nav aria-label="Breadcrumb">(<p class="crumb">.*?</p>)</nav>', r'<div role="navigation" aria-label="Breadcrumb">\1</div>', s, flags=re.S)

    # visible label must equal the schema name (book.html said "Book" vs "Book an appointment")
    if p == "book.html":
        s = s.replace('<span aria-current="page">Book</span>', '<span aria-current="page">Book an appointment</span>')

    # 5. BreadcrumbList gets a stable @id (page canonical + #breadcrumb)
    canon = re.search(r'rel="canonical" href="([^"]+)"', s)
    if canon:
        def add_id(m):
            try: j = json.loads(m.group(1))
            except Exception: return m.group(0)
            if j.get("@type") == "BreadcrumbList" and "@id" not in j:
                j = {"@context": j["@context"], "@type": j["@type"], "@id": canon.group(1) + "#breadcrumb",
                     "itemListElement": j["itemListElement"]}
                return '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False, separators=(",", ":")) + "</script>"
            return m.group(0)
        s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', add_id, s, flags=re.S)

    # 6. images: async decoding everywhere; the first content image on inner pages is the LCP -> high priority
    def img_fix(m):
        tag = m.group(0)
        if "decoding=" not in tag: tag = tag[:-1] + ' decoding="async">'
        return tag
    s = re.sub(r"<img\b[^>]*>", img_fix, s)
    if p.startswith("services/"):
        imgs = [i for i in re.findall(r"<img\b[^>]*>", s) if "logo-mark" not in i]
        if imgs and "fetchpriority" not in imgs[0]:
            s = s.replace(imgs[0], imgs[0][:-1] + ' fetchpriority="high">', 1)

    if s != s0:
        wr(p, s); changed += 1

# ---- sitemap lastmod -------------------------------------------------------------------------------
sm = rd("sitemap.xml")
sm2 = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{TODAY}</lastmod>", sm)
if sm2 != sm: wr("sitemap.xml", sm2)

# ---- CSS: contrast, tap targets, small text (appended once) ----------------------------------------
START, END = "/*improve:start*/", "/*improve:end*/"
css = rd("assets/styles.css")
block = START + """
/* Light-theme green darkened slightly so white button text passes WCAG AA (4.19 -> 4.68:1) */
:root:not([data-theme="dark"]){--green:#6e7856}
/* Green as body-size text fails contrast on the cream background; use the darker green */
.tiles .go{color:var(--green-d)}
/* Tap targets: list links and the credit link were 19-20px tall (WCAG 2.2 asks for 24px minimum) */
.plain a,.rel a:not(.chip){display:inline-block;padding:8px 0}
main li a,main p a{padding-block:2px}
input[type=checkbox],input[type=radio]{width:24px;height:24px}
/* Small helper text was 11.8px; keep it legible on phones */
.sch-lbl,.cal-dow,.aov-list small,.aov-m small{font-size:max(.8rem,12.8px)}
@media (max-width:600px){.crumb{font-size:.9rem}}
""" + END
if START in css:
    css = re.sub(re.escape(START) + ".*?" + re.escape(END), lambda m: block, css, flags=re.S)
else:
    css = css.rstrip() + "\n" + block + "\n"
wr("assets/styles.css", css)

print(f"{changed} html files updated, sitemap lastmod = {TODAY}, css block applied")

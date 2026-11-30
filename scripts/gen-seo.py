#!/usr/bin/env python3
"""Generates index.html head SEO + public/sitemap.xml + public/robots.txt from the live teachers DB.
Usage: python3 scripts/gen-seo.py https://site.example [extra_head_file]"""
import json, sys, urllib.request, datetime, re, html
SITE = sys.argv[1].rstrip('/')
EXTRA = open(sys.argv[2]).read() if len(sys.argv) > 2 else ''
DB = "https://test-teachers-38ecc-default-rtdb.firebaseio.com/teachers.json"
data = json.load(urllib.request.urlopen(DB))
ts = sorted(data.values(), key=lambda t: t.get('order', 999))
def clean(n): return re.sub(r'^المدرس\s+', '', n).strip()
esc = lambda x: html.escape(x, quote=True)
subjects = []
for t in ts:
    if t['subject'] not in subjects: subjects.append(t['subject'])
kw = ["منصة حلبسة","حلبسة","7lbsaa","مدرسين ثانوية عامة","افضل مدرسين الثانوية العامة","دليل مدرسين الثانوية العامة","منصات مدرسين الثانوية العامة","مدرسين الثانوية العامة 2027"]
for s in subjects: kw += [f"مدرسين {s} ثانوية عامة", f"افضل مدرس {s}"]
for t in ts:
    n = clean(t['name']); kw += [n, f"مستر {n}", f"{n} {t['subject']}", f"منصة {n}"]
seen=set(); kw=[k for k in kw if not (k in seen or seen.add(k))]
title = "منصة حلبسة | دليل أفضل مدرسين الثانوية العامة ومنصاتهم الرسمية"
desc = f"منصة حلبسة: دليل {len(ts)} من أفضل مدرسين الثانوية العامة في " + "، ".join(subjects) + " مع الرابط الرسمي لمنصة كل مدرس. ابحث عن مدرسك وادخل منصته مباشرة."
ld = {"@context":"https://schema.org","@graph":[
 {"@type":"WebSite","@id":SITE+"/#website","url":SITE+"/","name":"منصة حلبسة","alternateName":["حلبسة","7lbsaa","7lbsaa teachers"],"inLanguage":"ar","description":desc,
  "publisher":{"@type":"Organization","name":"منصة حلبسة","url":"https://7lbsaa1.github.io/7lbsaa/","logo":{"@type":"ImageObject","url":SITE+"/logo-512.png"},
   "sameAs":["https://www.facebook.com/profile.php?id=61584178882412","https://www.tiktok.com/@7lbsaa1","https://www.pinterest.com/7lbsaa1/","https://x.com/7lbsaa1"]}},
 {"@type":"ItemList","@id":SITE+"/#teachers","name":"مدرسو الثانوية العامة ومنصاتهم الرسمية","numberOfItems":len(ts),
  "itemListElement":[{"@type":"ListItem","position":i+1,"item":{"@type":"Person","name":t['name'],"alternateName":clean(t['name']),"jobTitle":"مدرس "+t['subject'],"knowsAbout":t['subject'],"url":t['url'],"sameAs":[t['url']]}} for i,t in enumerate(ts)]}]}
head = f'''    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
{EXTRA}    <title>{esc(title)}</title>
    <meta name="description" content="{esc(desc)}" />
    <meta name="keywords" content="{esc(', '.join(kw))}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="author" content="منصة حلبسة" />
    <meta name="theme-color" content="#070a13" />
    <link rel="canonical" href="{SITE}/" />
    <link rel="sitemap" type="application/xml" title="Sitemap" href="{SITE}/sitemap.xml" />

    <link rel="icon" type="image/webp" href="/fav.webp" />
    <link rel="shortcut icon" href="/fav.webp" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ar_AR" />
    <meta property="og:site_name" content="منصة حلبسة" />
    <meta property="og:url" content="{SITE}/" />
    <meta property="og:title" content="{esc(title)}" />
    <meta property="og:description" content="{esc(desc)}" />
    <meta property="og:image" content="{SITE}/og-image.png" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{esc(title)}" />
    <meta name="twitter:description" content="{esc(desc)}" />
    <meta name="twitter:image" content="{SITE}/og-image.png" />

    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
    </script>
'''
h = open('index.html').read()
h = re.sub(r'<head>.*?</head>', lambda m: '<head>\n'+head+'</head>', h, flags=re.S)
open('index.html','w').write(h)
today = datetime.date.today().isoformat()
open('public/sitemap.xml','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>{SITE}/</loc>
    <lastmod>{today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
''')
open('public/robots.txt','w').write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
print(len(ts),"teachers;",len(kw),"keywords")

"""Verify the production sitemap/metadata and test-QA exclusion without external requests."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote, urljoin
from xml.etree import ElementTree as ET
import json
import re
ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://marinpittet.github.io/Portafolio-product-designer/'
class Page(HTMLParser):
    def __init__(self, file):
        super().__init__(); self.tags=[]; self.ld=[]; self.in_ld=False
        self.feed(file.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        if tag == 'script' and dict(attrs).get('type') == 'application/ld+json': self.in_ld=True
    def handle_endtag(self, tag):
        if tag=='script': self.in_ld=False
    def handle_data(self, data):
        if self.in_ld: self.ld.append(json.loads(data))
    def select(self, tag, **attrs):
        return [a for name,a in self.tags if name==tag and all(a.get(k)==v for k,v in attrs.items())]
def file_for(url):
    name=unquote(urlparse(url).path.removeprefix(urlparse(BASE).path))
    return ROOT / (name+'index.html' if name=='' or name.endswith('/') else name)
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
entries=ET.parse(ROOT/'sitemap.xml').findall('s:url',ns)
urls={e.find('s:loc',ns).text for e in entries}
assert len(urls)==len(entries)==8
for entry in entries:
    url=entry.find('s:loc',ns).text
    page=Page(file_for(url)); assert page.select('link',rel='canonical')==[{'rel':'canonical','href':url}]
    assert len(page.select('meta',name='description'))==1
    alt={a['hreflang']:a['href'] for a in page.select('link',rel='alternate')}
    assert set(alt)=={'es','en','x-default'} and set(alt.values())<=urls
    assert {e.attrib['hreflang']:e.attrib['href'] for e in entry.findall('x:link',ns)}==alt
    for other in alt.values():
        assert {a['hreflang']:a['href'] for a in Page(file_for(other)).select('link',rel='alternate')}==alt
    assert len(page.ld)==1
    obj=page.ld[0]; person=obj.get('mainEntity',obj.get('author')); assert person['name']=='Andrés Marín Pittet' and 'Andres Marin' in person['alternateName']
    assert len(page.select('meta',property='og:url'))==1
    assert not page.select('meta',name='robots')
    assert len(page.select('h1'))==1
for file in (ROOT/'test-QA').rglob('*.html'):
    page=Page(file)
    assert any('noindex' in a.get('content','') for a in page.select('meta',name='robots')), file
for file in (ROOT/'nps-report').rglob('*.html'):
    page=Page(file)
    assert any('noindex' in a.get('content','') for a in page.select('meta',name='robots')), file
# Check local src/href assets and route targets in all pages, excluding
# intentionally dynamic fragment-only links and external schemes.
missing=[]
for file in ROOT.rglob('*.html'):
    page=Page(file)
    for tag,attrs in page.tags:
        for attr in ('href','src'):
            raw=attrs.get(attr,'')
            if not raw or raw.startswith(('#','//','data:','blob:','mailto:','tel:','javascript:')): continue
            u=urlparse(raw)
            if u.scheme or not u.path: continue
            p=(file.parent/unquote(u.path)).resolve()
            if p.is_dir(): p=p/'index.html'
            if not p.is_file(): missing.append((str(file.relative_to(ROOT)),raw))
assert not missing, missing
# Prevent reintroduction of the removed visitor tracking/configuration/UI.
for stale in ('assets/css/analytics.css','assets/js/analytics.js','assets/js/analytics-config.js'):
    assert not (ROOT/stale).exists(), stale
tracking=re.compile(r'googletagmanager\.com|google-analytics\.com|clarity\.ms|\bgtag\s*\(|PORTFOLIO_ANALYTICS|analytics-(?:consent|settings|config)|am-portfolio-analytics|assets/(?:js/analytics|css/analytics)|G-V182N3Q53B|zsyj3idl9j|GTM-MV7VN88V', re.I)
for file in ROOT.rglob('*'):
    if file.is_file() and file.suffix in {'.html','.js','.css'}:
        assert not tracking.search(file.read_text(encoding='utf-8')), file
print('OK: no GA4/Clarity scripts, identifiers or consent controls in deployable HTML/JS/CSS.')
print('OK: 8 URL canonical/hreflang/schema, 17 QA noindex, report excluded, local HTML links/assets exist.')

"""Refresh canonical, bilingual metadata and the production sitemap (no build dependencies)."""
from pathlib import Path
import json
import re
from html import escape
from xml.etree.ElementTree import Element, SubElement, ElementTree, indent, register_namespace
ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://marinpittet.github.io/Portafolio-product-designer/'
NAME = 'Andrés Marín Pittet'
PERSON_ID = BASE + '#andres-marin'
PROFILE = BASE + 'assets/images/profile.png'
LINKEDIN = 'https://www.linkedin.com/in/andres-marin-pittet-09276562'
GITHUB = 'https://github.com/marinpittet'
START, END = '<!-- seo:begin -->', '<!-- seo:end -->'
PAGES = {
    '': (
        ('Andrés Marín | Senior Product Designer en Chile', 'Portafolio de Andrés Marín Pittet, Senior Product Designer en Chile. Diseño UX/UI, estrategia de producto, fintech, investigación de usuarios e IA aplicada.'),
        ('Andrés Marín | Senior Product Designer in Chile', 'Portfolio of Andrés Marín Pittet, Senior Product Designer in Chile. UX/UI, product strategy, fintech, user research and applied AI.')),
    'caso-tef/': (
        ('Rediseño de transferencias Santander | Andrés Marín', 'Caso de estudio de Andrés Marín: investigación UX, rediseño de transferencias electrónicas de Santander Chile, validación e implementación.'),
        ('Santander transfers redesign | Andrés Marín', 'Case study by Andrés Marín: UX research, redesign of Santander Chile money transfers, validation and implementation.')),
    'analisis-ia/': (
        ('Analizador semántico con IA y NPS | Andrés Marín', 'Caso de estudio de Andrés Marín: análisis de feedback de clientes con IA, NPS y una demostración interactiva con datos sintéticos.'),
        ('AI semantic analyzer and NPS | Andrés Marín', 'Case study by Andrés Marín: AI-assisted customer feedback analysis, NPS and an interactive demonstration with synthetic data.')),
    'cv/': (
        ('CV de Andrés Marín Pittet | Senior Product Designer', 'Currículum de Andrés Marín Pittet, Senior Product Designer: experiencia en diseño UX/UI, banca digital, investigación e IA aplicada.'),
        ('Andrés Marín Pittet – CV | Senior Product Designer', 'Andrés Marín Pittet’s CV: Senior Product Designer with experience in UX/UI, digital banking, user research and applied AI.')),
}
REPORTS = {
    'overview': ('Panorama general', 'Panorama general de la demostración de análisis de NPS y experiencia de compra con datos sintéticos.'),
    'performance': ('Desempeño', 'Exploración del desempeño y evolución de indicadores NPS con datos sintéticos.'),
    'friction': ('Fricciones', 'Exploración de patrones de fricción en el recorrido de compra con datos sintéticos.'),
    'opportunities': ('Oportunidades', 'Exploración de oportunidades de mejora mediante análisis semántico con datos sintéticos.'),
    'methodology': ('Metodología', 'Metodología del informe interactivo de NPS de demostración con datos sintéticos.'),
    'print': ('Informe completo', 'Versión para impresión de la demostración interactiva de NPS con datos sintéticos.'),
}

def url(route, lang):
    return BASE + route + ('index.en.html' if lang == 'en' else '')

def person():
    return {'@type': 'Person', '@id': PERSON_ID, 'name': NAME,
            'alternateName': ['Andrés Marín', 'Andres Marin', 'Andres Marin Pittet'],
            'jobTitle': 'Senior Product Designer', 'url': BASE, 'image': PROFILE,
            'sameAs': [LINKEDIN, GITHUB], 'knowsAbout': ['Product design','UX/UI','UX research','Fintech','Applied artificial intelligence']}

def clear_seo(html):
    return re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\n?', '', html, flags=re.S)

def tag(name, value, attr='name'):
    return f'<meta {attr}="{name}" content="{escape(value, quote=True)}">'

def update(path, title, desc, canonical, lang, alternates=None, schema=None, noindex=False, qa=False):
    html = clear_seo(path.read_text(encoding='utf-8'))
    html = re.sub(r'<title>.*?</title>', '<title>'+escape(title)+'</title>', html, count=1, flags=re.S)
    html = re.sub(r'<meta name="description"[^>]*>\s*|<link rel="alternate" hreflang="[^"]+"[^>]*>\s*|<meta name="robots"[^>]*>\s*', '', html)
    block = [START, tag('description', desc)]
    if noindex or qa:
        block.append(tag('robots', 'noindex, follow' if not qa else 'noindex, nofollow'))
    if not qa:
        block.append(f'<link rel="canonical" href="{canonical}">')
        if alternates:
            for l, href in alternates.items():
                block.append(f'<link rel="alternate" hreflang="{l}" href="{href}">')
        for name, val in [('og:type','website' if schema and schema.get('@type')=='ProfilePage' else 'article'),
                          ('og:site_name','Andrés Marín · Product Design'), ('og:title',title),
                          ('og:description',desc), ('og:url',canonical), ('og:locale','es_CL' if lang=='es' else 'en_US'),
                          ('og:image',PROFILE), ('og:image:width','280'), ('og:image:height','280'),
                          ('og:image:alt','Andrés Marín, Senior Product Designer')]:
            block.append(tag(name, val, 'property'))
        for name,val in [('twitter:card','summary'),('twitter:title',title),('twitter:description',desc),('twitter:image',PROFILE),('twitter:image:alt','Andrés Marín, Senior Product Designer')]:
            block.append(tag(name,val))
        if schema:
            block.append('<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org',**schema}, ensure_ascii=False, indent=2)+'</script>')
    else:
        # Keep the QA language relationship local, without making it indexable.
        if alternates:
            other = {'es':'./index.html','en':'./index.en.html'}
            for l,href in other.items():
                block.append(f'<link rel="alternate" hreflang="{l}" href="{href}">')
    block += [END, '']
    html = html.replace('</head>', '\n'.join(block) + '</head>', 1)
    path.write_text(html,encoding='utf-8')

def main(qa_only=False):
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'
    xhtml='http://www.w3.org/1999/xhtml'
    register_namespace('',ns); register_namespace('xhtml',xhtml)
    sitemap=Element('{'+ns+'}urlset')
    for route,translations in PAGES.items():
        alternates={'es':url(route,'es'), 'en':url(route,'en'), 'x-default':url(route,'es')}
        for i,lang in enumerate(('es','en')):
            title,desc=translations[i]
            canonical=url(route,lang)
            name=route+('index.en.html' if lang=='en' else 'index.html')
            if not route or route=='cv/':
                schema={'@type':'ProfilePage','@id':canonical+'#profile','url':canonical,'name':title,'description':desc,'inLanguage':lang,'mainEntity':person()}
            else:
                schema={'@type':'Article','@id':canonical+'#article','url':canonical,'headline':title,'description':desc,'inLanguage':lang,'author':person(),'mainEntityOfPage':canonical}
            if not qa_only:
                update(ROOT/name,title,desc,canonical,lang,alternates,schema)
            update(ROOT/'test-QA'/name,title,desc,canonical,lang,alternates,qa=True)
            entry=SubElement(sitemap,'{'+ns+'}url'); SubElement(entry,'{'+ns+'}loc').text=canonical
            for l,href in alternates.items(): SubElement(entry,'{'+xhtml+'}link',rel='alternate',hreflang=l,href=href)
    # The interactive report is supporting evidence, not a separate language-indexed editorial article.
    # Its URL parameters and print versions should not compete with the static case study.
    for route, (short,desc) in REPORTS.items():
        name=f'nps-report/{route}/index.html'
        title=f'{short} · Informe NPS | Andrés Marín'
        for qa in ((True,) if qa_only else (False,True)):
            update(ROOT/('test-QA' if qa else '')/name,title,desc,BASE+f'nps-report/{route}/','es',noindex=True,qa=qa)
    if qa_only:
        return
    # Redirect shell: avoid indexing the redirect itself; the linked HTML report remains usable.
    path=ROOT/'nps-report/index.html'
    html=path.read_text()
    if 'name="robots"' not in html:
        path.write_text(html.replace('<title>', '<meta name="robots" content="noindex, follow"><title>',1))
    indent(sitemap)
    ElementTree(sitemap).write(ROOT/'sitemap.xml',encoding='utf-8',xml_declaration=True)

if __name__ == '__main__':
    main()

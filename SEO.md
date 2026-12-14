# SEO del portafolio

El portafolio no integra rastreadores de analítica de visitantes. Se conservan las mejoras SEO y la exclusión de QA del índice.

## SEO
- Ocho URL indexables: Inicio, Transferencias, Analizador semántico y CV, en español e inglés. Cada una tiene canonical absoluto, hreflang recíproco (es/en/x-default), descripción y metadatos sociales. Inicio y CV identifican a Andrés Marín Pittet con `ProfilePage`/`Person`; los casos lo identifican como autor. La variante sin tildes está en `alternateName`, sin ocultar ni repetir palabras en la interfaz.
- `sitemap.xml` contiene solo las ocho URL canónicas. El informe NPS interactivo, sus filtros y su impresión son evidencia complementaria del caso 02 y quedan noindex, follow; no compiten por resultados duplicados. No se incluyen QA, PDF, ni redirecciones.
- El sitio es un proyecto GitHub Pages bajo `/Portafolio-product-designer/`. Un robots.txt en esa carpeta no controla el host; la ubicación válida sería `https://marinpittet.github.io/robots.txt`. No bloquear QA en robots.txt: Google necesita leer su meta noindex. Los PDF/recursos QA son públicos y no están protegidos por dicha etiqueta.
- Después de publicar: crear/agregar la propiedad de prefijo exacto `https://marinpittet.github.io/Portafolio-product-designer/` en [Search Console](https://search.google.com/search-console/). Verificar propiedad con meta HTML o archivo de Google, enviar `sitemap.xml`, inspeccionar y solicitar indexación de la portada, revisar rendimiento para Andrés Marín, andres marin, Andrés Marín Pittet, etc. No hay garantía de posición.
- Asegurar el enlace al portafolio desde LinkedIn y CV públicos. Los enlaces actuales de navegación y textos editoriales no se cambian.
- Ejecutar `python scripts/update_seo.py` después de editar metadatos; genera el sitemap y las etiquetas. Las traducciones aprobadas se conservan; no regenerar con el diccionario histórico sin actualizarlo y revisar diferencias.

## Documentación oficial
- [Google: perfil estructurado](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [Google: sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: canonical](https://developers.google.com/search/docs/crawling-indexing/canonicalization)

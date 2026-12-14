# SEO y medición del portafolio

## Estado y publicación
Rama de revisión. No está publicado en producción. El entorno QA conserva `noindex, nofollow` y no envía telemetría.
GA4 ya tiene el ID de medición facilitado por el propietario; Clarity permanece inactivo hasta recibir el identificador del proyecto. No se requieren claves privadas. La recepción real solo se comprobará tras publicar.

## SEO
- Ocho URL indexables: Inicio, Transferencias, Analizador semántico y CV, en español e inglés. Cada una tiene canonical absoluto, hreflang recíproco (es/en/x-default), descripción y metadatos sociales. Inicio y CV identifican a Andrés Marín Pittet con `ProfilePage`/`Person`; los casos lo identifican como autor. La variante sin tildes está en `alternateName`, sin ocultar ni repetir palabras en la interfaz.
- `sitemap.xml` contiene solo las ocho URL canónicas. El informe NPS interactivo, sus filtros y su impresión son evidencia complementaria del caso 02 y quedan noindex, follow; no compiten por resultados duplicados. No se incluyen QA, PDF, ni redirecciones.
- El sitio es un proyecto GitHub Pages bajo `/Portafolio-product-designer/`. Un robots.txt en esa carpeta no controla el host; la ubicación válida sería `https://marinpittet.github.io/robots.txt`. No bloquear QA en robots.txt: Google necesita leer su meta noindex. Los PDF/recursos QA son públicos y no están protegidos por dicha etiqueta.
- Después de publicar: crear/agregar la propiedad de prefijo exacto `https://marinpittet.github.io/Portafolio-product-designer/` en [Search Console](https://search.google.com/search-console/). Verificar propiedad con meta HTML o archivo de Google, enviar `sitemap.xml`, inspeccionar y solicitar indexación de la portada, revisar rendimiento para Andrés Marín, andres marin, Andrés Marín Pittet, etc. No hay garantía de posición.
- Asegurar el enlace al portafolio desde LinkedIn y CV públicos. Los enlaces actuales de navegación y textos editoriales no se cambian.
- Ejecutar `python scripts/update_seo.py` después de editar metadatos; genera el sitemap y las etiquetas. Las traducciones aprobadas se conservan; no regenerar con el diccionario histórico sin actualizarlo y revisar diferencias.

## Google Analytics 4
1. En [Google Analytics](https://analytics.google.com/) crear o utilizar una propiedad GA4 del propietario.
2. Crear un flujo Web con la URL completa del portafolio y copiar su ID de medición (G-…).
3. En el flujo, desactivar la medición mejorada para evitar duplicados por cambios de historial/filtros y no capturar destinos completos de enlaces, búsquedas o campos. Se usan vistas de página manuales y eventos controlados. No activar Google Signals ni publicidad.
4. Completar `ga4` en `assets/js/analytics-config.js`. No usar una clave API ni el ID numérico de propiedad.
5. Tras publicar y aceptar analítica, verificar una vista por carga en Tiempo real y DebugView/Tag Assistant. Confirmar atribución, idioma, dispositivo, fuentes y que el rechazo bloquea la inicialización. Para desgloses de eventos registrar las dimensiones personalizadas `portfolio_page`, `site_language` y `destination` (ámbito evento).
6. Marcar como eventos clave los que interesen al propietario, por ejemplo `cv_download_click` y `contact_click` (intención de contacto, no confirmación de descarga ni contacto efectivo).

## Microsoft Clarity
1. En [Clarity](https://clarity.microsoft.com/) crear o utilizar un proyecto del propietario, con la URL pública del portafolio.
2. En Settings → Setup, copiar el identificador del proyecto del código de instalación (no un token API). Completar `clarity` en `assets/js/analytics-config.js`.
3. Activar Consent Mode (cookies desactivadas por defecto), configurar Masking: Balanced o Strict si se prefiere máxima privacidad. Se enmascaran expresamente los datos de contacto con `data-clarity-mask`. No habilitar integraciones publicitarias.
4. Tras publicar, aceptar analítica en producción y verificar recepción de una sesión, heatmaps y grabaciones. Confirmar que los contactos aparecen enmascarados y que no llegan sesiones desde QA.

## Eventos
| Evento | Significado |
|---|---|
| page_view | Carga real de página; no se duplican anclas ni filtros (una vista manual). |
| case_open_click | Clic a un caso de estudio. |
| cv_open_click | Clic de apertura del CV. |
| cv_download_click | Clic del botón de descarga del CV. |
| contact_click | Intención de contacto por email, teléfono o LinkedIn. Solo se manda la categoría. |
| nps_open_click | Clic de apertura del informe NPS desde el portafolio. |
| nps_pdf_download_click / nps_print_click | Clic de descarga o impresión del informe NPS. |
| section_navigation | Navegación mediante una ancla del documento existente. |
| language_switch | Cambio ES/EN mediante el selector. |

La integración es de consentimiento básico: no carga SDK ni transmite datos a Google/Microsoft antes de aceptar. El aviso se ofrece en ambos idiomas; aceptar y rechazar tienen igual prioridad, con opción persistente para cambiar la decisión. Al retirar consentimiento se comunica el rechazo y se recarga la página. Los eventos se limitan a producción HTTPS y rutas verificadas; no se pasan direcciones de contacto, texto libre ni valores de filtros como parámetros de eventos. El tráfico de quienes rechacen analítica no se medirá.
La medición mejorada de GA4 y la máscara/Consent Mode de Clarity requieren configuración de cuenta. Sin identificadores y activación no hay datos reales ni prueba de recepción.

## Documentación oficial
- [Google: perfil estructurado](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [Google: sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: canonical](https://developers.google.com/search/docs/crawling-indexing/canonicalization)
- [GA4: vistas de página](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google: modo de consentimiento](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Microsoft: consentimiento v2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
- [Microsoft: enmascaramiento](https://learn.microsoft.com/en-us/clarity/clarity-masking)

# Estado del portafolio · 2026-11-06

HTML original recuperado desde Portfolio/MVP/sitio-web/sitio-web. Se conserva una copia original en esa ubicación.

## Cambios
- Discovery del caso TEF actualizado con el relato del usuario en «MVP Portafolio HTML».
- Encargo y diagnóstico en septiembre de 2023 distinguidos del período de diseño previamente documentado.
- Alcance >80 %, metodología Useberry, cuatro hallazgos, benchmark y limitaciones documentados sin añadir resultados de pruebas.
- Figma se mantiene únicamente como referencia histórica. No acceder ni modificar.
- Las secciones restantes y las cifras atribuidas al CV se conservan del MVP; no se han verificado de nuevo contra ese documento.

## Pendientes
- Retomar más adelante cómo se organizaron la ideación y la priorización. No preguntar durante la publicación.
- Repositorio conectado mediante GitHub: https://github.com/marinpittet/Portafolio-product-designer. HTML y .nojekyll subidos a main.
- GitHub Pages activado desde main / (root), con HTTPS. El usuario hizo público el repositorio.
- HTML sin proceso de compilación; navegación por hash compatible con Pages. Las actualizaciones en main se publican automáticamente.
- Raleway y Roboto Slab de Google Fonts alojadas localmente como WOFF2 variables, con precarga y display=swap.
- Estilos y navegación separados en assets/css y assets/js; foto original en assets/images/profile.png.


## QA de portada · 2026-11-26

- Base validada contra `main` en `dd2e266e8034ffa63ac1a032379bd2d0ec37dcbd`. Fuente editorial para ES: textos aprobados en la conversación de Portafolio. La portada EN incluye la traducción de esos bloques.
- Rutas de portada `/index.html` y `/index.en.html`. Anclas `#sobre-mi`, `#proyectos`, `#analisis-ia` y `#juego-rol`. El índice mantiene `./caso-tef/` en ES y `./caso-tef/index.en.html` en EN.
- Los apoyos visuales del 02 y 03 son ejemplos editoriales estáticos en HTML. El 02 usa una matriz accesible de respuestas NPS sintéticas con tres etapas aprobadas: Resumen del pedido, Pago y Comprobante de compra. En anchos estrechos las filas se apilan como fichas. Los iconos del 03 identifican voz y texto.
- Verificado: diferencias acotadas a la portada, los estilos nuevos y la traducción. Los archivos de TEF, el hero, la navegación y el footer coinciden con la base. Los enlaces internos y los recursos referenciados por ambas portadas existen.
- Portada aprobada y publicada en la raíz de GitHub Pages. La vista de revisión conserva la versión aprobada en `/test-QA/#analisis-ia`.
- La matriz del caso 02 ocupa la columna derecha bajo la descripción. Mantiene la tabla semántica y la presentación en fichas cuando falta espacio. Las citas del 02 y la acción del jugador en el 03 usan comillas y cursiva.
- QA previo: la navegación cambia a la de escritorio en anchos fraccionales entre los rangos de estilos existentes. El ajuste de los breakpoints generales queda pendiente.

## Abrir y publicar

1. Extrae `sitio-web.zip`. Abre una terminal en la carpeta `sitio-web` y ejecuta `python -m http.server 8000`.
2. Abre `http://localhost:8000/#proyectos` en el navegador. El selector ES / EN conserva la sección abierta.
3. Tras aprobar QA, copia el contenido de la carpeta a la raíz de la rama que GitHub Pages tiene configurada para publicar. Conserva el archivo `.nojekyll`. Para este repositorio, la fuente documentada es `main` y la carpeta raíz.


## Publicación del caso 02 · 2026-11-28

- Se promueven desde `/test-QA/` exclusivamente las mejoras aprobadas de portada y capítulos 04–07 del Analizador semántico (ES/EN), incluidos ICQ/IEF, ledger, golden tests y diagrama de exploración semántica. CSS `semantic-03` con nota centrada y codos continuos.
- Se conserva íntegra la navegación productiva (`navigation.css?v=2`, `navigation.js?v=1`). Las páginas productivas no incluyen `noindex`; QA conserva esa etiqueta.
- No se regeneraron traducciones con `i18n/build_english.py`; se publican las páginas ES/EN revisadas. Antes de usar el generador, actualizar su diccionario y comprobar que conserva la navegación y las traducciones aprobadas.
- Verificación: las cuatro páginas publicadas coinciden con las versiones QA salvo la etiqueta `noindex`. CSS específico idéntico a QA. Validación visual y estado del despliegue de Pages pendientes de comprobar en navegador.

## Publicación editorial CV y home · 2026-12-01

- Autorizada por el usuario: promoción de los textos aprobados de TEF en CV y del caso 02 en home, ES/EN. Se sustituyeron exclusivamente los fragmentos editoriales correspondientes; el resto de producción se conservó.
- Verificación: los cuatro fragmentos productivos coinciden con QA en el repositorio. Despliegue de GitHub Pages y render visual pendientes de verificar.

## Revisión SEO y analítica · 2026-12-14
- Base de revisión: 15ba302e3958137da7d571c9cb9576726254d76a. Inventario: 8 páginas editoriales ES/EN, 6 vistas del informe NPS y una redirección; sus equivalentes QA y dos herramientas de QA.
- Metadatos, canonical, hreflangs absolutos, JSON-LD Person/ProfilePage/Article, Open Graph/Twitter y sitemap de ocho URL. Informe noindex; QA sigue noindex, nofollow. No se modifica el relato aprobado ni el diseño editorial.
- GA4 y Clarity compartidos, sin IDs inventados, con consentimiento explícito bilingüe, exclusión de QA/local y eventos permitidos. Las cuentas se deben configurar y verificar con el propietario. No incluir robots.txt en subcarpeta (no sería efectivo).
- Guía de configuración: ANALYTICS-SEO.md. No fusionar/publicar sin aprobación explícita. Validación de datos reales, indexación y configuración en cuentas pendiente.
- Pruebas ejecutadas: `python tests/verify-seo.py` (8 canónicas, hreflangs recíprocos y JSON-LD válido; 17 páginas QA noindex; destinos locales de HTML existentes), `node tests/verify-analytics.cjs` (SDK simulados sin red: aceptación/rechazo/revocación, rutas, una vista por carga, eventos y parámetros), `node --check assets/js/analytics.js`, `git diff --check` y regeneración idempotente de SEO. URL productiva existente respondió HTTP 200; robots.txt en raíz del host 404.
- NO VERIFICADO: render visual/breakpoints (Chromium del entorno no tiene ejecutable), validación de resultados en Google, recepción y consentimiento real de GA4/Clarity. El generador de traducción histórico no se ejecutó para preservar traducciones aprobadas.

- GA4: identificador auténtico facilitado por el propietario, configurado en la rama de revisión. Clarity aún pendiente. Recepción real de datos y publicación pendientes.

- Clarity: identificador del proyecto facilitado por el propietario, incorporado al mismo archivo de configuración que GA4. Ambas integraciones están listas para publicar previa aprobación explícita y validar recepción de datos reales.

## Publicación SEO y analítica · 2026-12-14
- El propietario autorizó expresamente pasar a producción las tres mejoras. Revisión previa: los tests de SEO y analítica simulada pasaron con ambos identificadores reales configurados; recepción de datos y despliegue aún por comprobar.

- Despliegue GitHub Pages del merge 601107bc32467ad32295e8a61f2bc83c677a1115: éxito. Comprobación HTTP 200 de las 14 páginas con analítica, entorno QA, sitemap (8 URL), script y ambos IDs. Navegador de producción: portada y aviso comprobados visualmente en escritorio; ninguna etiqueta externa antes de aceptar, GA4 y Clarity aparecen al aceptar (incluida carga del script de Clarity), y desaparecen al revocar. Se ajusta la concordancia gramatical del aviso en ES/EN. La validación de recepción en los paneles del propietario y del resto de breakpoints continúa pendiente.

## Revisión de aviso y política de privacidad · 2026-12-14
- Base: `ad275f10e6948e15df50f6be7ed0ae43be7015c6`. El propietario aprobó el mensaje en primera persona. Se conservan título, acción de rechazo/aceptación con igual jerarquía y acceso a preferencias; se añade enlace a la política del portafolio en aviso y pie de página.
- Candidata ES/EN: `privacidad/`, con recursos y tokens editoriales locales, noindex, fuera del sitemap y sin envío de analítica; permite gestionar la decisión. La vista `test-QA/` de Inicio ES/EN y las dos páginas de política usan el mismo aviso con estado aislado y sin SDK. No modificar `main` ni publicar producción sin aprobación explícita.
- Verificación: tests de JS simulados (consentimiento, revocación, aislamiento QA incluso con IDs, política sin solicitudes, textos y enlaces bilingües, sincronización de retirada entre pestañas); test SEO (8 URL canónicas, noindex de QA y política, enlaces/recursos locales). La revisión visual en navegador y recepción real tras el cambio quedan NO VERIFICADAS; no hay ejecutable local de Chromium. En el panel de GA4, el propietario confirmó recepción antes de esta revisión. No se ha verificado configuración de retención en las cuentas.
- Siguiente tarea: revisión y aprobación explícita del propietario, promover la candidata y comprobar en navegador los breakpoints y comportamiento en GitHub Pages.

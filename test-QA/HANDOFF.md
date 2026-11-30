# QA · 2026-11-28

Base productiva: commit `68aed5dee85e9343324bccbf12182c97bd33fdb5` (navegación y cabecera responsive). Los commits posteriores hasta `9236da9d02534eef7d787b2efe89aa03c6e95e0e` contienen los ajustes de contenido aprobados del caso 02 exclusivamente en QA.

Se sincronizan las rutas públicas, recursos, CSS y JavaScript con la raíz de producción. Excepciones intencionales: meta robots noindex en QA, página de verificación editorial y este registro. Se reaplican exclusivamente el bloque del caso 02 en la portada (ES/EN), los capítulos 04–07 del caso 02 (ES/EN) y el CSS del diagrama semántico aprobado. No se modifica producción ni el generador de traducciones i18n de la raíz.

Antes de cualquier futura actualización, comparar los archivos de QA contra la raíz y conservar los cambios de navegación más recientes. Para promover el caso 02, trasladar solo los cambios de contenido y estilos específicos aprobados; no copiar la carpeta QA completa ni su etiqueta noindex. Mantener ES/EN sincronizados. Si se regenera EN, actualizar antes el diccionario de traducción correspondiente.

Verificación: comparación de árboles y contenido del repositorio; revisión visual responsive y despliegue en navegador pendientes.

Ajuste visual QA: nota del diagrama de exploración semántica centrada en el ancho completo de la figura; conectores compensados por el gap real de columnas y unidos mediante un solape mínimo. CSS semantic-02 en ES/EN. Verificación visual en navegador pendiente.

Corrección de las cuatro esquinas del esquema semántico tras captura del usuario: cada codo lateral utiliza un único borde CSS continuo, conectado al centro de su tarjeta y solapado con el eje central. Se mantiene la disposición móvil. Cache CSS semantic-03 (ES/EN). Revisión visual en navegador pendiente.

## Informe evolutivo de NPS

- Referencia: `Informe_NPS_TEF_anonimizado.html`, abril de 2026 frente a marzo. Se recuperaron el relato de transferencias a terceros, la portada editorial, las 13 secciones, las seis tablas y las citas sintéticas. La serie diaria de referencia tiene 29 tramos, omite el 12 de abril y conserva los totales por semana y mes.
- Ruta: `analisis-ia/informe/index.html`. La sección 13 «Demostración» enlaza al mismo informe en español desde ambas versiones del caso. El informe HTML usa fuentes locales y abre directamente con el corte preparado.
- Lectura: índice lateral por encima de 1040 px y desplegable en pantallas más estrechas. La portada se apila desde 760 px. Las tablas de desempeño se leen como fichas en móvil. El cruce por dispositivo conserva la matriz y permite desplazamiento horizontal dentro de la tabla.
- Interacciones: navegación por anclas, pulso por día, semana, mes y término, restablecimiento, consulta del desglose y exportación A4. La vista de impresión usa el filtro inicial y restaura la selección al regresar.
- Verificación en Chromium a 320, 360, 393, 480, 600, 759, 760, 761, 799, 800, 1024, 1040, 1041, 1279, 1280, 1440 y 1920 px. Comprobados límites del gráfico y del documento, navegación con teclado, enlaces ES/EN, filtros de pulso y PDF. Siguiente paso: revisión editorial en QA.

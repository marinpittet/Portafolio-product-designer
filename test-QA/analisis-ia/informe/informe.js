(() => {
  const data = context();
  const { overall, baseline, reference, window: period, filters, comments, friction } = data;
  const delta = difference(overall.nps, baseline.nps);
  const top = strongestCategories(friction)[0];
  const locations = stages.map(([label, , opportunity], index) => ({
    label, index, opportunity, records: friction.filter(record => record.stage === index)
  }));
  const hotspot = locations.filter(({ records }) => records.length)
    .sort((a, b) => b.records.length - a.records.length)[0];
  const history = monthlySeries(context({ ...filters, period: 'all', compare: 'none' }));
  const historyRange = dates({ start: history[0].start, end: history.at(-1).end });
  const signedPoints = value => value == null ? '—' : signed(value) + ' pts';
  const cards = (items, extra = '') => '<div class="report-cards ' + extra + '">' +
    items.map(([label, html, tag]) => '<section class="report-card">' +
      (tag ? '<p class="report-tag">' + tag + '</p>' : '') + heading(label) + html + '</section>').join('') + '</div>';
  const callout = (label, text) => '<aside class="report-callout"><p><strong>' + label + '</strong> ' + text + '</p></aside>';
  const signedChange = count => reference ? signed(count) : '—';
  const countText = count => fmt(count) + (count === 1 ? ' comentario' : ' comentarios');
  const analysis = top.records.length ? '<strong>' + top.label + '</strong> reúne ' +
    countText(top.records.length) + ' de fricción, el mayor volumen entre las categorías del corte.' :
    'La selección no contiene comentarios de fricción.';
  const focus = hotspot ? 'Revisar <strong>' + hotspot.label + '</strong>, la etapa con más fricciones explícitas (' +
    fmt(hotspot.records.length) + '). ' + hotspot.opportunity : 'Ampliar la selección para contar con evidencia por etapa.';
  const lead = overall.total ? 'El corte registra <strong>' + points(overall.nps) + ' de NPS</strong>' +
    (delta == null ? '.' : ' (' + signedPoints(delta) + ' frente a la referencia).') + ' ' + analysis :
    'La selección no contiene respuestas válidas. Prueba con un segmento o un periodo más amplio.';
  const movement = delta > 0.05 ? 'El NPS sube' : delta < -0.05 ? 'El NPS baja' :
    delta == null ? 'Balance de experiencia de compra' : 'El NPS se mantiene';
  const headline = hotspot && delta != null ? movement + ' y la fricción se concentra en <em>' + hotspot.label +
    '</em>' : hotspot ? '<em>' + hotspot.label + '</em> concentra la fricción del corte' : movement;
  const thesis = hotspot ? hotspot.label + ' concentra ' + countText(hotspot.records.length) +
    ' de fricción con etapa explícita. Es el primer punto para revisar los comentarios y validar una intervención.' :
    'Los comentarios con una etapa explícita permiten localizar oportunidades de mejora en el recorrido.';

  const reportChart = id => '<svg class="report-plot" id="' + id + '" aria-hidden="true"></svg>';
  const compositionSummary = () => '<div class="stack" aria-hidden="true">' + overall.counts.map(count =>
    '<span style="width:' + (ratio(count, overall.total) ?? 0) + '%"></span>').join('') + '</div>' +
    '<dl class="report-bands">' + bands.map((label, index) => '<div>' +
      sentence(label, fmt(overall.counts[index]) + ' · ' + pct(overall.counts[index], overall.total)) + '</div>').join('') + '</dl>';

  function historicalSection() {
    const appWebGap = records => difference(...channels.map(channel =>
      aggregate(records.filter(record => record.channel === channel)).nps));
    const gap = appWebGap(data.current);
    const oldGap = appWebGap(data.previous);
    const referenceCards = reference ? metrics([
      ['Δ NPS', signedPoints(delta), points(baseline.nps) + ' → ' + points(overall.nps)],
      ['Δ base válida', signed(overall.total - baseline.total), fmt(baseline.total) + ' → ' + fmt(overall.total)],
      ['Δ brecha App–Web', signedPoints(difference(gap, oldGap)), points(oldGap) + ' → ' + points(gap)]
    ]) : '';
    return comparisonSummary(data) + referenceCards + '<figure class="report-chart">' +
      '<figcaption><strong>Serie histórica del segmento</strong> <span id="history-caption"></span></figcaption>' +
      '<div class="tools">' + control('history-indicator', 'Indicador',
        options([['nps', 'NPS mensual'], ['mom', 'Variación mensual (MoM)']], 'nps')) + '</div>' +
      reportChart('history-chart') + '<ul class="chart-values" id="history-values"></ul>' +
      '</figure>' + disclosure('Ver histórico y bases mensuales', table('Histórico del segmento', ['Mes', 'Base', 'NPS', 'MoM'],
      history.map(row => [monthName(row.id), fmt(row.total) + low(row.total), points(row.nps), signedPoints(row.delta)]))) +
      note('El histórico cubre los meses completos del escenario. MoM compara cada mes con el mes calendario anterior.');
  }

  function strengths() {
    const positive = comments.filter(record => record.driver);
    const ranking = positives.map(([label]) => ({ label, value: positive.filter(record => record.driver === label).length }))
      .filter(({ value }) => value).sort((a, b) => b.value - a.value);
    return ranking.length ? panel('Motivos positivos más mencionados', rankBars(ranking.map(item => ({
      ...item, detail: pct(item.value, positive.length) + ' de los comentarios con motivo positivo'
    })), { suffix: '', limit: ranking[0].value })) + cards(ranking.slice(0, 3).map(({ label }) => [
      label, evidence(positive.filter(record => record.driver === label), 1)
    ])) : note('Sin motivos positivos registrados para esta selección.');
  }

  function functionalFriction() {
    const ranked = strongestCategories(friction).map(({ label, records }) => {
      const previous = data.previousFriction.filter(record => categories[record.category] === label).length;
      return [label, p('Índice de severidad <strong>' + fmt(severity(records), 2) + '</strong>' +
        (reference ? ' · Variación ' + signedChange(records.length - previous) : '')), countText(records.length)];
    });
    const hotspots = locations.flatMap(({ label, records }) => strongestCategories(records)
      .map(({ label: category, records: group }) => ({ label, category, group, severity: severity(group) })))
      .filter(({ group }) => group.length)
      .sort((a, b) => b.group.length - a.group.length || a.severity - b.severity).slice(0, 3);
    return cards(ranked, 'report-cards--compact') +
      heading('Principales cruces de categoría y etapa') +
      (hotspots.length ? cards(hotspots.map(({ label, category, group, severity }) => [
        category + ' · ' + label, p('Índice de severidad <strong>' + fmt(severity, 2) + '</strong>') +
        disclosure('Ver comentario', evidence(group, 1)), countText(group.length)
      ])) : note('Sin cruces con una etapa explícita.'));
  }

  function semanticSection() {
    return callout('Universo de análisis.', fmt(comments.length) + ' comentarios utilizables para esta lectura · ' +
      fmt(friction.length) + ' con fricción. Un comentario puede mencionar varios términos.') +
      '<figure class="report-chart"><figcaption><strong>Pulso de términos recurrentes</strong> <span>Menciones por tramo</span></figcaption>' +
      '<div class="tools" id="pulse-tools">' +
      control('pulse-granularity', 'Agrupar por', options([['day', 'Día'], ['week', 'Semana (7 días)'], ['month', 'Mes']], initialGranularity)) +
      control('pulse-term', 'Término', options(pulseTerms, 'all')) +
      '<button type="button" id="pulse-reset">Restablecer filtros</button></div>' +
      '<div id="pulse-metrics"></div>' + reportChart('pulse-chart') +
      '<ul class="report-chart-legend" id="pulse-legend" aria-label="Series del gráfico"></ul>' +
      '<p class="note">Un comentario puede sumar a más de una serie del gráfico.</p>' +
      '<p class="sr-only" id="pulse-status" role="status"></p></figure>' +
      '<details class="disclosure" id="pulse-breakdown"><summary>Ver desglose por tramo</summary><div id="pulse-table"></div></details>' +
      '<div id="pulse-comparison"></div>' +
      cards(patterns.map(({ label }, index) => [label, friction.filter(record => record.patterns.includes(index))])
        .filter(([, records]) => records.length).sort((a, b) => b[1].length - a[1].length).slice(0, 2)
        .map(([label, records]) => ['Evidencia · ' + label, evidence(records, 1)]));
  }

  function stageEvidenceDetails(index) {
    const { summary, detail, examples } = stageDiagnosis(data, index);
    return summary + detail + '<h4>Comentarios representativos</h4>' + examples;
  }

  function journeySection() {
    const noStage = comments.filter(record => record.stage == null).length;
    return callout('Cobertura de etapas.', fmt(noStage) + ' de ' + fmt(comments.length) +
      ' comentarios carecen de una etapa explícita. El diagnóstico se apoya en los comentarios localizables.') +
      '<ol class="report-stages">' + locations.map(({ label, index, opportunity, records }) => {
        const category = strongestCategories(records)[0];
        return '<li><p class="report-tag">Etapa ' + (index + 1) + '</p>' + heading(label) +
          p('<strong>' + countText(records.length) + ' de fricción</strong>') +
          p(records.length ? category.label + ' es la categoría más mencionada. ' + opportunity :
            'Sin fricciones atribuidas a esta etapa en el corte.') +
          (records.length ? disclosure('Ver diagnóstico y comentarios', stageEvidenceDetails(index)) : '') +
          '</li>';
      }).join('') + '</ol>' + disclosure('Ver matrices del recorrido', journeyHeatmap(data, true) + journeyTimeline(data));
  }

  const initialGranularity = duration(period) > 60 ? 'month' : 'day';
  const pulseTerms = [['all', 'Top ' + patterns.length], ...patterns.map(({ label }, index) => [String(index), label])];
  const segmentChart = (dimension, choices) => {
    const rows = choices.map(([key, label]) => {
      const now = aggregate(data.current.filter(record => record[dimension] === key));
      const past = aggregate(data.previous.filter(record => record[dimension] === key));
      return { label, value: now.nps, detail: 'n=' + fmt(now.total) + low(now.total) +
        (reference ? ' · Δ ' + signedPoints(difference(now.nps, past.nps)) : '') };
    });
    return rankBars(rows, { diverging: true });
  };
  const flowChoices = flows.filter(([key]) => filters.flow === 'all' || key === filters.flow);
  const platformChoices = matchingPlatforms(filters).map(({ id, label }) => [id, label]);

  const sections = [
    ['resumen', 'Resumen ejecutivo', 'Qué cambió y dónde intervenir',
      cards([['Hechos observados', p('NPS de <strong>' + points(overall.nps) + '</strong> sobre ' + fmt(overall.total) +
        ' respuestas válidas.' + (delta == null ? '' : ' La variación frente a la referencia es de <strong>' +
        signedPoints(delta) + '</strong>.'))], ['Interpretación analítica', p(analysis)], ['Qué revisar primero', p(focus)]])],
    ['panorama', 'Panorama general del NPS', 'Composición del NPS e intención del comentario',
      split(panel('Composición de la muestra', compositionSummary()),
        panel('Lectura ejecutiva', p('El corte reúne ' + fmt(overall.counts[0]) + ' promotores, ' +
        fmt(overall.counts[1]) + ' neutros y ' + fmt(overall.counts[2]) + ' detractores. La matriz cruza la banda de encuesta con la intención del texto.'))) +
      intentMatrix(data) + note(bandNote)],
    ['contexto', 'Contexto comparativo', 'Variación del corte y evolución histórica', historicalSection()],
    ['flujo', 'Desempeño por flujo', 'NPS según el origen del recorrido', segmentChart('flow', flowChoices) +
      disclosure('Ver desempeño y composición por flujo', flowTable(data)) + note(baseNote)],
    ['plataforma', 'Desempeño por plataforma', 'Diferencias por canal y plataforma', segmentChart('platform', platformChoices) +
      disclosure('Ver matriz de flujo × plataforma', platformMatrix(data)) +
      disclosure('Ver desempeño y composición por plataforma', platformTable(data)) + note(baseNote)],
    ['fortalezas', 'Fortalezas', 'Qué está sosteniendo la recomendación', strengths()],
    ['fricciones', 'Fricciones del período', 'Qué categorías concentran la fricción', functionalFriction()],
    ['patrones', 'Patrones semánticos', 'Cómo evolucionan los términos de fricción', semanticSection()],
    ['journey', 'Recorrido y puntos de fricción', 'Dónde aparecen las fricciones en la compra', journeySection()],
    ['hipotesis', 'Síntesis causal', 'Síntoma, mecanismo probable y oportunidad', causal(data)],
    ['priorizacion', 'Priorización impacto / esfuerzo', 'Qué hipótesis conviene probar primero', priorities()],
    ['seguimiento', 'Plan de acción y seguimiento', 'Qué probar y qué medir en el siguiente corte', followup(data, items => cards(items.map(([label, text], index) =>
        [label, p(text), ['0–30 días', '30–60 días', '60–90 días'][index]])))],
    ['anexos', 'Metodología y anexos', 'Fuentes y criterios de lectura', callout('Corte del informe.', dates(period) +
      (reference ? ' · Referencia ' + dates(reference) : '') + ' · ' + history.length + ' meses en el histórico sintético.') + methodology()]
  ];

  const query = new URLSearchParams(filters);
  $('#report').innerHTML = '<header class="report-hero"><div class="report-lead">' +
    '<p class="editorial-label">Experiencia de compra · Informe evolutivo NPS</p>' +
    '<h1 id="report-title">' + headline + '</h1>' +
    '<p class="report-deck">' + lead + '</p><p class="report-scope">' + escapeHtml(scope(data, true)) + '</p>' +
    '<p class="report-source">Demostración con datos sintéticos de un comercio electrónico ficticio.</p></div>' +
    '<div class="report-hero-side"><div class="report-kpi"><p class="report-tag">NPS global del período</p>' +
    '<strong class="report-kpi-value">' + fmt(overall.nps, 1) + '</strong>' +
    '<p>' + (delta == null ? comparisonLabel(data) : signedPoints(delta) + ' frente a la referencia') + '</p>' +
    compositionSummary() + '</div><aside class="report-thesis"><p class="report-tag">Tesis de lectura</p>' +
    p(thesis) + '</aside></div></header>' +
    '<div class="report-actions">' +
    '<a class="action" href="../../dashboard-analizer/index.html?' + query + '#informe">Volver al dashboard</a>' +
    '<button type="button" id="print-report">Imprimir o guardar PDF</button></div>' + reportMetrics(data) +
    sections.map(([id, label, title, html], index) => '<section class="report-block" id="' + id +
      '" tabindex="-1" aria-labelledby="' + id + '-title"><header class="report-block-heading">' +
      '<p class="editorial-label">' + String(index + 1).padStart(2, '0') + ' · ' + label + '</p>' +
      '<h2 id="' + id + '-title">' + title + '</h2></header>' + html + '</section>').join('') +
    '<footer class="report-footer"><a href="../index.html#demostracion">Volver al caso de estudio</a></footer>';

  const sectionLinks = sections.map(([id, label], index) => '<a href="#' + id + '"><span aria-hidden="true">' +
    String(index + 1).padStart(2, '0') + '</span>' + label + '</a>').join('');
  document.querySelectorAll('.chapter-nav').forEach(nav => { nav.innerHTML = sectionLinks; });

  function drawChart(svg, labels, series, domain, mode = 'line') {
    const width = Math.max(200, Math.floor(svg.clientWidth));
    const height = width < 450 ? 198 : 260;
    const left = 39;
    const right = width - 22;
    const bottom = height - 27;
    const top = 12;
    const [min, max] = domain;
    const x = i => labels.length < 2 ? (left + right) / 2 : left + i * (right - left) / (labels.length - 1);
    const y = value => bottom - (value - min) * (bottom - top) / (max - min);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    const ticks = Array.from({ length: 5 }, (_, i) => min + i * (max - min) / 4);
    const grid = ticks.map(value => '<line x1="' + left + '" x2="' + right + '" y1="' + y(value) + '" y2="' + y(value) +
      '" class="' + (value === 0 ? 'report-plot-zero' : '') + '"/><text x="' + (left - 7) +
      '" y="' + (y(value) + 4) + '" text-anchor="end">' + fmt(value, 1) + '</text>').join('');
    const stride = Math.max(1, Math.ceil((labels.length - 1) / Math.floor((right - left) / 51)));
    const axis = labels.map((label, i) => i === labels.length - 1 || i % stride === 0 && labels.length - i > stride ?
      '<text x="' + x(i) + '" y="' + (height - 5) + '" text-anchor="middle">' + escapeHtml(label) + '</text>' : '').join('');
    const marks = series.map(({ values, color, dash = '' }) => values.map((value, i) => {
      if (value == null) return '';
      const previous = values[i - 1];
      const barWidth = Math.min(22, (right - left) / values.length * .58);
      if (mode === 'bar') {
        return '<rect x="' + (x(i) - barWidth / 2) + '" y="' + Math.min(y(value), y(0)) + '" width="' + barWidth +
          '" height="' + Math.max(1, Math.abs(y(value) - y(0))) + '" fill="' + (value < 0 ? 'var(--accent)' : color) + '"/>';
      }
      return (previous == null ? '' : '<path d="M' + x(i - 1) + ' ' + y(previous) + 'L' + x(i) + ' ' + y(value) +
        '" fill="none" stroke="' + color + '" stroke-dasharray="' + dash + '"/>') +
        (labels.length > 45 ? '' : '<circle cx="' + x(i) + '" cy="' + y(value) + '" r="2.65" fill="' + color + '"/>');
    }).join('')).join('');
    svg.innerHTML = grid + axis + marks;
  }

  const historySvg = $('#history-chart');
  const historySelect = $('[name="history-indicator"]');
  function updateHistory() {
    const mom = historySelect.value === 'mom';
    const values = history.map(row => mom ? row.delta : row.nps);
    const extent = Math.max(10, ...values.map(value => Math.abs(value ?? 0)));
    const limit = Math.ceil(extent / 20) * 20;
    drawChart(historySvg, history.map(({ id }) => monthCode(id)),
      [{ values, color: 'var(--green)' }], mom ? [-limit, limit] : [values.some(value => value < 0) ? -100 : 0, 100], mom ? 'bar' : 'line');
    $('#history-caption').textContent = historySelect.selectedOptions[0].textContent + ' · ' + historyRange;
    $('#history-values').innerHTML = history.map(({ id, total }, index) =>
      '<li><span>' + monthCode(id) + '</span><strong>' + (mom ? signedPoints(values[index]) : points(values[index])) +
      '</strong><small>n=' + fmt(total) + low(total) + '</small></li>').join('');
  }

  const pulseSvg = $('#pulse-chart');
  const granularity = $('[name="pulse-granularity"]');
  const term = $('[name="pulse-term"]');
  let pulsePlot;
  function drawPulse() {
    drawChart(pulseSvg, pulsePlot.labels, pulsePlot.series, pulsePlot.domain);
  }
  function updatePulse(announce = false) {
    const indices = term.value === 'all' ? patterns.map((_, index) => index) : [Number(term.value)];
    const rows = trendBuckets(granularity.value, period).map(bucket => {
      const base = friction.filter(record => record.date >= bucket.start && record.date <= bucket.end);
      const values = indices.map(index => base.filter(record => record.patterns.includes(index)).length);
      return { ...bucket, values, total: sum(values) };
    });
    const accumulated = sum(rows.map(row => row.total));
    const maximum = Math.max(...rows.map(row => row.total));
    const peaks = maximum ? rows.filter(row => row.total === maximum) : [];
    const filterName = term.selectedOptions[0].textContent;
    const patternSeries = indices.map((index, column) => ({
      ...patterns[index], values: rows.map(row => row.values[column])
    }));
    const series = indices.length === 1 ? patternSeries : [
      { label: 'Total agregado', color: 'var(--muted)', dash: '5 5', values: rows.map(row => row.total) },
      ...patternSeries
    ];
    pulsePlot = { labels: rows.map(row => row.axis), series, domain: [0, Math.max(4, Math.ceil(maximum / 4) * 4)] };
    drawPulse();
    $('#pulse-metrics').innerHTML = metrics([
      ['Filtro activo', filterName, granularity.selectedOptions[0].textContent],
      ['Menciones acumuladas', fmt(accumulated), 'En ' + countText(friction.length) + ' de fricción'],
      ['Pico agregado', maximum ? fmt(maximum) : '—', peaks.length ? peaks.slice(0, 3).map(row => row.label).join(' · ') +
        (peaks.length > 3 ? ' · +' + fmt(peaks.length - 3) + ' tramos' : '') : 'Sin menciones']
    ]);
    $('#pulse-legend').innerHTML = series.map(({ label, color, dash, values }) =>
      '<li><svg viewBox="0 0 28 8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="' + color +
      '" stroke-width="2.6" stroke-dasharray="' + (dash || 'none') + '"/></svg>' + label + ' <strong>' +
      fmt(sum(values)) + '</strong></li>').join('');
    $('#pulse-table').innerHTML = table('Menciones en cada tramo', ['Tramo', 'Menciones', 'Término principal'],
      rows.map(({ label, values, total }) => {
        const highest = Math.max(...values);
        const leaders = highest ? values.flatMap((value, index) => value === highest ? [patterns[indices[index]].label] : []) : [];
        return [label, fmt(total), leaders.length ? leaders.join(' · ') + ' (' + fmt(highest) + ')' : 'Sin menciones'];
      }));
    $('#pulse-comparison').innerHTML = patternComparison(data, new Set(indices));
    if (announce) $('#pulse-status').textContent = filterName + ' · ' + rows.length + ' tramos · ' + accumulated + ' menciones.';
  }

  function setupMobileTables() {
    document.querySelectorAll('.report-content .wide').forEach(region => {
      const hint = document.createElement('p');
      hint.className = 'report-table-hint note';
      hint.textContent = 'Desliza para ver todas las columnas.';
      hint.hidden = true;
      region.before(hint);
      new ResizeObserver(() => {
        hint.hidden = region.scrollWidth <= region.clientWidth + 1;
      }).observe(region);
    });
  }

  updateHistory();
  updatePulse();
  setupMobileTables();
  historySelect.addEventListener('change', updateHistory);
  $('#pulse-tools').addEventListener('change', () => updatePulse(true));
  $('#pulse-reset').addEventListener('click', () => {
    granularity.value = initialGranularity;
    term.value = 'all';
    updatePulse(true);
  });
  const observeWidth = (element, draw) => {
    let width = element.clientWidth;
    new ResizeObserver(() => {
      if (width === element.clientWidth) return;
      width = element.clientWidth;
      draw();
    }).observe(element);
  };
  observeWidth(historySvg, updateHistory);
  observeWidth(pulseSvg, drawPulse);

  $('#print-report').addEventListener('click', () => window.print());
  let openedForPrint = [];
  let printFilters = null;
  window.addEventListener('beforeprint', () => {
    if (printFilters) return;
    printFilters = [granularity.value, term.value];
    granularity.value = initialGranularity;
    term.value = 'all';
    updatePulse();
    openedForPrint = [...document.querySelectorAll('.report-content details:not([open])')];
    openedForPrint.forEach(detail => { detail.open = true; });
    updateHistory();
  });
  window.addEventListener('afterprint', () => {
    if (!printFilters) return;
    [granularity.value, term.value] = printFilters;
    printFilters = null;
    openedForPrint.forEach(detail => { detail.open = false; });
    openedForPrint = [];
    updatePulse();
    updateHistory();
  });

  const initialAnchor = document.getElementById(location.hash.slice(1));
  if (initialAnchor) requestAnimationFrame(() => initialAnchor.scrollIntoView());
})();

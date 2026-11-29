const $ = selector => document.querySelector(selector);
const sum = values => values.reduce((total, value) => total + value, 0);
const fmt = (value, digits = 0) => value == null ? '—' : value.toLocaleString('es-CL', { maximumFractionDigits: digits });
const signed = value => value == null ? '—' : (value > 0 ? '+' : '') + fmt(value, 1);
const ratio = (part, total) => total ? part * 100 / total : null;
const pct = (part, total) => total ? fmt(ratio(part, total), 1) + ' %' : '—';
const difference = (a, b) => a == null || b == null ? null : a - b;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const monthName = id => new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(id + '-01T00:00Z'));
const selected = (value, current) => value === current ? ' selected' : '';
const options = (items, current) => items.map(([value, label]) =>
  '<option value="' + escapeHtml(value) + '"' + selected(value, current) + '>' + escapeHtml(label) + '</option>').join('');
const control = (name, label, choices) => '<label>' + label + '<select name="' + name + '">' + choices + '</select></label>';
const all = label => [['all', label]];
const bands = ['Promotor', 'Neutro', 'Detractor'];
const channels = ['App', 'Web'];
const platformLabel = id => platforms.find(platform => platform.id === id)?.label || '—';
const flowLabel = id => flows.find(([flow]) => flow === id)?.[1] || 'No determinado';
const fullRange = [['all', 'Los seis meses'], ...periods.map(({ id }) => [id, monthName(id)])];
const minimumBase = 30;
const fields = { period: periods.at(-1).id, compare: periods.at(-2).id, channel: 'all', platform: 'all', flow: 'all', band: 'all' };
const trend = { granularity: 'day', period: 'current', series: new Set(patterns.map((_, index) => index)), evidence: 0 };
let stageIndex = 4;
let reportSelection = null;
let datasetIndex = periods.at(-1).id;
let uploads = [];
let uploadSequence = 0;

const navigationGroups = [
  ['Análisis', [['vista-general','Vista general'], ['desempeno','Desempeño'], ['patrones','Patrones semánticos'],
    ['journey','Journey hotspots'], ['oportunidades','Oportunidades'], ['seguimiento','Plan de acción']]],
  ['Gestión', [['datasets','Datasets'], ['metodologia','Metodología y gobernanza']]]
];
const viewNames = new Map(navigationGroups.flatMap(([, links]) => links).concat([['informe', 'Generar informe']]));
const priorRoutes = {
  resumen: 'vista-general', panorama: 'vista-general', contexto: 'vista-general', flujo: 'desempeno',
  dispositivo: 'desempeno', fortalezas: 'oportunidades', 'fricciones-oficiales': 'oportunidades',
  'fricciones-semanticas': 'patrones', sintesis: 'oportunidades', priorizacion: 'oportunidades', plan: 'seguimiento', anexos: 'metodologia'
};

function aggregate(records) {
  const counts = [0, 0, 0];
  for (const record of records) counts[record.band]++;
  return { total: records.length, counts, nps: ratio(counts[0] - counts[2], records.length) };
}

function severity(records) {
  const { nps } = aggregate(records);
  return nps == null ? null : nps * .03;
}

function byPeriod(id, filters) {
  const dataset = periods.find(period => period.id === id);
  return (dataset?.records || []).filter(record =>
    (filters.channel === 'all' || filters.channel === record.channel) &&
    (filters.platform === 'all' || filters.platform === record.platform) &&
    (filters.flow === 'all' || filters.flow === record.flow));
}

function context(filters = fields) {
  const current = byPeriod(filters.period, filters);
  const previous = byPeriod(filters.compare, filters);
  const allComments = current.filter(record => record.text);
  const subset = records => records.filter(record => record.text && (filters.band === 'all' || record.band === Number(filters.band)));
  const comments = subset(current);
  const previousComments = subset(previous);
  return {
    filters, current, previous, allComments, comments, previousComments,
    friction: comments.filter(record => record.category != null),
    previousFriction: previousComments.filter(record => record.category != null),
    overall: aggregate(current), baseline: aggregate(previous)
  };
}

const platformOptions = (channel, current) => options(all('Todas'), current) + channels
  .filter(group => channel === 'all' || channel === group)
  .map(group => '<optgroup label="' + group + '">' + options(platforms.filter(p => p.channel === group)
    .map(p => [p.id, p.label]), current) + '</optgroup>').join('');

function renderFilters() {
  const periodsList = fullRange.slice(1);
  $('#filters').innerHTML =
    control('period', 'Período de análisis', options(periodsList, fields.period)) +
    control('compare', 'Comparación', options(periodsList.filter(([id]) => id !== fields.period), fields.compare)) +
    control('channel', 'Canal', options([...all('Todos'), ...channels.map(channel => [channel, channel])], fields.channel)) +
    control('platform', 'Plataforma', platformOptions(fields.channel, fields.platform)) +
    control('flow', 'Tipo de flujo', options([...all('Todos'), ...flows], fields.flow)) +
    control('band', 'Banda del comentario', options([...all('Todas'), ...bands.map((label, i) => [String(i), label])], fields.band));
}

function scope({ filters }) {
  const labels = [monthName(filters.period), filters.channel === 'all' ? 'App y Web' : filters.channel,
    filters.platform === 'all' ? 'todas las plataformas' : platformLabel(filters.platform),
    filters.flow === 'all' ? 'todos los flujos' : flowLabel(filters.flow)];
  if (filters.band !== 'all') labels.push('comentarios: ' + bands[Number(filters.band)]);
  return labels.join(' · ');
}

const title = (heading, description = '') => '<header class="view-heading"><h2 tabindex="-1">' + heading + '</h2>' +
  (description ? '<p>' + description + '</p>' : '') + '</header>';
const heading = label => '<h3>' + label + '</h3>';
const p = value => '<p>' + value + '</p>';
const note = value => '<p class="note">' + value + '</p>';
const sentence = (label, value) => '<dt>' + label + '</dt><dd>' + value + '</dd>';
const facts = items => '<dl class="facts">' + items.map(([label, value]) => sentence(label, value)).join('') + '</dl>';
const metrics = items => '<dl class="metrics">' + items.map(([label, value, detail]) =>
  '<div><dt>' + label + '</dt><dd><strong>' + value + '</strong>' + (detail ? '<small>' + detail + '</small>' : '') + '</dd></div>').join('') + '</dl>';
const panel = (label, body) => '<section class="panel">' + heading(label) + body + '</section>';
const split = (...html) => '<div class="split">' + html.join('') + '</div>';
const rowHead = label => '<th scope="row">' + label + '</th>';
const cell = value => '<td>' + value + '</td>';
const column = label => '<th scope="col">' + label + '</th>';
function table(caption, headers, rows, wide = '') {
  return '<div class="table-wrap ' + wide + '" tabindex="0" role="region" aria-label="' + escapeHtml(caption) +
    '"><table><caption>' + escapeHtml(caption) + '</caption><thead><tr>' + headers.map(column).join('') +
    '</tr></thead><tbody>' + rows.map(([label, ...values]) => '<tr>' + rowHead(label) + values.map(cell).join('') +
    '</tr>').join('') + '</tbody></table></div>';
}

const low = total => total < minimumBase ? ' <small class="low">' + (total ? 'Base baja' : 'Sin base') + '</small>' : '';
const baseNote = 'Base reducida: menos de ' + minimumBase + ' respuestas. Las cifras de esos segmentos son descriptivas.';
const bandNote = 'La banda filtra comentarios y evidencia. El NPS, la composición y las bases de encuesta conservan todas las bandas.';
const points = value => value == null ? '—' : fmt(value, 1) + ' pts';
const deltaText = value => value == null ? 'sin comparación' : signed(value) + ' pts';
const quote = ({ text, date, platform, channel, flow, band }) => '<blockquote><p>«' + escapeHtml(text) +
  '»</p><footer>' + [date, channel, platformLabel(platform), flowLabel(flow), bands[band]].join(' · ') + '</footer></blockquote>';
function evidence(records, limit = 3) {
  const seen = new Set();
  const examples = records.filter(record => !seen.has(record.text) && seen.add(record.text)).slice(0, limit);
  return examples.length ? examples.map(quote).join('') : note('Sin comentarios para esta selección.');
}

function composition({ overall }) {
  return '<div class="stack" aria-hidden="true">' + overall.counts.map(count =>
    '<span style="width:' + (ratio(count, overall.total) ?? 0) + '%"></span>').join('') + '</div>' +
    facts(bands.map((label, index) => [label, fmt(overall.counts[index]) + ' · ' + pct(overall.counts[index], overall.total)]));
}

function strongestCategories(records) {
  return categories.map((label, index) => ({ label, records: records.filter(r => r.category === index) }))
    .sort((a, b) => b.records.length - a.records.length);
}

function strongestPlatforms(records) {
  return platforms.map(platform => ({ ...platform, count: records.filter(r => r.platform === platform.id).length }))
    .filter(platform => platform.count > 0).sort((a, b) => b.count - a.count);
}

function overview(data) {
  return tiles(data) + split(panel('Composición de la muestra', composition(data)),
    panel('Lectura ejecutiva', executive(data))) + comparison(data) + intentMatrix(data);
}

function tiles(data) {
  const { overall, baseline, allComments, current, previous, filters } = data;
  const app = aggregate(current.filter(record => record.channel === 'App'));
  const web = aggregate(current.filter(record => record.channel === 'Web'));
  const usable = allComments.length;
  const explicit = allComments.filter(record => record.stage != null).length;
  const coverage = ratio(usable, overall.total);
  const stageCoverage = ratio(explicit, usable);
  const confidence = coverage == null || stageCoverage == null ? '—' :
    coverage >= 30 && stageCoverage >= 25 ? 'Alta' : coverage <= 15 && stageCoverage <= 10 ? 'Baja' : 'Media';
  return metrics([
    ['NPS', points(overall.nps), deltaText(difference(overall.nps, baseline.nps)) + ' frente a ' + monthName(filters.compare) + low(overall.total)],
    ['Base válida', fmt(overall.total), signed(overall.total - baseline.total) + ' frente al corte de comparación'],
    ['Comentarios utilizables', fmt(usable), signed(usable - previous.filter(record => record.text).length) + ' frente al corte de comparación'],
    ['Confianza cualitativa', confidence, 'ICQ ' + pct(usable, overall.total) + ' · IEF ' + pct(explicit, usable)],
    ['Brecha App–Web', points(difference(app.nps, web.nps)), 'App ' + points(app.nps) + low(app.total) + ' · Web ' + points(web.nps) + low(web.total)]
  ]);
}

function executive(data) {
  const delta = difference(data.overall.nps, data.baseline.nps);
  const top = strongestCategories(data.friction)[0];
  return facts([
    ['Hechos observados', 'NPS ' + points(data.overall.nps) + ' · variación ' + deltaText(delta)],
    ['Interpretación', top.records.length ? top.label + ' reúne ' + fmt(top.records.length) +
      ' comentarios de fricción en la selección.' : 'No hay evidencia cualitativa de fricción en la selección.'],
    ['Qué revisar primero', top.records.length ? 'Contrastar ' + top.label.toLowerCase() + ' con los comentarios y su etapa explícita.' : 'Ampliar el alcance de la consulta.']
  ]);
}

function comparison(data) {
  const gap = records => difference(aggregate(records.filter(r => r.channel === 'App')).nps, aggregate(records.filter(r => r.channel === 'Web')).nps);
  const { overall, baseline, current, previous } = data;
  return heading('Contexto comparativo') + metrics([
    ['Variación NPS', deltaText(difference(overall.nps, baseline.nps)), 'Cierre frente al período seleccionado'],
    ['Variación de base', signed(overall.total - baseline.total), pct(overall.total - baseline.total, baseline.total) + ' sobre la base de comparación'],
    ['Variación de brecha App–Web', deltaText(difference(gap(current), gap(previous))), 'Diferencia entre las brechas de ambos cortes']
  ]) + table('Cortes mensuales en el segmento', ['Mes', 'Base', 'NPS'], periods.map(({ id }) => {
    const metric = aggregate(byPeriod(id, data.filters));
    return [monthName(id), fmt(metric.total) + low(metric.total), points(metric.nps)];
  }));
}

function intentMatrix(data) {
  const matrix = bands.map((_, band) => [0, 1, 2].map(intent =>
    data.comments.filter(record => record.band === band && record.intent === intent).length));
  return heading('Banda NPS e intención textual') + metrics([
    ['Índice de severidad', fmt(severity(data.comments), 2), 'Balance de bandas en la evidencia · comparación ' + fmt(severity(data.previousComments), 2)],
    ['Potenciales promotores', matrix[1][0], 'Neutros con intención positiva'],
    ['Promotores frágiles', sum(matrix[0].slice(1)), 'Promotores con reservas o intención neutra'],
    ['Detractores consistentes', sum(matrix[2].slice(1)), 'Detractores con intención neutra o negativa']
  ]) + table('Banda NPS × intención', ['Banda', 'Positiva', 'Neutra', 'Negativa'],
    bands.map((label, index) => [label, ...matrix[index].map(value => fmt(value))]));
}

function segmentRows(data, segments, dimension) {
  return segments.map(([key, label]) => {
    const now = aggregate(data.current.filter(record => record[dimension] === key));
    const prior = aggregate(data.previous.filter(record => record[dimension] === key));
    return [label, fmt(now.total) + low(now.total), pct(now.total, data.overall.total), points(now.nps),
      ...now.counts.map(value => fmt(value)), deltaText(difference(now.nps, prior.nps))];
  });
}

function matchingPlatforms(filters) {
  return platforms.filter(p => (filters.channel === 'all' || p.channel === filters.channel) &&
    (filters.platform === 'all' || p.id === filters.platform));
}

const segmentHeaders = ['Base', 'Peso', 'NPS', 'Prom.', 'Neu.', 'Det.', 'Δ NPS'];
const flowTable = data => table('Desempeño por tipo de flujo', ['Tipo de flujo', ...segmentHeaders],
  segmentRows(data, flows.filter(([key]) => data.filters.flow === 'all' || key === data.filters.flow), 'flow'), 'wide');

function platformTable(data) {
  return matchingPlatforms(data.filters).length ? channels.map(channel => {
    const choices = matchingPlatforms(data.filters).filter(platform => platform.channel === channel);
    return choices.length ? table('Plataformas · ' + channel, ['Plataforma', ...segmentHeaders],
      segmentRows(data, choices.map(({ id, label }) => [id, label]), 'platform'), 'wide') : '';
  }).join('') : '';
}

function platformMatrix(data) {
  const choices = matchingPlatforms(data.filters);
  const groups = channels.map(channel => [channel, choices.filter(platform => platform.channel === channel).length])
    .filter(([, count]) => count);
  return '<div class="table-wrap wide" tabindex="0" role="region" aria-label="Tipo de flujo por plataforma">' +
    '<table class="platform-matrix"><caption>Tipo de flujo × plataforma</caption><colgroup span="1"></colgroup>' +
    groups.map(([, count]) => '<colgroup span="' + count + '"></colgroup>').join('') +
    '<thead><tr><th scope="col" rowspan="2">Tipo de flujo</th>' +
    groups.map(([channel, count]) => '<th scope="colgroup" colspan="' + count + '">' + channel + '</th>').join('') +
    '</tr><tr>' + choices.map(({ label }) => column(label)).join('') + '</tr></thead><tbody>' +
    flows.filter(([key]) => data.filters.flow === 'all' || key === data.filters.flow).map(([key, label]) =>
      '<tr>' + rowHead(label) + choices.map(({ id }) => {
        const metric = aggregate(data.current.filter(record => record.flow === key && record.platform === id));
        return cell('<strong>' + points(metric.nps) + '</strong><br><small>n=' + fmt(metric.total) + '</small>' + low(metric.total));
      }).join('') + '</tr>').join('') + '</tbody></table></div>';
}

function performance(data) {
  return platformMatrix(data) + note(baseNote) + flowTable(data) + platformTable(data);
}

function trendBuckets(granularity, period) {
  const range = period === 'all' ? periods : periods.filter(item => item.id === period);
  return range.flatMap(({ id, days }) => {
    if (granularity === 'month') return [{ label: monthName(id), key: id, start: id + '-01', end: id + '-' + days }];
    const step = granularity === 'week' ? 7 : 1;
    return Array.from({ length: Math.ceil(days / step) }, (_, index) => {
      const startDay = 1 + index * step;
      const endDay = Math.min(startDay + step - 1, days);
      const start = id + '-' + String(startDay).padStart(2, '0');
      const end = id + '-' + String(endDay).padStart(2, '0');
      const label = step === 1 ? start.slice(8) + '/' + id.slice(5) : startDay + '–' + endDay + '/' + id.slice(5);
      return { key: start, label, start, end };
    });
  });
}

function trendData(data, state) {
  const period = state.period === 'current' ? data.filters.period : state.period;
  const buckets = trendBuckets(state.granularity, period);
  const source = period === 'all' ? periods.flatMap(({ id }) => byPeriod(id, data.filters)) : byPeriod(period, data.filters);
  const comments = source.filter(record => record.text && (data.filters.band === 'all' || record.band === Number(data.filters.band)));
  const series = Array.from(state.series).sort((a, b) => a - b);
  const rows = buckets.map(bucket => {
    const counts = series.map(index => comments.filter(record => record.date >= bucket.start &&
      record.date <= bucket.end && record.patterns.includes(index)).length);
    return { ...bucket, counts, total: sum(counts) };
  });
  return { series, rows, comments };
}

function trendChart({ series, rows }, granularity) {
  if (!series.length || !rows.length) return note('Selecciona al menos un patrón para dibujar el gráfico.');
  const max = Math.max(1, ...rows.flatMap(row => row.counts));
  const step = Math.max(1, Math.ceil(max / 4));
  const left = 45;
  const right = 790;
  const bottom = 205;
  const top = 18;
  const x = index => rows.length === 1 ? (left + right) / 2 : left + index * (right - left) / (rows.length - 1);
  const y = value => bottom - value * (bottom - top) / (step * 4);
  const grid = [0,1,2,3,4].map(number => {
    const value = number * step;
    return '<line x1="' + left + '" x2="' + right + '" y1="' + y(value) + '" y2="' + y(value) +
      '"/><text x="37" y="' + (y(value) + 4) + '" text-anchor="end">' + value + '</text>';
  }).join('');
  const stride = Math.max(1, Math.ceil(rows.length / 6));
  const labels = rows.map(({ label, key }, i) => i % stride === 0 || i === rows.length - 1 && i % stride >= stride / 2
    ? '<text x="' + x(i) + '" y="229" text-anchor="middle">' +
      (granularity === 'month' ? monthName(key).split(' ')[0].slice(0, 3) : label) + '</text>' : '').join('');
  const lines = series.map((index, columnIndex) => {
    const { color, dash } = patterns[index];
    return '<polyline fill="none" stroke="' + color + '" stroke-dasharray="' + (dash || 'none') +
      '" points="' + rows.map((row, i) => x(i) + ',' + y(row.counts[columnIndex])).join(' ') + '"/>' +
      (rows.length === 1 ? '<circle cx="' + x(0) + '" cy="' + y(rows[0].counts[columnIndex]) + '" r="5" fill="' + color + '"/>' : '');
  }).join('');
  const targets = rows.map(({ label, counts }, i) => {
    const before = i ? (x(i - 1) + x(i)) / 2 : left - 9;
    const after = i < rows.length - 1 ? (x(i + 1) + x(i)) / 2 : right + 9;
    const detail = label + ' · ' + counts.map((count, index) => patterns[series[index]].label + ': ' + fmt(count)).join(' · ');
    return '<rect class="trend-target" data-tip="' + escapeHtml(detail) + '" x="' + before + '" y="' + top +
      '" width="' + (after - before) + '" height="' + (bottom - top) + '"><title>' + escapeHtml(detail) + '</title></rect>';
  }).join('');
  return '<figure class="trend-chart"><figcaption>Menciones por tramo</figcaption>' +
    '<svg viewBox="0 0 835 240" role="img" aria-label="Series de menciones; el detalle accesible está en la tabla">' +
    grid + labels + lines + targets + '</svg><p class="chart-tip" id="chart-tip">Explora un tramo del gráfico o consulta la tabla.</p></figure>';
}

function trendResults(data, state, report = false) {
  const model = trendData(data, state);
  const { series, rows, comments } = model;
  const peak = rows.reduce((best, row) => row.total > (best?.total || 0) ? row : best, null);
  const unique = comments.filter(record => record.patterns.some(index => state.series.has(index))).length;
  const metricsHtml = metrics([
    ['Menciones acumuladas', fmt(sum(rows.map(row => row.total))), 'Suma de las series visibles'],
    ['Pico agregado', peak ? fmt(peak.total) : '—', peak?.label || 'Sin menciones'],
    ['Comentarios únicos', fmt(unique), 'De ' + fmt(comments.length) + ' comentarios en este alcance']
  ]);
  const breakdown = series.length ? table('Desglose de menciones por tramo', ['Tramo', ...series.map(i => patterns[i].label), 'Total'],
    rows.map(({ label, counts, total }) => [label, ...counts.map(value => fmt(value)), fmt(total)]), 'wide') : '';
  return metricsHtml + trendChart(model, state.granularity) + (report ? breakdown :
    '<details class="disclosure"><summary>Ver desglose tabular</summary>' + breakdown + '</details>');
}

function patternView(data) {
  const legend = patterns.map(({ label, color, dash }, index) =>
    '<label><input type="checkbox" data-series="' + index + '"' + (trend.series.has(index) ? ' checked' : '') +
    '><svg width="24" height="8" aria-hidden="true"><line x1="0" y1="4" x2="24" y2="4" stroke="' + color +
    '" stroke-dasharray="' + (dash || 'none') + '"/></svg>' + label + '</label>').join('');
  const { comments } = trendData(data, trend);
  return '<div class="tools">' + control('trend-period', 'Período del pulso',
    options([['current', 'Período de análisis'], ...fullRange], trend.period)) +
    control('granularity', 'Granularidad', options([['day', 'Día'], ['week', 'Semana'], ['month', 'Mes']], trend.granularity)) +
    '<button type="button" data-action="reset-trend">Restablecer filtros</button></div>' +
    '<fieldset class="legend"><legend>Patrones a comparar</legend>' + legend + '</fieldset>' +
    trendResults(data, trend) + note('Un comentario puede aportar a varias series. Las menciones pueden superar el número de comentarios únicos.') +
    panel('Evidencia por patrón', control('evidence', 'Patrón', options(patterns.map(({ label }, i) => [String(i), label]), String(trend.evidence))) +
      evidence(comments.filter(record => record.patterns.includes(trend.evidence))));
}

function journeyHeatmap(data, isReport) {
  const grid = stages.map((_, stage) => categories.map((_, category) =>
    data.friction.filter(record => record.stage === stage && record.category === category).length));
  const max = Math.max(1, ...grid.flat());
  return '<div class="table-wrap wide" tabindex="0" role="region" aria-label="Etapas por categoría">' +
    '<table class="heatmap"><caption>Concentración de fricciones · etapa × categoría</caption><thead><tr>' +
    ['Etapa', ...categories].map(column).join('') + '</tr></thead><tbody>' +
    grid.map((values, index) => '<tr>' + rowHead((isReport ? stages[index][0] :
      '<button type="button" class="text-button" data-stage="' + index + '">' + stages[index][0] + '</button>')) +
      values.map(value => '<td style="--heat:' + (value / max * 25).toFixed(1) + '%">' + fmt(value) + '</td>').join('') +
      '</tr>').join('') + '</tbody></table></div>';
}

function stageDetails(data, index) {
  const [name, description, opportunity] = stages[index];
  const comments = data.comments.filter(record => record.stage === index);
  const friction = data.friction.filter(record => record.stage === index);
  const before = data.previousFriction.filter(record => record.stage === index);
  const breakdown = strongestCategories(friction).filter(category => category.records.length);
  const mostAffected = strongestPlatforms(friction).slice(0, 4);
  const contributors = patterns.map(({ label }, i) => {
    const mentions = friction.filter(record => record.patterns.includes(i)).length;
    return mentions ? label + ' (' + fmt(mentions) + ')' : '';
  }).filter(Boolean);
  const drivers = Array.from(new Set(comments.map(record => record.driver).filter(Boolean)));
  return panel(name, p(description) + metrics([
    ['Comentarios de fricción', fmt(friction.length), signed(friction.length - before.length) + ' frente a ' + monthName(data.filters.compare)],
    ['Índice de severidad', fmt(severity(friction), 2), 'Balance de bandas de la fricción de esta etapa']
  ]) + facts([
    ['Categorías predominantes', breakdown.slice(0, 3).map(({ label, records }) => label + ' (' + fmt(records.length) + ')').join(' · ') || 'Sin evidencia'],
    ['Patrones asociados', contributors.join(' · ') || 'Sin menciones'],
    ['Plataformas con más comentarios de fricción', mostAffected.map(({ label, channel, id, count }) =>
      channel + ' · ' + label + ' (' + fmt(count) + ')' + low(data.current.filter(record => record.platform === id).length)).join('<br>') || 'Sin evidencia'],
    ['Fortalezas', drivers.join(' · ') || 'Sin drivers en esta selección'],
    ['Interpretación', breakdown.length ? breakdown[0].label + ' concentra la mayor cantidad de comentarios de fricción en esta etapa.' : 'La selección carece de fricciones con esta etapa explícita.'],
    ['Oportunidad de producto', breakdown.length ? opportunity : 'Ampliar el alcance para reunir evidencia.']
  ]) + heading('Comentarios representativos') + evidence(friction, 2) + evidence(comments.filter(record => record.driver), 1));
}

function journey(data, isReport = false) {
  const missing = data.comments.filter(record => record.stage == null).length;
  return note(fmt(missing) + ' de ' + fmt(data.comments.length) + ' comentarios sin etapa explícita (' +
    pct(missing, data.comments.length) + '). Las etapas reflejan evidencia de encuesta y pueden omitirse en ciertas rutas.') +
    (isReport ? '' : '<div class="journey-nav" role="group" aria-label="Etapas de compra">' + stages.map(([label], i) =>
      '<button type="button" data-stage="' + i + '" aria-pressed="' + (stageIndex === i) + '">' + label +
      '<small>' + fmt(data.friction.filter(record => record.stage === i).length) + ' fricciones</small></button>').join('') + '</div>') +
    (isReport ? stages.map((_, i) => stageDetails(data, i)).join('') : '<div id="stage-details">' + stageDetails(data, stageIndex) + '</div>') +
    journeyHeatmap(data, isReport) + note(baseNote);
}

function drivers(data) {
  const positive = data.comments.filter(record => record.driver);
  return table('Drivers positivos', ['Driver', 'Comentarios'], positives.map(([label]) => [label,
    fmt(positive.filter(record => record.driver === label).length)])) + evidence(positive, 2);
}

function officialFriction(data) {
  const rankings = strongestCategories(data.friction);
  return table('Categorías funcionales', ['Categoría', 'Comentarios', 'Índice de severidad', 'Δ comparación'], rankings.map(({ label, records }) => {
    const category = categories.indexOf(label);
    const previous = data.previousFriction.filter(record => record.category === category).length;
    return [label, fmt(records.length), fmt(severity(records), 2), signed(records.length - previous)];
  })) + panel('Principales fricciones por concentración',
    rankings.filter(row => row.records.length).slice(0, 3).map(({ label, records }) =>
      '<details class="disclosure"><summary>' + label + ' · ' + fmt(records.length) + ' comentarios · índice ' +
      fmt(severity(records), 2) + '</summary>' + evidence(records, 2) + '</details>').join('') ||
      note('Sin comentarios de fricción en esta selección.'));
}

function causal(data) {
  const main = strongestCategories(data.friction)[0];
  const withStage = main.records.filter(record => record.stage != null);
  const topStage = stages.map((_, i) => ({ i, count: withStage.filter(record => record.stage === i).length }))
    .sort((a, b) => b.count - a.count)[0];
  const mainPlatform = strongestPlatforms(main.records)[0];
  const basis = mainPlatform ? mainPlatform.channel + ' · ' + mainPlatform.label : '';
  return facts([
    ['Síntoma dominante', main.records.length ? main.label + ' · ' + fmt(main.records.length) + ' comentarios' : 'Sin evidencia suficiente'],
    ['Mecanismo probable', topStage.count ? stages[topStage.i][0] + ' reúne ' + fmt(topStage.count) +
      ' comentarios con etapa explícita en esta categoría. La relación es una hipótesis a contrastar.' : 'La selección no permite localizar un mecanismo.'],
    ['Segmento a revisar', mainPlatform ? basis + ' · ' + fmt(mainPlatform.count) + ' comentarios' +
      low(data.current.filter(record => record.platform === mainPlatform.id).length) : 'Sin evidencia suficiente'],
    ['Oportunidad de producto', topStage.count ? stages[topStage.i][2] : 'Ampliar la muestra cualitativa.']
  ]);
}

function priorities() {
  return note('Hipótesis de trabajo para el escenario sintético. El esfuerzo es una estimación ilustrativa.') +
    '<div class="priority-grid">' + [
      ['Alto impacto · Bajo esfuerzo', 'Hacer visible el costo estimado antes de solicitar datos de pago.'],
      ['Alto impacto · Alto esfuerzo', 'Conservar datos de checkout y filtros del listado al volver de una pantalla.'],
      ['Bajo impacto · Bajo esfuerzo', 'Reforzar el contraste y la posición del número de pedido.'],
      ['Bajo impacto · Alto esfuerzo', 'Reorganizar la navegación de categorías después de validar el hallazgo de Home.']
    ].map(([label, detail]) => panel(label, p(detail))).join('') + '</div>';
}

function followup(data) {
  const primary = strongestPlatforms(data.friction)[0];
  const platform = primary ? aggregate(data.current.filter(record => record.platform === primary.id)) : null;
  return facts([
    ['Checkout · Diseño y producto', 'Probar la visibilidad del costo y el estado del formulario frente a una corrección de dirección.'],
    ['PLP y PDP · Ingeniería', 'Verificar la continuidad de filtros y la disponibilidad de variantes antes de la acción de compra.'],
    ['Próximo corte · Investigación', 'Comparar el NPS y las menciones del segmento, con atención a su base y composición.']
  ]) + heading('Cuadro de seguimiento') + metrics([
    ['NPS del segmento', points(data.overall.nps), deltaText(difference(data.overall.nps, data.baseline.nps)) + ' frente a la comparación'],
    [primary ? 'NPS · ' + primary.label : 'NPS por plataforma', points(platform?.nps), primary ?
      primary.channel + ' · n=' + fmt(platform.total) + low(platform.total) : 'Sin plataforma con fricción en la selección'],
    ['Costo visible al final', fmt(data.comments.filter(record => record.patterns.includes(0)).length), 'Menciones de checkout'],
    ['Variante sin stock', fmt(data.comments.filter(record => record.patterns.includes(2)).length), 'Menciones de PDP']
  ]);
}

function methodology() {
  return table('Indicadores y universos', ['Indicador', 'Lectura'], [
    ['NPS', 'Porcentaje de promotores (9–10) menos el de detractores (0–6). Incluye neutros (7–8) en la base.'],
    ['ICQ', 'Comentarios utilizables sobre respuestas válidas del segmento.'],
    ['IEF', 'Comentarios con etapa explícita sobre comentarios utilizables del segmento.'],
    ['Severidad', 'Balance de bandas NPS en los comentarios del grupo. Resume el tono de las notas.'],
    ['Banda × intención', 'Cruce de la banda declarada y la intención del texto etiquetado.'],
    ['Pulso', 'Menciones por día, bloques consecutivos de siete días dentro del mes o meses completos.'],
    ['Bases bajas', baseNote]
  ]) + [
    ['Segmentación y atribución', 'El flujo se asigna por el primer mecanismo de descubrimiento disponible: búsqueda interna, navegación interna o acceso directo a PDP. Si el origen es insuficiente, queda como no determinado. App distingue iOS, Android y la distribución Huawei (AppGallery). Web distingue navegadores. El sistema operativo queda en la vista previa de datos como metadato secundario.'],
    ['Journey y evidencia', 'Home, PLP y carrito pueden omitirse. Una etapa solo se muestra cuando está explícita en el escenario. Las categorías describen ámbitos funcionales y los patrones describen mecanismos recurrentes. La encuesta permite formular hipótesis de experiencia y su universo corresponde a respuestas NPS.'],
    ['Comparabilidad', 'Cada corte cubre un mes calendario. El mismo canal, plataforma y flujo se aplican en ambos cortes. ' + bandNote],
    ['Fuentes y trazabilidad', 'Seis datasets sintéticos precargados cubren de enero a junio de 2026. La vista Datasets permite revisar una muestra y sus campos. Los resultados usan únicamente los cortes sintéticos verificados. Los CSV seleccionados se validan en el navegador y su procesamiento es simulado.']
  ].map(([label, body]) => '<details class="disclosure"><summary>' + label + '</summary>' + p(body) + '</details>').join('');
}

const dataColumns = ['fecha', 'canal', 'plataforma', 'carry_tipo', 'score'];
const prettyColumns = ['Fecha', 'Canal', 'Plataforma', 'Tipo de flujo', 'Score', 'Sistema operativo', 'Comentario'];
const dateIsValid = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

function csvRows(source) {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const delimiter = text.split('\n', 1)[0].includes(';') ? ';' : ',';
  const rows = [];
  let row = [];
  let value = '';
  let mode = 'field';
  function endField() {
    row.push(value.trim());
    value = '';
    mode = 'field';
  }
  function endRow() {
    endField();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  }
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (mode === 'quoted') {
      if (char === '"' && text[index + 1] === '"') {
        value += '"';
        index++;
      } else if (char === '"') mode = 'closed';
      else value += char;
    } else if (char === delimiter) endField();
    else if (char === '\n') endRow();
    else if (char === '"' && !value && mode === 'field') mode = 'quoted';
    else if (mode === 'closed' && /\s/.test(char)) continue;
    else if (mode === 'closed' || char === '"') throw Error('Hay comillas fuera de un campo CSV.');
    else value += char;
  }
  if (mode === 'quoted') throw Error('Hay un campo entre comillas sin cierre.');
  endRow();
  return rows;
}

function validateCsv(source) {
  const [header = [], ...rows] = csvRows(source);
  const names = header.map(name => name.toLowerCase());
  const missing = dataColumns.filter(name => !names.includes(name));
  if (missing.length) throw Error('Faltan columnas: ' + missing.join(', ') + '.');
  if (new Set(names).size !== names.length) throw Error('El archivo contiene encabezados duplicados.');
  if (!rows.length) throw Error('El archivo no contiene registros.');
  const read = (row, name) => row[names.indexOf(name)] || '';
  const records = rows.map((row, index) => {
    const date = read(row, 'fecha');
    const channel = read(row, 'canal');
    const platform = read(row, 'plataforma');
    const flow = read(row, 'carry_tipo') || 'nd';
    const score = read(row, 'score');
    const match = platforms.find(item => item.channel.toLowerCase() === channel.toLowerCase() &&
      [item.id, item.label.toLowerCase()].includes(platform.toLowerCase()));
    if (row.length !== names.length || !dateIsValid(date) || !match ||
      !flows.some(([id]) => id === flow) || !/^(?:[0-9]|10)$/.test(score)) {
      throw Error('Revisa la fecha, el canal, la plataforma, el flujo y el score del registro ' + (index + 1) + '.');
    }
    return { date, channel: match.channel, platform: match.id, flow, score,
      os: read(row, 'sistema_operativo'), text: read(row, 'comentario') };
  });
  const months = new Set(records.map(record => record.date.slice(0, 7)));
  if (months.size !== 1) throw Error('Cada archivo debe corresponder a un único corte mensual.');
  return { records: records.slice(0, 8), total: records.length, period: monthName([...months][0]) };
}

function datasetEntries() {
  return periods.map(({ id, records }) => ({
    id, name: 'encuestas-' + id + '.csv', period: monthName(id), total: records.length, records,
    added: new Date(Date.UTC(2026, Number(id.slice(5)), 1)).toISOString().slice(0, 10),
    validation: 'Corte sintético verificado', processing: 'Resultados precargados',
    warning: 'Fuente de los resultados de demostración.'
  })).concat(uploads);
}

function datasetView() {
  const entries = datasetEntries();
  const current = entries.find(item => item.id === datasetIndex);
  const preview = current?.records.length ? table('Vista previa · ' + current.name, prettyColumns,
    current.records.slice(0, 8).map(record => [record.date, record.channel, platformLabel(record.platform),
      flowLabel(record.flow), record.score, escapeHtml(record.os || '—'), escapeHtml(record.text || '—')]), 'wide') :
    note(current?.warning || 'Selecciona un dataset.');
  return '<div class="dropzone" id="dropzone">' +
    '<label for="csv"><strong>Arrastra un CSV o selecciona un archivo</strong></label><input id="csv" type="file" accept=".csv,text/csv">' +
    note('Validación local de estructura. El procesamiento se simula y los archivos se conservan durante esta sesión.') +
    '<details><summary>Ver campos CSV</summary><p>Campos requeridos: <code>' + dataColumns.join(', ') +
    '</code>. Opcionales: <code>sistema_operativo, comentario</code>. Fecha AAAA-MM-DD y score entre 0 y 10.</p><p>Plataformas admitidas: ' +
    platforms.map(({ id }) => '<code>' + id + '</code>').join(', ') + '.</p><p>Flujos: ' +
    flows.map(([id]) => '<code>' + id + '</code>').join(', ') + '.</p></details></div>' +
    table('Cortes y archivos de la sesión', ['Archivo', 'Período', 'Registros', 'Carga', 'Validación', 'Procesamiento', 'Estado y acciones'],
      entries.map(item => [
        '<button class="text-button" type="button" data-dataset="' + item.id + '" aria-pressed="' + (datasetIndex === item.id) + '">' +
          escapeHtml(item.name) + '</button>',
        item.period, fmt(item.total), item.added, item.validation, item.processing, escapeHtml(item.warning) +
          (item.upload ? '<br><button class="text-button" type="button" data-remove="' + item.id + '">Quitar archivo</button>' : '')
      ]), 'wide') + '<div id="dataset-preview">' + preview + '</div>';
}

async function uploadFile(file) {
  if (!file) return;
  const item = {
    id: 'upload-' + (++uploadSequence), upload: true, name: file.name, period: '—', total: null, records: [],
    added: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santiago' }).format(new Date()),
    validation: 'Validando', processing: 'En espera', warning: 'Lectura local en curso.'
  };
  uploads.push(item);
  datasetIndex = item.id;
  renderView();
  try {
    if (!/\.csv$/i.test(file.name)) throw Error('Selecciona un archivo con extensión .csv.');
    if (file.size > 5 * 1024 * 1024) throw Error('Esta vista previa admite archivos de hasta 5 MB.');
    Object.assign(item, validateCsv(await file.text()), {
      validation: 'Formato válido', processing: 'Simulación completada', warning: 'Vista previa local. Sin resultados analíticos asociados.'
    });
  } catch (error) {
    Object.assign(item, { validation: 'Error de validación', processing: 'No procesado', warning: error.message });
  }
  if (route() === 'datasets') renderView();
  $('#status').textContent = item.validation + '. ' + item.warning;
}

function reportForm() {
  const periodsList = fullRange.slice(1);
  const chosen = reportSelection || fields;
  const data = reportSelection ? context(reportSelection) : null;
  return note('Canal, plataforma, flujo y banda se toman de la selección activa cuando se genera el informe.') +
    '<form id="report-form" class="tools">' +
    control('report-period', 'Período de cierre', options(periodsList, chosen.period)) +
    control('report-compare', 'Período de comparación', options(periodsList.filter(([id]) => id !== chosen.period), chosen.compare)) +
    '<button class="primary" type="submit">Generar informe HTML</button></form>' +
    (data ? '<button class="print-button" type="button" data-action="print">Imprimir o guardar PDF</button>' + executiveReport(data) :
      note('Elige los cortes para abrir la vista ejecutiva.'));
}

function executiveReport(data) {
  const baselineTrend = { period: 'current', granularity: 'day', series: new Set(patterns.map((_, i) => i)) };
  const sections = [
    ['Resumen ejecutivo', executive(data)], ['Panorama general del NPS', composition(data) + intentMatrix(data)],
    ['Contexto comparativo', comparison(data)], ['Desempeño por flujo', flowTable(data)],
    ['Desempeño por plataforma', platformMatrix(data) + note(baseNote) + platformTable(data)],
    ['Qué está funcionando bien', drivers(data)], ['Fricciones del período', officialFriction(data)],
    ['Patrones semánticos de fricción', trendResults(data, baselineTrend, true)],
    ['Journey y puntos de fricción', journey(data, true)], ['Síntesis causal', causal(data)],
    ['Priorización impacto / esfuerzo', priorities()], ['Plan de acción y seguimiento', followup(data)],
    ['Anexos, metodología y transparencia', methodology()]
  ];
  return '<article class="executive-report" id="report-preview" tabindex="-1" aria-labelledby="report-title">' +
    '<header><p class="eyebrow">Informe ejecutivo · Datos sintéticos</p><h2 id="report-title">Experiencia de compra</h2>' +
    p(scope(data) + ' · comparación con ' + monthName(data.filters.compare)) + note(bandNote) + '</header>' +
    tiles(data) + sections.map(([label, body], i) => '<section class="report-section"><h3>' +
      String(i + 1).padStart(2, '0') + ' · ' + label + '</h3>' + body + '</section>').join('') + '</article>';
}

function route() {
  const name = location.hash.slice(1);
  return viewNames.has(name) ? name : (Object.hasOwn(priorRoutes, name) ? priorRoutes[name] : 'vista-general');
}

function renderNavigation() {
  const active = route();
  $('#navigation').innerHTML = navigationGroups.map(([label, links]) =>
    '<div class="nav-group"><p>' + label + '</p><ul>' + links.map(([id, name]) =>
      '<li><a href="#' + id + '"' + (active === id ? ' aria-current="page"' : '') + '>' + name + '</a></li>').join('') +
    '</ul></div>').join('');
}
const analyticalViews = new Set(navigationGroups[0][1].map(([id]) => id));

const renderers = {
  'vista-general': overview,
  desempeno: performance,
  patrones: patternView,
  journey,
  oportunidades: data => panel('Qué está funcionando bien', drivers(data)) + panel('Fricciones del período', officialFriction(data)) +
    panel('Síntesis causal', causal(data)) + panel('Priorización impacto / esfuerzo', priorities()),
  seguimiento: followup,
  datasets: datasetView,
  metodologia: methodology,
  informe: reportForm
};

function renderView() {
  const active = route();
  const data = context();
  const analysis = analyticalViews.has(active);
  $('#filters').hidden = active === 'datasets' || active === 'metodologia';
  $('#view').innerHTML = title(viewNames.get(active), analysis ? scope(data) : '') +
    (analysis && fields.band !== 'all' ? note(bandNote) : '') + renderers[active](data);
  $('.dashboard-title .action').setAttribute('aria-current', active === 'informe' ? 'page' : 'false');
}

function refreshView(focusSelector) {
  const open = $('.legend') && $('.trend-chart + details')?.open;
  renderView();
  const disclosure = $('.trend-chart + details');
  if (open && disclosure) disclosure.open = true;
  if (focusSelector) $(focusSelector)?.focus({ preventScroll: true });
}

$('#filters').addEventListener('change', ({ target }) => {
  if (!Object.hasOwn(fields, target.name)) return;
  fields[target.name] = target.value;
  if (fields.period === fields.compare) fields.compare = periods.filter(({ id }) => id !== fields.period).at(-1).id;
  if (fields.platform !== 'all' && !platforms.some(p => p.id === fields.platform && (fields.channel === 'all' || p.channel === fields.channel))) {
    fields.platform = 'all';
  }
  renderFilters();
  $('#filters [name="' + target.name + '"]').focus({ preventScroll: true });
  renderView();
  $('#status').textContent = 'Selección actualizada. ' + scope(context());
});

const viewElement = $('#view');
viewElement.addEventListener('change', ({ target }) => {
  if (target.id === 'csv') {
    uploadFile(target.files[0]);
    return;
  }
  if (target.name === 'report-period') {
    const compare = $('#report-form [name="report-compare"]');
    const next = compare.value === target.value ? periods.filter(({ id }) => id !== target.value).at(-1).id : compare.value;
    compare.innerHTML = options(fullRange.slice(1).filter(([id]) => id !== target.value), next);
    return;
  }
  if (target.hasAttribute('data-series')) {
    const index = Number(target.dataset.series);
    if (target.checked) trend.series.add(index);
    else trend.series.delete(index);
    refreshView('[data-series="' + index + '"]');
    return;
  }
  const key = { 'trend-period': 'period', granularity: 'granularity', evidence: 'evidence' }[target.name];
  if (key) {
    trend[key] = key === 'evidence' ? Number(target.value) : target.value;
    refreshView('#view [name="' + target.name + '"]');
  }
});

viewElement.addEventListener('click', ({ target }) => {
  const tooltip = target.closest('[data-tip]');
  if (tooltip) $('#chart-tip').textContent = tooltip.dataset.tip;
  const button = target.closest('button');
  if (!button) return;
  if (button.dataset.stage !== undefined) {
    stageIndex = Number(button.dataset.stage);
    $('#stage-details').innerHTML = stageDetails(context(), stageIndex);
    document.querySelectorAll('.journey-nav [data-stage]').forEach(stage => {
      stage.setAttribute('aria-pressed', stage === button || Number(stage.dataset.stage) === stageIndex ? 'true' : 'false');
    });
    if (!button.closest('.journey-nav')) {
      $('#stage-details').setAttribute('tabindex', '-1');
      $('#stage-details').focus();
    }
    $('#status').textContent = 'Etapa actualizada. ' + stages[stageIndex][0];
  } else if (button.dataset.dataset) {
    datasetIndex = button.dataset.dataset;
    refreshView('[data-dataset="' + datasetIndex + '"]');
  } else if (button.dataset.remove) {
    const removed = button.dataset.remove;
    uploads = uploads.filter(item => item.id !== removed);
    if (datasetIndex === removed) datasetIndex = periods.at(-1).id;
    refreshView('[data-dataset="' + datasetIndex + '"]');
  } else if (button.dataset.action === 'reset-trend') {
    Object.assign(trend, { granularity: 'day', period: 'current', evidence: 0, series: new Set(patterns.map((_, i) => i)) });
    refreshView('[data-action="reset-trend"]');
  } else if (button.dataset.action === 'print') {
    window.print();
  }
});
viewElement.addEventListener('pointerover', ({ target }) => {
  if (target.matches('[data-tip]')) $('#chart-tip').textContent = target.dataset.tip;
});

viewElement.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(event.target);
  reportSelection = { ...fields, period: formData.get('report-period'), compare: formData.get('report-compare') };
  renderView();
  $('#report-preview').focus();
  $('#status').textContent = 'Informe ejecutivo de trece secciones generado.';
});
viewElement.addEventListener('dragover', event => {
  const dropzone = event.target.closest('#dropzone');
  if (!dropzone) return;
  event.preventDefault();
  dropzone.classList.add('dragging');
});
viewElement.addEventListener('dragleave', event => {
  const dropzone = event.target.closest('#dropzone');
  if (dropzone && !dropzone.contains(event.relatedTarget)) dropzone.classList.remove('dragging');
});
viewElement.addEventListener('drop', event => {
  const dropzone = event.target.closest('#dropzone');
  if (!dropzone) return;
  event.preventDefault();
  dropzone.classList.remove('dragging');
  uploadFile(event.dataTransfer.files[0]);
});

window.addEventListener('hashchange', () => {
  renderNavigation();
  renderView();
  $('#view h2').focus();
});

$('a.skip-link').addEventListener('click', event => {
  event.preventDefault();
  $('#contenido').focus();
});

window.addEventListener('beforeprint', () => {
  document.querySelectorAll('.executive-report details:not([open])').forEach(detail => {
    detail.dataset.printOpen = 'true';
    detail.open = true;
  });
});
window.addEventListener('afterprint', () => {
  document.querySelectorAll('[data-print-open]').forEach(detail => {
    detail.open = false;
    delete detail.dataset.printOpen;
  });
});

renderFilters();
renderNavigation();
renderView();

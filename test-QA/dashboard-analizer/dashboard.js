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
const monthOptions = periods.slice().reverse().map(({ id }) => [id, monthName(id)]);
const monthWindow = id => {
  const month = periods.find(period => period.id === id);
  return month ? { start: id + '-01', end: id + '-' + month.days } : null;
};
const coverage = { start: monthWindow(periods[0].id).start, end: monthWindow(periods.at(-1).id).end };
const dateFormat = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dates = window => dateFormat.formatRange(new Date(window.start), new Date(window.end));
const dayMs = 86400000;
const shiftDays = (date, days) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
const duration = window => Math.round((Date.parse(window.end) - Date.parse(window.start)) / dayMs) + 1;
const sameWindow = (a, b) => a.start === b.start && a.end === b.end;
const validWindow = ({ start, end }) => !!start && !!end && coverage.start <= start && start <= end && end <= coverage.end;
const defaultFields = {
  period: periods.at(-1).id, compare: 'month', start: monthWindow(periods.at(-1).id).start, end: coverage.end,
  compareStart: monthWindow(periods.at(-2).id).start, compareEnd: monthWindow(periods.at(-2).id).end,
  channel: 'all', platform: 'all', flow: 'all', band: 'all'
};
const minimumBase = 30;
let fields = { ...defaultFields };
let draft = { ...fields };
let segmentsOpen = false;
let evolutionMode = 'nps';
const trend = { granularity: 'auto', series: new Set(patterns.map((_, index) => index)), evidence: 0 };
let stageIndex = 4;
let reportSelection = null;
let datasetIndex = periods.at(-1).id;
let uploads = [];
let uploadSequence = 0;

const navigationGroups = [
  ['Análisis', [['vista-general','Vista general'], ['desempeno','Desempeño'], ['patrones','Patrones semánticos'],
    ['journey','Etapas del recorrido']]],
  ['Gestión', [['datasets','Datasets'], ['metodologia','Metodología y gobernanza']]]
];
const viewNames = new Map(navigationGroups.flatMap(([, links]) => links).concat([
  ['informe', 'Informe ejecutivo'], ['oportunidades','Oportunidades'], ['seguimiento','Plan de acción']
]));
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

function byWindow(window, filters) {
  if (!window) return [];
  return periods.filter(({ id }) => id >= window.start.slice(0, 7) && id <= window.end.slice(0, 7))
    .flatMap(({ records }) => records).filter(record =>
    record.date >= window.start && record.date <= window.end &&
    (filters.channel === 'all' || filters.channel === record.channel) &&
    (filters.platform === 'all' || filters.platform === record.platform) &&
    (filters.flow === 'all' || filters.flow === record.flow));
}

function resolveWindows(filters) {
  const window = filters.period === 'all' ? coverage : filters.period === 'custom' ?
    { start: filters.start, end: filters.end } : monthWindow(filters.period);
  let reference = null;
  if (filters.compare === 'month') {
    reference = monthWindow(shiftDays(window.start, -1).slice(0, 7));
  } else if (filters.compare === 'previous') {
    reference = { start: shiftDays(window.start, -duration(window)), end: shiftDays(window.start, -1) };
  } else if (filters.compare === 'custom') {
    reference = { start: filters.compareStart, end: filters.compareEnd };
  }
  return { window, reference: reference && validWindow(reference) ? reference : null };
}

function context(filters = fields) {
  const { window, reference } = resolveWindows(filters);
  const current = byWindow(window, filters);
  const previous = byWindow(reference, filters);
  const allComments = current.filter(record => record.text);
  const subset = records => records.filter(record => record.text && (filters.band === 'all' || record.band === Number(filters.band)));
  const comments = subset(current);
  const previousComments = subset(previous);
  return {
    filters, window, reference, current, previous, allComments, comments, previousComments,
    friction: comments.filter(record => record.category != null),
    previousFriction: previousComments.filter(record => record.category != null),
    overall: aggregate(current), baseline: aggregate(previous)
  };
}

const platformOptions = (channel, current) => options(all('Todas'), current) + channels
  .filter(group => channel === 'all' || channel === group)
  .map(group => '<optgroup label="' + group + '">' + options(platforms.filter(p => p.channel === group)
    .map(p => [p.id, p.label]), current) + '</optgroup>').join('');

const dateControl = (name, label) => '<label>' + label + '<input type="date" name="' + name +
  '" min="' + coverage.start + '" max="' + coverage.end + '" value="' + escapeHtml(draft[name]) + '" required></label>';
const bandControl = () => control('band', 'Banda NPS de los comentarios',
  options([...all('Todas'), ...bands.map((label, i) => [String(i), label])], fields.band));

function hasDraftChanges() {
  return ['period', 'compare', 'channel', 'platform', 'flow',
    ...(draft.period === 'custom' ? ['start', 'end'] : []),
    ...(draft.compare === 'custom' ? ['compareStart', 'compareEnd'] : [])
  ].some(key => draft[key] !== fields[key]);
}

function renderFilters() {
  const choices = [['none','Sin comparación'], ...(monthWindow(draft.period) ? [['month','Mes anterior']] : []),
    ...(draft.period === 'all' ? [] : [['previous','Ventana anterior equivalente']]), ['custom','Fechas personalizadas']];
  $('#filters').innerHTML =
    '<div class="filter-row">' +
    control('period', 'Periodo', options([...monthOptions, ['all','Todo el histórico'], ['custom','Fechas personalizadas']], draft.period)) +
    control('compare', 'Comparar con', options(choices, draft.compare)) +
    '<div class="filter-actions"><button class="primary" type="submit">Aplicar filtros</button>' +
    '<button class="text-button" type="button" id="reset-filters">Restablecer</button></div></div>' +
    (draft.period === 'custom' ? '<fieldset class="date-pair"><legend>Fechas de análisis</legend>' +
      dateControl('start', 'Desde') + dateControl('end', 'Hasta') + '</fieldset>' : '') +
    (draft.compare === 'custom' ? '<fieldset class="date-pair"><legend>Fechas de comparación</legend>' +
      dateControl('compareStart', 'Desde') + dateControl('compareEnd', 'Hasta') + '</fieldset>' : '') +
    '<p class="filter-error" id="filter-error" role="alert" hidden></p>' +
    '<p class="filter-pending" id="filter-pending"' + (hasDraftChanges() ? '' : ' hidden') +
    '>Cambios pendientes de aplicar.</p>' +
    '<details class="segment-filters"' + (segmentsOpen ? ' open' : '') + '><summary>Segmentar</summary><div class="filter-row">' +
    control('channel', 'Canal', options([...all('Todos'), ...channels.map(channel => [channel, channel])], draft.channel)) +
    control('platform', 'Plataforma', platformOptions(draft.channel, draft.platform)) +
    control('flow', 'Tipo de flujo', options([...all('Todos'), ...flows], draft.flow)) + '</div></details>';
}

function comparisonLabel({ reference, filters }) {
  return reference ? dates(reference) : filters.compare === 'none' ? 'Sin comparación' : 'Comparación fuera de la cobertura';
}

function scope({ filters, window, reference }, qualitative = false) {
  const labels = [dates(window), reference ? 'vs. ' + dates(reference) :
    comparisonLabel({ reference, filters }), filters.channel === 'all' ? 'App y Web' : filters.channel,
    filters.platform === 'all' ? 'todas las plataformas' : platformLabel(filters.platform),
    filters.flow === 'all' ? 'todos los flujos' : flowLabel(filters.flow)];
  if (qualitative && filters.band !== 'all') labels.push('comentarios: ' + bands[Number(filters.band)]);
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
const absentMetric = data => data.reference ? 'Comparación sin base suficiente' : comparisonLabel(data);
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
  const coveragePct = ratio(data.allComments.length, data.overall.total);
  const delta = difference(data.overall.nps, data.baseline.nps);
  const top = strongestCategories(data.friction).filter(({ records }) => records.length).slice(0, 4);
  return metrics([
    ['NPS', points(data.overall.nps), (delta == null ? absentMetric(data) : signed(delta) + ' pts vs. ' + dates(data.reference)) + low(data.overall.total)],
    ['Respuestas válidas', fmt(data.overall.total), data.reference ? signed(data.overall.total - data.baseline.total) + ' vs. comparación' : 'En el periodo'],
    ['Cobertura de comentarios', coveragePct == null ? 'Sin datos' : fmt(coveragePct, 1) + ' %',
      fmt(data.allComments.length) + ' comentarios utilizables']
  ]) + evolution(data) + comparisonSummary(data) +
    split(panel('Composición de la muestra', composition(data)),
      panel('Principales fricciones', top.length ? rankBars(top.map(({ label, records }) => ({
        label, value: ratio(records.length, data.comments.length), detail: fmt(records.length) + ' comentarios'
      })), { suffix: ' %', limit: Math.max(...top.map(({ records }) => ratio(records.length, data.comments.length))) }) +
        note('Porcentaje de los comentarios utilizables.') : note('Sin fricciones registradas en esta selección.'))) +
    '<div class="view-links"><a class="action" href="#desempeno">Ver desempeño</a><a class="action" href="#patrones">Explorar patrones</a></div>';
}

const disclosure = (label, body) => '<details class="disclosure"><summary>' + label + '</summary>' + body + '</details>';
const monthCode = id => new Intl.DateTimeFormat('es-CL', { month: 'short', timeZone: 'UTC' })
  .format(new Date(id + '-01T00:00Z')).replace('.', '');
const intersection = (a, b) => ({ start: a.start > b.start ? a.start : b.start, end: a.end < b.end ? a.end : b.end });
const coveredMonths = window => periods.filter(({ id }) => id >= window.start.slice(0, 7) && id <= window.end.slice(0, 7));

function monthlySeries(data) {
  const includeReference = data.reference && data.reference.end < data.window.start &&
    shiftDays(data.reference.end, 1) === data.window.start && data.filters.compare === 'month';
  const window = { start: includeReference ? data.reference.start : data.window.start, end: data.window.end };
  return coveredMonths(window).map(({ id }) => {
    const calendar = monthWindow(id);
    const bucket = intersection(calendar, window);
    const metric = aggregate(byWindow(bucket, data.filters));
    const partial = !sameWindow(calendar, bucket);
    const previous = monthWindow(shiftDays(calendar.start, -1).slice(0, 7));
    const baseline = partial ? null : aggregate(byWindow(previous, data.filters));
    return { id, ...bucket, ...metric, partial, delta: difference(metric.nps, baseline?.nps),
      reference: includeReference && calendar.end < data.window.start };
  });
}

function evolution(data) {
  const rows = monthlySeries(data);
  const mom = evolutionMode === 'mom';
  const values = rows.map(row => mom ? row.delta : row.nps);
  const extent = Math.max(10, ...values.map(value => Math.abs(value ?? 0)));
  const scale = Math.ceil(extent / 10) * 10;
  const plot = { left: 58, width: 600, top: 17, height: 154 };
  const x = i => plot.left + (i + .5) * plot.width / rows.length;
  const y = value => plot.top + (scale - value) / (2 * scale) * plot.height;
  const ticks = [scale, scale / 2, 0, -scale / 2, -scale];
  const grid = ticks.map(value => '<line class="' + (value === 0 ? 'chart-zero' : '') + '" x1="' + plot.left +
    '" x2="' + (plot.left + plot.width) + '" y1="' + y(value) + '" y2="' + y(value) + '"/><text x="46" y="' +
    (y(value) + 5) + '" text-anchor="end">' + fmt(value) + '</text>').join('');
  const marks = rows.map(({ id, partial, reference }, i) => {
    const value = values[i];
    const point = x(i);
    const previous = values[i - 1];
    const segment = !mom && value != null && previous != null ?
      '<line class="chart-line' + (partial || rows[i - 1].partial || rows[i - 1].reference ? ' chart-line--dashed' : '') +
      '" x1="' + x(i - 1) + '" x2="' + point + '" y1="' + y(previous) + '" y2="' + y(value) + '"/>' : '';
    const mark = value == null ? '' : mom ?
      '<rect class="chart-mark' + (value < 0 ? ' chart-mark--down' : '') + '" x="' + (point - 14) +
      '" y="' + Math.min(y(value), y(0)) + '" width="28" height="' + Math.max(2, Math.abs(y(value) - y(0))) + '"/>' :
      '<circle class="chart-mark' + (partial || reference ? ' chart-mark--open' : '') + '" cx="' +
        point + '" cy="' + y(value) + '" r="5"/>';
    return segment + mark + '<text x="' + point + '" y="197" text-anchor="middle">' + monthCode(id) +
      (partial ? '*' : '') + '</text>';
  }).join('');
  const details = rows.map(row => [monthName(row.id) + (row.partial ? ' · parcial' : row.reference ? ' · referencia' : ''),
    dates(row), fmt(row.total) + low(row.total), points(row.nps), row.delta == null ? 'Sin dato comparable' : signed(row.delta) + ' pts']);
  const chart = values.some(value => value != null) ?
    '<figure class="evolution-chart"><svg viewBox="0 0 680 211" aria-hidden="true">' + grid + marks + '</svg></figure>' :
    note(mom ? 'El cálculo MoM requiere dos meses consecutivos completos con respuestas válidas.' : 'Sin respuestas válidas en esta selección.');
  return panel('Evolución del NPS', '<div class="tools">' + control('evolution', 'Indicador',
    options([['nps','NPS mensual'],['mom','Cambio mensual (MoM)']], evolutionMode)) + '</div>' + chart +
    '<ul class="chart-values" aria-label="' + (mom ? 'Cambios mensuales' : 'Valores mensuales de NPS') + '">' +
    rows.map((row, i) => '<li><span>' + monthCode(row.id) + (row.partial ? ' · parcial' : row.reference ? ' · ref.' : '') +
      '</span><strong>' + (values[i] == null ? 'Sin datos' : (mom ? signed(values[i]) : fmt(values[i], 1)) + ' pts') +
      '</strong><small>n=' + fmt(row.total) + low(row.total) + '</small></li>').join('') + '</ul>' +
    (mom ? note('Diferencia en puntos NPS frente al mes calendario anterior.') : '') +
    disclosure('Ver datos mensuales', table('Evolución de la selección', ['Mes', 'Fechas', 'Respuestas', 'NPS', 'MoM'], details, 'wide')));
}

function comparisonSummary(data) {
  if (!data.reference) return '';
  const delta = difference(data.overall.nps, data.baseline.nps);
  return panel('Comparación de periodos', '<dl class="comparison-strip">' +
    sentence('Periodo · ' + dates(data.window), points(data.overall.nps) + ' · n=' + fmt(data.overall.total) + low(data.overall.total)) +
    sentence('Referencia · ' + dates(data.reference), points(data.baseline.nps) + ' · n=' + fmt(data.baseline.total) + low(data.baseline.total)) +
    sentence('Diferencia', delta == null ? 'Sin base comparable' : signed(delta) + ' pts NPS') + '</dl>' +
    (duration(data.window) !== duration(data.reference) ? note('Duración: ' + duration(data.window) + ' y ' +
      duration(data.reference) + ' días, respectivamente.') : ''));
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
    ['NPS', points(overall.nps), (data.reference ? deltaText(difference(overall.nps, baseline.nps)) + ' vs. ' + dates(data.reference) : comparisonLabel(data)) + low(overall.total)],
    ['Base válida', fmt(overall.total), data.reference ? signed(overall.total - baseline.total) + ' frente a la comparación' : 'En el periodo'],
    ['Comentarios utilizables', fmt(usable), data.reference ? signed(usable - previous.filter(record => record.text).length) + ' frente a la comparación' : 'En el periodo'],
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
  return comparisonSummary(data) + table('Cortes mensuales en el segmento', ['Mes', 'Fechas', 'Base', 'NPS', 'MoM'],
    monthlySeries(data).map(row => [monthName(row.id) + (row.partial ? ' · parcial' : row.reference ? ' · referencia' : ''),
      dates(row), fmt(row.total) + low(row.total), points(row.nps), row.delta == null ? '—' : signed(row.delta) + ' pts']));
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

function rankBars(rows, { suffix = ' pts', limit = 100, diverging = false } = {}) {
  return '<ul class="rank-bars' + (diverging ? ' rank-bars--diverging' : '') + '">' +
    rows.map(({ label, value, detail }) => {
      const number = value == null ? 'Sin datos' : (diverging ? signed(value) : fmt(value, 1)) + suffix;
      const width = value == null ? 0 : Math.min(100, Math.abs(value) / limit * 100);
      return '<li><span>' + label + '</span><strong>' + number + '</strong>' +
        '<div class="rank-track" aria-hidden="true"><i class="' + (value < 0 ? 'negative' : '') +
        '" style="--bar:' + width + '%"></i></div><small>' + detail + '</small></li>';
    }).join('') + '</ul>';
}

function performance(data) {
  const dimension = (segments, key) => segments.map(([id, label]) => {
    const current = aggregate(data.current.filter(record => record[key] === id));
    const previous = aggregate(data.previous.filter(record => record[key] === id));
    return { label, value: data.reference ? difference(current.nps, previous.nps) : current.nps,
      detail: 'NPS ' + points(current.nps) + ' · n=' + fmt(current.total) + low(current.total) +
        (data.reference ? ' · referencia n=' + fmt(previous.total) + low(previous.total) : '') };
  }).sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  const byFlow = dimension(flows.filter(([id]) => data.filters.flow === 'all' || id === data.filters.flow), 'flow');
  const byPlatform = dimension(matchingPlatforms(data.filters).map(p => [p.id, p.label]), 'platform');
  const limit = Math.max(10, ...[...byFlow, ...byPlatform].map(row => Math.abs(row.value ?? 0)));
  return note(data.reference ? 'Variación en puntos NPS frente al periodo de comparación. Las barras comparten una escala.' :
    'NPS del periodo seleccionado. Las barras comparten una escala.') +
    split(panel('Por tipo de flujo', rankBars(byFlow, { limit, diverging: true })),
      panel('Por plataforma', rankBars(byPlatform, { limit, diverging: true }))) + note(baseNote) +
    disclosure('Ver matriz y datos de desempeño', platformMatrix(data) + flowTable(data) + platformTable(data));
}

function trendBuckets(granularity, window) {
  if (granularity === 'month') return coveredMonths(window).map(({ id }) => {
    const bucket = intersection(window, monthWindow(id));
    return { ...bucket, key: bucket.start, label: dates(bucket), axis: monthCode(id) };
  });
  const step = granularity === 'week' ? 7 : 1;
  return Array.from({ length: Math.ceil(duration(window) / step) }, (_, index) => {
    const start = shiftDays(window.start, index * step);
    const bucket = intersection(window, { start, end: shiftDays(start, step - 1) });
    return { ...bucket, key: start, label: dates(bucket), axis: start.slice(8) + '/' + start.slice(5, 7) };
  });
}

function trendData(data, state) {
  const granularity = state.granularity === 'auto' ? (duration(data.window) > 60 ? 'month' : duration(data.window) > 14 ? 'week' : 'day') : state.granularity;
  const buckets = trendBuckets(granularity, data.window);
  const { comments } = data;
  const series = Array.from(state.series).sort((a, b) => a - b);
  const rows = buckets.map(bucket => {
    const base = comments.filter(record => record.date >= bucket.start && record.date <= bucket.end);
    const counts = series.map(index => base.filter(record => record.patterns.includes(index)).length);
    return { ...bucket, counts, base: base.length, values: counts.map(count => ratio(count, base.length)), total: sum(counts) };
  });
  return { series, rows, comments };
}

function trendChart({ series, rows }, report) {
  if (!series.length || !rows.length) return note('Selecciona al menos un patrón para dibujar el gráfico.');
  if (rows.every(row => !row.base)) return note('Sin comentarios utilizables en esta selección.');
  const max = Math.max(1, ...rows.flatMap(row => row.values.map(value => value ?? 0)));
  const step = Math.ceil(max / 4);
  const left = 45;
  const right = 790;
  const bottom = 205;
  const top = 18;
  const x = index => rows.length === 1 ? (left + right) / 2 : left + index * (right - left) / (rows.length - 1);
  const y = value => bottom - value * (bottom - top) / (step * 4);
  const grid = [0,1,2,3,4].map(number => {
    const value = number * step;
    return '<line x1="' + left + '" x2="' + right + '" y1="' + y(value) + '" y2="' + y(value) +
      '"/><text x="37" y="' + (y(value) + 4) + '" text-anchor="end">' + value + '%</text>';
  }).join('');
  const stride = Math.max(1, Math.ceil(rows.length / 6));
  const labels = rows.map(({ axis }, i) => i % stride === 0 || i === rows.length - 1 && i % stride >= stride / 2
    ? '<text x="' + x(i) + '" y="229" text-anchor="middle">' + axis + '</text>' : '').join('');
  const lines = series.map((index, columnIndex) => {
    const { color, dash } = patterns[index];
    return rows.map((row, i) => {
      const value = row.values[columnIndex];
      if (value == null) return '';
      const previous = rows[i - 1]?.values[columnIndex];
      return (previous == null ? '' : '<polyline fill="none" stroke="' + color + '" stroke-dasharray="' + (dash || 'none') +
        '" points="' + x(i - 1) + ',' + y(previous) + ' ' + x(i) + ',' + y(value) + '"/>') +
        '<circle cx="' + x(i) + '" cy="' + y(value) + '" r="3" fill="' + color + '"/>';
    }).join('');
  }).join('');
  const details = rows.map(({ label, counts, base }) => label + ' · n=' + fmt(base) + ' · ' +
    counts.map((count, index) => patterns[series[index]].label + ' ' + (base ? pct(count, base) + ' (' + count + ')' : 'sin datos')).join(' · '));
  const targets = rows.map((_, i) => {
    const before = i ? (x(i - 1) + x(i)) / 2 : left - 9;
    const after = i < rows.length - 1 ? (x(i + 1) + x(i)) / 2 : right + 9;
    return '<rect class="trend-target" data-trend-index="' + i + '" x="' + before + '" y="' + top +
      '" width="' + (after - before) + '" height="' + (bottom - top) + '"/>';
  }).join('');
  return '<figure class="trend-chart"><figcaption>Comentarios que mencionan cada patrón (%)</figcaption>' +
    '<svg viewBox="0 0 835 240" aria-hidden="true">' + grid + labels + lines + (report ? '' : targets) + '</svg>' +
    (report ? '' : '<div class="tools"><label>Explorar tramo<select name="trend-point" aria-describedby="chart-tip">' +
      rows.map(({ label }, i) => '<option value="' + i + '" data-detail="' + escapeHtml(details[i]) + '">' + label + '</option>').join('') +
      '</select></label></div><p class="chart-tip" id="chart-tip" aria-live="polite">' + escapeHtml(details[0]) + '</p>') + '</figure>';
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
  const breakdown = series.length ? table('Desglose de menciones por tramo', ['Tramo', 'Base de comentarios',
    ...series.map(i => patterns[i].label), 'Menciones totales'],
    rows.map(({ label, counts, total, base }) => [label, fmt(base),
      ...counts.map(value => base ? pct(value, base) + ' · ' + fmt(value) : 'Sin datos'), fmt(total)]), 'wide') : '';
  return trendChart(model, report) + metricsHtml + (report ? breakdown : breakdown ? disclosure('Ver datos de patrones', breakdown) : '');
}

function patternComparison(data, series) {
  if (!data.reference || !series.size) return '';
  const rows = [...series].sort((a, b) => a - b).map(i => {
    const current = ratio(data.comments.filter(record => record.patterns.includes(i)).length, data.comments.length);
    const previous = ratio(data.previousComments.filter(record => record.patterns.includes(i)).length, data.previousComments.length);
    const value = difference(current, previous);
    return { label: patterns[i].label, value, detail: 'Periodo ' + (current == null ? 'sin datos' : fmt(current, 1) + ' %') +
      ' · referencia ' + (previous == null ? 'sin datos' : fmt(previous, 1) + ' %') };
  });
  return panel('Patrones frente a la referencia', note('Cambio en puntos porcentuales · periodo n=' +
    fmt(data.comments.length) + ' · referencia n=' + fmt(data.previousComments.length)) +
    rankBars(rows, { suffix: ' pp', limit: Math.max(5, ...rows.map(row => Math.abs(row.value ?? 0))), diverging: true }));
}

function patternView(data) {
  const legend = patterns.map(({ label, color, dash }, index) =>
    '<label><input type="checkbox" data-series="' + index + '"' + (trend.series.has(index) ? ' checked' : '') +
    '><svg width="24" height="8" aria-hidden="true"><line x1="0" y1="4" x2="24" y2="4" stroke="' + color +
    '" stroke-dasharray="' + (dash || 'none') + '"/></svg>' + label + '</label>').join('');
  const { comments } = trendData(data, trend);
  return '<div class="tools">' + control('granularity', 'Agrupar por',
    options([['auto','Automático'], ['day', 'Día'], ['week', 'Intervalos de 7 días'], ['month', 'Mes']], trend.granularity)) +
    bandControl() + '<button type="button" class="text-button" data-action="reset-trend">Restablecer gráfico</button></div>' +
    '<fieldset class="legend"><legend>Series visibles</legend>' + legend + '</fieldset>' +
    trendResults(data, trend) + note('Cada porcentaje usa los comentarios utilizables del tramo y de la banda seleccionada. Un comentario puede mencionar varios patrones.') +
    patternComparison(data, trend.series) +
    disclosure('Ver comentarios por patrón', '<div class="tools">' +
      control('evidence', 'Patrón', options(patterns.map(({ label }, i) => [String(i), label]), String(trend.evidence))) +
      '</div><div id="pattern-evidence">' + evidence(comments.filter(record => record.patterns.includes(trend.evidence))) + '</div>');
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

function stageDetails(data, index, isReport = false) {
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
  const summary = p(description) + metrics([
    ['Comentarios de fricción', fmt(friction.length), data.reference ?
      signed(friction.length - before.length) + ' vs. ' + dates(data.reference) : 'En el periodo'],
    ['Índice de severidad', fmt(severity(friction), 2), 'Balance de bandas de la fricción de esta etapa']
  ]);
  const detail = facts([
    ['Categorías predominantes', breakdown.slice(0, 3).map(({ label, records }) => label + ' (' + fmt(records.length) + ')').join(' · ') || 'Sin evidencia'],
    ['Patrones asociados', contributors.join(' · ') || 'Sin menciones'],
    ['Plataformas con más comentarios de fricción', mostAffected.map(({ label, channel, id, count }) =>
      channel + ' · ' + label + ' (' + fmt(count) + ')' + low(data.current.filter(record => record.platform === id).length)).join('<br>') || 'Sin evidencia'],
    ['Fortalezas', drivers.join(' · ') || 'Sin drivers en esta selección'],
    ['Interpretación', breakdown.length ? breakdown[0].label + ' concentra la mayor cantidad de comentarios de fricción en esta etapa.' : 'La selección carece de fricciones con esta etapa explícita.'],
    ['Oportunidad de producto', breakdown.length ? opportunity : 'Ampliar el alcance para reunir evidencia.']
  ]) + heading('Comentarios representativos') + evidence(friction, 2) + evidence(comments.filter(record => record.driver), 1);
  return panel(name, summary + (isReport ? detail : disclosure('Ver diagnóstico y comentarios de ' + name, detail)));
}

function journeyTimeline(data) {
  const groups = trendBuckets('month', data.window).map(bucket => ({ ...bucket, comments: data.comments.filter(record =>
    record.date >= bucket.start && record.date <= bucket.end) }));
  if (groups.length === 1 && !data.reference) return '';
  if (data.reference) groups.push({ label: 'Referencia · ' + dates(data.reference), comments: data.previousComments });
  const rows = stages.map(([name], stage) => [name, ...groups.map(({ comments }) =>
    ratio(comments.filter(record => record.stage === stage && record.category != null).length, comments.length))]);
  const max = Math.max(1, ...rows.flatMap(row => row.slice(1).map(value => value ?? 0)));
  return '<div class="table-wrap wide" tabindex="0" role="region" aria-label="Fricciones por etapa y periodo">' +
    '<table class="heatmap"><caption>Fricciones por etapa y periodo · % de comentarios utilizables</caption><thead><tr>' +
    ['Etapa', ...groups.map(({ label, comments }) => label + ' · n=' + fmt(comments.length))].map(column).join('') +
    '</tr></thead><tbody>' + rows.map(([name, ...values]) => '<tr>' + rowHead(name) + values.map(value =>
      '<td style="--heat:' + ((value ?? 0) / max * 25).toFixed(1) + '%">' +
      (value == null ? 'Sin datos' : fmt(value, 1) + ' %') + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

function journey(data, isReport = false) {
  const missing = data.comments.filter(record => record.stage == null).length;
  const coverageNote = note(fmt(missing) + ' de ' + fmt(data.comments.length) + ' comentarios sin etapa explícita (' +
    pct(missing, data.comments.length) + '). Las etapas reflejan evidencia de encuesta y pueden omitirse en ciertas rutas.');
  if (isReport) return journeyTimeline(data) + journeyHeatmap(data, true) +
    stages.map((_, i) => stageDetails(data, i, true)).join('') + coverageNote;
  return '<div class="tools">' + bandControl() + '</div>' +
    '<div class="journey-nav" role="group" aria-label="Etapas de compra">' + stages.map(([label], i) =>
      '<button type="button" data-stage="' + i + '" aria-pressed="' + (stageIndex === i) + '">' + label +
      '<small>' + fmt(data.friction.filter(record => record.stage === i).length) + ' fricciones</small></button>').join('') + '</div>' +
    journeyTimeline(data) + journeyHeatmap(data, false) + '<div id="stage-details">' +
    stageDetails(data, stageIndex) + '</div>' + coverageNote;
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
    return [label, fmt(records.length), fmt(severity(records), 2), data.reference ? signed(records.length - previous) : '—'];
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
    ['NPS del segmento', points(data.overall.nps), data.reference ?
      deltaText(difference(data.overall.nps, data.baseline.nps)) + ' frente a la comparación' : comparisonLabel(data)],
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
    ['Comparabilidad', 'El mismo canal, plataforma y flujo se aplican en ambos periodos. El NPS se recalcula con todas las respuestas de cada ventana. MoM compara meses calendario completos. ' + bandNote],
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
  const data = reportSelection ? context(reportSelection) : null;
  return '<p class="report-scope">' + scope(context(), true) + '</p>' +
    '<form id="report-form" class="tools">' +
    bandControl() + '<button class="primary" type="submit">Generar informe HTML</button>' +
    (data ? '<button type="button" data-action="print">Imprimir o guardar PDF</button>' : '') + '</form>' +
    (data ? executiveReport(data) : '');
}

function executiveReport(data) {
  const baselineTrend = { granularity: 'auto', series: new Set(patterns.map((_, i) => i)) };
  const sections = [
    ['Resumen ejecutivo', executive(data)], ['Panorama general del NPS', composition(data) + intentMatrix(data)],
    ['Contexto comparativo', comparison(data)], ['Desempeño por flujo', flowTable(data)],
    ['Desempeño por plataforma', platformMatrix(data) + note(baseNote) + platformTable(data)],
    ['Qué está funcionando bien', drivers(data)], ['Fricciones del período', officialFriction(data)],
    ['Patrones semánticos de fricción', trendResults(data, baselineTrend, true) + patternComparison(data, baselineTrend.series)],
    ['Etapas y puntos de fricción', journey(data, true)], ['Hipótesis a validar', causal(data)],
    ['Priorización impacto / esfuerzo', priorities()], ['Plan de acción y seguimiento', followup(data)],
    ['Anexos, metodología y transparencia', methodology()]
  ];
  return '<article class="executive-report" id="report-preview" tabindex="-1" aria-labelledby="report-title">' +
    '<header><p class="eyebrow">Informe ejecutivo · Datos sintéticos</p><h2 id="report-title">Experiencia de compra</h2>' +
    p(scope(data, true)) + note(bandNote) + '</header>' +
    tiles(data) + sections.map(([label, body], i) => '<section class="report-section"><h3>' +
      String(i + 1).padStart(2, '0') + ' · ' + label + '</h3>' + body + '</section>').join('') + '</article>';
}

function route() {
  const name = location.hash.slice(1);
  return viewNames.has(name) ? name : (Object.hasOwn(priorRoutes, name) ? priorRoutes[name] : 'vista-general');
}

function renderNavigation() {
  const active = route();
  $('#navigation').innerHTML = navigationGroups.map(([label, links], index) => {
    const list = '<ul>' + links.map(([id, name]) =>
      '<li><a href="#' + id + '"' + (active === id ? ' aria-current="page"' : '') + '>' + name + '</a></li>').join('') +
      '</ul>';
    return index === 0 ? '<div class="nav-group nav-analysis"><p>' + label + '</p>' + list + '</div>' :
      '<details class="nav-group nav-management"' + (links.some(([id]) => id === active) ? ' open' : '') +
      '><summary>' + label + '</summary>' + list + '</details>';
  }).join('');
}
const analyticalViews = new Set([...navigationGroups[0][1].map(([id]) => id), 'oportunidades', 'seguimiento']);
const qualitativeViews = new Set(['patrones', 'journey', 'oportunidades', 'seguimiento']);

const renderers = {
  'vista-general': overview,
  desempeno: performance,
  patrones: patternView,
  journey,
  oportunidades: data => panel('Qué está funcionando bien', drivers(data)) + panel('Fricciones del período', officialFriction(data)) +
    panel('Hipótesis a validar', causal(data)) + panel('Priorización impacto / esfuerzo', priorities()),
  seguimiento: followup,
  datasets: datasetView,
  metodologia: methodology,
  informe: reportForm
};

function renderView() {
  const active = route();
  const analysis = analyticalViews.has(active);
  const qualitative = qualitativeViews.has(active);
  const data = context(qualitative ? fields : { ...fields, band: 'all' });
  $('#filters').hidden = active === 'datasets' || active === 'metodologia';
  $('#view').innerHTML = title(viewNames.get(active), analysis ? scope(data, qualitative) : '') + renderers[active](data);
  $('.dashboard-title .action').setAttribute('aria-current', active === 'informe' ? 'page' : 'false');
}

function refreshView(focusSelector) {
  const open = new Set(Array.from(document.querySelectorAll('#view details[open] > summary'), element => element.textContent));
  renderView();
  document.querySelectorAll('#view details > summary').forEach(summary => {
    if (open.has(summary.textContent)) summary.parentElement.open = true;
  });
  if (focusSelector) $(focusSelector)?.focus({ preventScroll: true });
}

const filterForm = $('#filters');

function filterError(message, name) {
  const error = $('#filter-error');
  error.textContent = message;
  error.hidden = !message;
  if (name) filterForm.elements[name].focus();
}

filterForm.addEventListener('input', ({ target }) => {
  if (target.type !== 'date') return;
  draft[target.name] = target.value;
  filterError('');
  $('#filter-pending').hidden = !hasDraftChanges();
});

filterForm.addEventListener('change', ({ target }) => {
  const { name, value } = target;
  if (!Object.hasOwn(draft, name)) return;
  draft[name] = value;
  $('#filter-pending').hidden = !hasDraftChanges();
  if (name === 'period') {
    if (value === 'all' && draft.compare !== 'custom') draft.compare = 'none';
    if (value === 'custom' && draft.compare === 'month') draft.compare = 'previous';
  }
  if (!['period', 'compare', 'channel'].includes(name)) return;
  if (name === 'channel' && !platforms.some(p => p.id === draft.platform && (value === 'all' || value === p.channel))) {
    draft.platform = 'all';
  }
  segmentsOpen = $('.segment-filters').open;
  renderFilters();
  filterForm.elements[name].focus({ preventScroll: true });
});

filterForm.addEventListener('submit', event => {
  event.preventDefault();
  for (const input of filterForm.querySelectorAll('input[type="date"]')) draft[input.name] = input.value;
  if (draft.period === 'custom' && !validWindow(draft)) {
    filterError('La fecha final debe ser igual o posterior a la inicial.', 'end');
    return;
  }
  if (draft.compare === 'custom') {
    const comparison = { start: draft.compareStart, end: draft.compareEnd };
    if (!validWindow(comparison)) {
      filterError('La fecha final de comparación debe ser igual o posterior a la inicial.', 'compareEnd');
      return;
    }
    if (sameWindow(resolveWindows(draft).window, comparison)) {
      filterError('Elige fechas de comparación distintas al periodo de análisis.', 'compareStart');
      return;
    }
  }
  segmentsOpen = $('.segment-filters').open;
  fields = { ...draft, band: fields.band };
  reportSelection = null;
  filterError('');
  $('#filter-pending').hidden = true;
  refreshView();
  $('#status').textContent = 'Filtros aplicados. ' + scope(context(), qualitativeViews.has(route()));
});

filterForm.addEventListener('click', ({ target }) => {
  if (target.id !== 'reset-filters') return;
  fields = { ...defaultFields };
  draft = { ...fields };
  segmentsOpen = false;
  reportSelection = null;
  renderFilters();
  $('#reset-filters').focus({ preventScroll: true });
  refreshView();
  $('#status').textContent = 'Filtros restablecidos. ' + scope(context());
});

const viewElement = $('#view');
viewElement.addEventListener('change', ({ target }) => {
  if (target.id === 'csv') {
    uploadFile(target.files[0]);
    return;
  }
  if (target.name === 'band') {
    fields.band = target.value;
    reportSelection = null;
    refreshView('#view [name="band"]');
    $('#status').textContent = 'Banda de comentarios actualizada. ' + scope(context(), true);
    return;
  }
  if (target.name === 'evolution') {
    evolutionMode = target.value;
    refreshView('#view [name="evolution"]');
    return;
  }
  if (target.name === 'trend-point') {
    updateTrendPoint(target.value);
    return;
  }
  if (target.hasAttribute('data-series')) {
    const index = Number(target.dataset.series);
    if (target.checked) trend.series.add(index);
    else trend.series.delete(index);
    refreshView('[data-series="' + index + '"]');
    return;
  }
  const key = { granularity: 'granularity', evidence: 'evidence' }[target.name];
  if (key) {
    trend[key] = key === 'evidence' ? Number(target.value) : target.value;
    refreshView('#view [name="' + target.name + '"]');
  }
});

function updateTrendPoint(index) {
  const select = $('#view [name="trend-point"]');
  if (!select) return;
  select.value = index;
  $('#chart-tip').textContent = select.selectedOptions[0].dataset.detail;
}

viewElement.addEventListener('click', ({ target }) => {
  if (target.matches('[data-trend-index]')) updateTrendPoint(target.dataset.trendIndex);
  const button = target.closest('button');
  if (!button) return;
  if (button.dataset.stage !== undefined) {
    stageIndex = Number(button.dataset.stage);
    $('#stage-details').innerHTML = stageDetails(context(), stageIndex);
    document.querySelectorAll('.journey-nav [data-stage]').forEach(stage => {
      stage.setAttribute('aria-pressed', Number(stage.dataset.stage) === stageIndex ? 'true' : 'false');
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
    Object.assign(trend, { granularity: 'auto', evidence: 0, series: new Set(patterns.map((_, i) => i)) });
    refreshView('[data-action="reset-trend"]');
  } else if (button.dataset.action === 'print') {
    window.print();
  }
});
viewElement.addEventListener('pointerover', ({ target }) => {
  if (target.matches('[data-trend-index]')) updateTrendPoint(target.dataset.trendIndex);
});

viewElement.addEventListener('submit', event => {
  if (event.target.id !== 'report-form') return;
  event.preventDefault();
  reportSelection = { ...fields };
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

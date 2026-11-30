const TREND_META = {"focalMonth": "Abril 2026", "frictionBase": 124, "termOrder": ["autorizacion", "reintentos", "lentitud", "cierres", "datos"], "termLabels": {"autorizacion": "Autorización y método", "reintentos": "Reintentos y repetición", "lentitud": "Lentitud y demora", "cierres": "Cierres, caídas y bloqueos", "datos": "Ingreso de datos y visibilidad"}, "termColors": {"autorizacion": "#F45F00", "reintentos": "#575757", "lentitud": "#2F6F8F", "cierres": "#8A4F7D", "datos": "#B8860B"}, "data": {"day": {"labels": ["01/04", "02/04", "03/04", "04/04", "05/04", "06/04", "07/04", "08/04", "09/04", "10/04", "11/04", "13/04", "14/04", "15/04", "16/04", "17/04", "18/04", "19/04", "20/04", "21/04", "22/04", "23/04", "24/04", "25/04", "26/04", "27/04", "28/04", "29/04", "30/04"], "terms": {"autorizacion": [1, 0, 1, 3, 0, 0, 3, 1, 1, 0, 1, 0, 1, 1, 3, 0, 4, 2, 1, 2, 2, 2, 2, 3, 1, 1, 1, 0, 2], "reintentos": [1, 1, 0, 3, 0, 0, 2, 1, 0, 0, 1, 1, 2, 1, 5, 2, 0, 1, 3, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0], "lentitud": [0, 1, 0, 0, 0, 0, 0, 2, 1, 2, 0, 0, 1, 3, 4, 2, 2, 1, 1, 1, 0, 0, 0, 4, 0, 1, 4, 0, 1], "cierres": [2, 1, 3, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 2, 2, 1, 0, 1, 1, 0, 2, 0, 2, 2, 0, 1, 0, 4, 0], "datos": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0]}}, "week": {"labels": ["Semana 1", "Semana 2", "Semana 3", "Semana 4", "Semana 5"], "terms": {"autorizacion": [8, 4, 13, 12, 2], "reintentos": [7, 5, 12, 6, 0], "lentitud": [1, 6, 14, 9, 1], "cierres": [6, 3, 7, 7, 4], "datos": [0, 2, 0, 3, 0]}}, "month": {"labels": ["Abril 2026"], "terms": {"autorizacion": [39], "reintentos": [30], "lentitud": [31], "cierres": [27], "datos": [5]}}}};

const chart = document.querySelector('.trend-chart-wrap');
const granularity = document.getElementById('trend-granularity');
const term = document.getElementById('trend-term');
const reset = document.getElementById('trend-reset');
const seriesDashes = ['', '7 4', '2 4', '12 4', '8 3 2 3'];
const dashFor = key => seriesDashes[TREND_META.termOrder.indexOf(key)];
const sum = values => values.reduce((total, value) => total + value, 0);

function readTrend() {
  const { labels, terms } = TREND_META.data[granularity.value];
  const keys = term.value === 'all' ? TREND_META.termOrder : [term.value];
  const totals = labels.map((_, index) => sum(keys.map(key => terms[key][index])));
  const active = keys.map(key => ({
    label: TREND_META.termLabels[key],
    values: terms[key],
    color: TREND_META.termColors[key],
    dash: dashFor(key)
  }));
  const series = keys.length === 1 ? active : [
    { label: 'Total agregado', values: totals, color: '#666', dash: '8 6' },
    ...active
  ];
  return { labels, totals, active, series };
}

function drawTrend({ labels, series }, width = Math.round(chart.clientWidth - 16)) {
  const height = width < 450 ? 203 : Math.min(330, Math.round(width * .39));
  const left = 31, right = width - 24, top = 15, bottom = height - 31;
  const peak = Math.max(4, ...series.flatMap(({ values }) => values));
  const step = Math.ceil(peak / 5);
  const max = Math.ceil(peak / step) * step;
  const x = index => labels.length === 1 ? (left + right) / 2 : left + index * (right - left) / (labels.length - 1);
  const y = value => bottom - value * (bottom - top) / max;
  const marks = [];
  for (let tick = 0; tick <= max; tick += step) {
    marks.push(`<line x1="${left}" y1="${y(tick)}" x2="${right}" y2="${y(tick)}" stroke="#ddd"/>`);
    marks.push(`<text x="${left - 8}" y="${y(tick) + 4}" text-anchor="end">${tick}</text>`);
  }
  for (const { values, color, dash } of series) {
    const points = values.map((value, i) => `${x(i)},${y(value)}`).join(' ');
    marks.push(`<polyline points="${points}" stroke="${color}" stroke-dasharray="${dash}" stroke-width="2" fill="none"/>`);
    values.forEach((value, i) => {
      if (value > 0) marks.push(`<circle cx="${x(i)}" cy="${y(value)}" r="2.4" fill="${color}"/>`);
    });
  }
  const tickCount = Math.min(labels.length, Math.floor((right - left) / 63) + 1);
  for (let n = 0; n < tickCount; n++) {
    const index = tickCount === 1 ? 0 : Math.round(n * (labels.length - 1) / (tickCount - 1));
    const anchor = labels.length === 1 ? 'middle' : index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle';
    marks.push(`<text x="${x(index)}" y="${height - 9}" text-anchor="${anchor}">${labels[index]}</text>`);
  }
  chart.innerHTML = `<svg aria-label="Menciones por tramo. El detalle está en la tabla que sigue." class="trend-svg" role="img"
    viewBox="0 0 ${width} ${height}">${marks.join('')}</svg>`;
}

function updateTrend(announce = false, printWidth) {
  const trend = readTrend();
  drawTrend(trend, printWidth);
  const { labels, totals, active, series } = trend;
  const total = sum(totals);
  const peak = Math.max(...totals);
  const peakLabels = labels.filter((_, index) => totals[index] === peak);
  const filterLabel = term.selectedOptions[0].textContent;
  const viewLabel = granularity.selectedOptions[0].textContent;
  const stats = [
    ['Filtro activo', filterLabel, 'Vista por ' + viewLabel.toLowerCase() + '.'],
    ['Menciones acumuladas', total, 'Subuniverso de ' + TREND_META.frictionBase + ' comentarios de fricción.'],
    ['Pico agregado observado', peak, peak ? 'Máximo en ' + peakLabels.join(', ') + '.' : 'Sin menciones en esta vista.']
  ];
  document.getElementById('trend-summary-cards').innerHTML = stats.map(([label, value, description]) =>
    `<div class="mini-metric"><div class="metric-label">${label}</div><div class="kpi">${value}</div>
    <div class="desc">${description}</div></div>`).join('');
  document.getElementById('trend-legend').innerHTML = series.map(({ label, values, color, dash }) =>
    `<div class="legend-item"><span class="legend-swatch" aria-hidden="true">
    <svg width="25" height="8" viewBox="0 0 25 8"><path d="M0 4h25" stroke="${color}" stroke-width="2.4" stroke-dasharray="${dash}"/></svg>
    </span><span><strong>${label}</strong> · ${sum(values)} menciones</span></div>`).join('');
  document.getElementById('trend-breakdown').innerHTML = labels.map((label, i) => {
    const leaders = active.filter(({ values }) => values[i] > 0).sort((a, b) => b.values[i] - a.values[i]);
    const first = leaders[0];
    const count = first?.values[i];
    const description = first ? leaders.filter(({ values }) => values[i] === count).map(({ label }) => label).join(' / ') +
      ' · ' + count + ' menc. · ' + Math.round(count * 100 / totals[i]) + '% del agregado visible' : 'Sin menciones visibles';
    return `<tr><th scope="row">${label}</th><td>${totals[i]}</td><td>${description}</td></tr>`;
  }).join('');
  if (announce) document.getElementById('trend-status').textContent =
    `${viewLabel} · ${filterLabel} · ${total} menciones en ${labels.length} tramos.`;
}

function setupTrend() {
  let printState;
  const details = document.querySelector('.trend-details');
  document.getElementById('filtros-pulso').hidden = false;
  granularity.addEventListener('change', () => updateTrend(true));
  term.addEventListener('change', () => updateTrend(true));
  reset.addEventListener('click', () => {
    granularity.value = 'day';
    term.value = 'all';
    updateTrend(true);
  });
  updateTrend();
  let width = chart.clientWidth;
  new ResizeObserver(() => {
    if (chart.clientWidth === width || printState) return;
    width = chart.clientWidth;
    drawTrend(readTrend());
  }).observe(chart);

  const print = document.getElementById('imprimir');
  print.hidden = false;
  print.addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printState = { granularity: granularity.value, term: term.value, open: details.open };
    granularity.value = 'day';
    term.value = 'all';
    details.open = true;
    updateTrend(false, 680);
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    granularity.value = printState.granularity;
    term.value = printState.term;
    details.open = printState.open;
    printState = null;
    updateTrend();
  });
}

function setupIndex() {
  const index = document.querySelector('.toc');
  const toggle = document.getElementById('toc-toggle');
  const links = [...index.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const mobile = matchMedia('(max-width: 1040px)');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  index.classList.add('js-index');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
  });
  mobile.addEventListener('change', close);
  document.addEventListener('click', event => {
    if (!index.contains(event.target)) close();
  });
  index.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  for (const [i, link] of links.entries()) {
    link.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      close();
      sections[i].focus({ preventScroll: true });
    });
  }
  let queued = false;
  function updateCurrent() {
    queued = false;
    const top = document.querySelector('.topbar').offsetHeight + (mobile.matches ? 60 : 24);
    let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= top);
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateCurrent);
  }, { passive: true });
  const oldAnchors = new Map([
    ['#plataforma', 'dispositivo'], ['#fricciones', 'fricciones-oficiales'],
    ['#patrones', 'fricciones-semanticas'], ['#hipotesis', 'sintesis'], ['#seguimiento', 'plan']
  ]);
  function followExistingAnchor() {
    const target = oldAnchors.get(location.hash);
    if (!target) return;
    history.replaceState(history.state, '', '#' + target);
    document.getElementById(target).scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('resize', updateCurrent);
  window.addEventListener('hashchange', followExistingAnchor);
  if (oldAnchors.has(location.hash)) window.addEventListener('load', followExistingAnchor, { once: true });
  updateCurrent();
}

setupTrend();
setupIndex();
const matrix = document.getElementById('device-matrix');
new ResizeObserver(() => {
  document.getElementById('device-matrix-hint').hidden = matrix.scrollWidth <= matrix.clientWidth + 1;
}).observe(matrix);

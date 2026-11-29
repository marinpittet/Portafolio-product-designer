// Escenario ficticio de compra. El texto y sus etiquetas se definieron juntos.
const platforms = [
  ['ios', 'iOS', 'App', 245, 5, ['iOS']],
  ['android', 'Android', 'App', 353, -2, ['Android']],
  ['huawei', 'Huawei (AppGallery)', 'App', 24, -10, ['HarmonyOS', 'Android']],
  ['chrome', 'Chrome', 'Web', 310, 2, ['Windows', 'Android', 'macOS', 'Linux']],
  ['safari', 'Safari', 'Web', 138, 4, ['iOS', 'macOS']],
  ['edge', 'Edge', 'Web', 48, -3, ['Windows', 'macOS']],
  ['firefox', 'Firefox', 'Web', 28, -5, ['Windows', 'Linux', 'macOS']],
  ['otros', 'Otros navegadores', 'Web', 13, -7, ['Android', 'Windows', 'iOS']]
].map(([id, label, channel, volume, npsOffset, systems]) => ({ id, label, channel, volume, npsOffset, systems }));

const flows = [
  ['busqueda', 'Búsqueda'], ['navegacion', 'Navegación'],
  ['acceso_directo', 'Acceso directo a la PDP'], ['nd', 'No determinado']
];

const stages = [
  ['Home', 'Buscador, campañas y categorías.', 'Hacer más visibles los accesos a categorías y recuperar la búsqueda reciente.'],
  ['PLP', 'Resultados, filtros y ordenamiento del listado.', 'Mantener los filtros y su resultado al volver desde una ficha.'],
  ['PDP', 'Detalle de producto, variantes y disponibilidad.', 'Confirmar la disponibilidad de la variante junto a la acción de compra.'],
  ['Carrito', 'Productos, cantidades y subtotales.', 'Mostrar el subtotal actualizado al cambiar una cantidad.'],
  ['Checkout', 'Identificación, dirección, entrega, pago y resumen.', 'Anticipar el costo y mantener la información ingresada ante un error.'],
  ['Confirmación de pedido', 'Resultado de la compra y número de pedido.', 'Mostrar el número de pedido y un estado inequívoco.']
];

const categories = ['Descubrimiento', 'Información del producto', 'Precios y costos', 'Continuidad', 'Confirmación de compra', 'Otras fricciones'];
const patterns = [
  { label: 'Costo visible al final', color: 'var(--accent)', dash: '', stage: 4, category: 2, weights: [21, 28, 24, 33, 30, 22] },
  { label: 'Filtros que se pierden', color: 'var(--green)', dash: '8 4', stage: 1, category: 0, weights: [25, 22, 17, 14, 12, 9] },
  { label: 'Variante sin stock', color: 'var(--color-highlight-text)', dash: '2 4', stage: 2, category: 1, weights: [8, 11, 10, 17, 21, 25] },
  { label: 'Datos que se repiten', color: 'var(--text)', dash: '14 4 2 4', stage: 4, category: 3, weights: [18, 20, 23, 23, 20, 17] },
  { label: 'Confirmación ambigua', color: 'var(--amber-on-white)', dash: '12 5', stage: 5, category: 4, weights: [14, 12, 13, 17, 19, 14] }
];

const frictionExamples = [
  ['El despacho recién apareció al revisar el total del checkout.', 'Al confirmar la dirección cambió el total. Habría elegido retiro si lo hubiera visto antes.'],
  ['Volví al listado y se habían borrado los filtros de tamaño y marca.', 'Entré a comparar una ficha y al volver tuve que ordenar el listado otra vez.'],
  ['En la ficha elegí el azul, pero al agregarlo me dijo que ya no estaba disponible.', 'Solo después de escoger la talla supe que la variante no tenía stock.'],
  ['Al corregir la dirección tuve que volver a escribir los otros datos del checkout.', 'El formulario recargó al validar la comuna y me pidió ingresar la dirección de nuevo.'],
  ['Después de pagar quedó un mensaje de carga. No veía el número del pedido.', 'La pantalla de confirmación no decía claramente si se había creado el pedido.']
];
const otherExamples = [
  [0, 0, 'En el inicio me costó encontrar la categoría entre tantas campañas.'],
  [3, 2, 'Cambié la cantidad en el carrito y el subtotal se demoró en cambiar.'],
  [3, 3, 'Al volver al carrito tuve que volver a seleccionar el producto.'],
  [null, 5, 'Algunos pasos fueron confusos.']
];
const positives = [
  ['Acceso visible a categorías', 'Entré desde una categoría en el inicio y encontré rápido lo que buscaba.'],
  ['Resultados fáciles de acotar', 'El filtro de talla del listado me dejó justo los productos que me servían.'],
  ['Información clara de variantes', 'La ficha tenía las medidas y pude comparar las tallas sin adivinar.'],
  ['Subtotal comprensible', 'Pude cambiar la cantidad en el carrito y vi al tiro cuánto iba a pagar.'],
  ['Resumen claro de la compra', 'El checkout mostró el total y el despacho juntos antes de que pagara.'],
  ['Certeza del pedido', 'La confirmación mostró enseguida el número y un resumen de la compra.']
];

function makeScenario() {
  let seed = 48109;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const choose = options => options[Math.floor(random() * options.length)];
  const weighted = weights => {
    let draw = random() * weights.reduce((total, weight) => total + weight, 0);
    return weights.findIndex(weight => (draw -= weight) < 0);
  };

  return [1, 1.08, .96, 1.14, 1.06, 1.19].map((volumeFactor, month) => {
    const id = '2026-' + String(month + 1).padStart(2, '0');
    const days = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
    const records = platforms.flatMap((platform, index) => {
      const volume = Math.round(platform.volume * volumeFactor * (.91 + random() * .18));
      return Array.from({ length: volume }, () => {
        const flow = flows[weighted(platform.channel === 'App' ? [52, 32, 13, 3] : [45, 21, 30, 4])][0];
        const day = 1 + Math.floor(random() * days);
        const date = id + '-' + String(day).padStart(2, '0');
        const target = [52, 49, 54, 44, 48, 55][month] + platform.npsOffset +
          ({ busqueda: 0, navegacion: 3, acceso_directo: -4, nd: -6 })[flow];
        const band = weighted([target + 20, 80 - target, 20]);
        const score = choose([[9, 10], [7, 8], [0, 1, 2, 3, 4, 5, 6]][band]);
        const record = {
          date, flow, platform: platform.id, channel: platform.channel, os: choose(platform.systems),
          score, band, text: '', intent: null, stage: null, category: null, patterns: [], driver: null
        };
        if (random() >= [.22, .36, .47][band]) return record;

        record.intent = weighted([[78, 13, 9], [35, 29, 36], [7, 12, 81]][band]);
        if (record.intent === 0) {
          const stage = weighted(flow === 'acceso_directo' ? [0, 0, 37, 18, 29, 16] : [13, 16, 17, 14, 24, 16]);
          record.stage = stage;
          [record.driver, record.text] = positives[stage];
        } else if (record.intent === 1) {
          record.text = choose(['La compra estuvo bien.', 'Fue parecido a otras compras.', 'Nada que agregar sobre la compra.']);
        } else if (random() < .21) {
          const examples = otherExamples.filter(([stage]) => flow !== 'acceso_directo' || stage !== 0);
          [record.stage, record.category, record.text] = choose(examples);
        } else {
          const weights = patterns.map(({ weights }, pattern) =>
            weights[month] * (pattern === 1 && flow === 'acceso_directo' ? 0 : 1) *
            (pattern === 3 && [1, 2, 6].includes(index) ? 1.7 : 1) *
            (pattern === 0 && day >= 13 && day <= 18 ? 1.8 : 1));
          const pattern = weighted(weights);
          record.stage = patterns[pattern].stage;
          record.category = patterns[pattern].category;
          record.patterns = [pattern];
          record.text = choose(frictionExamples[pattern]);
          if (pattern === 0 && random() < .16) {
            record.patterns.push(3);
            record.text += ' También tuve que volver a escribir la dirección.';
          }
        }
        return record;
      });
    }).sort((a, b) => a.date.localeCompare(b.date));
    return { id, days, records };
  });
}

const periods = makeScenario();

import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F03',
  title: 'Message fallback chain and missing-key reporting',
  description: 'A missing key falls back from the exact locale to its base language, to fallbackLocales and finally to English; war-missing-message fires once per key and locale.',
  expectedBehavior: 'With es-MX only partly translated, the chrome renders Spanish from the base language and the log lists each missing key once. A key missing everywhere renders its key name.',
  controls: [{ name: 'fallback', label: 'fallbackLocales', type: 'select', default: 'es', options: selectOptions(['es', 'en']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const out = addReadout(target);
    const missing: string[] = [];
    el.addEventListener('war-missing-message', (e) => {
      const d = (e as CustomEvent<{ key: string; locale: string }>).detail;
      missing.push(d.locale + ':' + d.key);
      out.textContent = 'Missing (' + missing.length + '): ' + missing.slice(0, 4).join(', ') + ' ...';
    });
    el.fallbackLocales = [String(values.fallback)];
    el.locale = 'pt-BR';
  },
});

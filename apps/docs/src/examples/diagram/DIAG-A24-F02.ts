import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

import { addButton } from '../../lib/diagram-lab.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F02',
  title: 'Runtime locale switching',
  description: 'locale changes at runtime without recreating the diagram; selection and viewport survive and war-locale-change reports previous and next.',
  expectedBehavior: 'Switching the locale updates the chrome in place; the selected node and zoom stay. The same locale again fires nothing; ten rapid switches settle on the last one.',
  controls: [{ name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['en', 'es']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.select(['n1']);
    el.zoomAt(1.4);
    const out = addReadout(target);
    const log: string[] = [];
    el.addEventListener('war-locale-change', (e) => {
      const d = (e as CustomEvent<{ previous: string; next: string }>).detail;
      log.push(d.previous + '->' + d.next);
      out.textContent = 'onLocaleChange: ' + log.join(', ') + '; selected: ' + el.selectedIds.join(',') + '; lang=' + el.getAttribute('lang');
    });
    el.locale = String(values.locale);
    addButton(target, 'Switch locale 10 times rapidly', () => {
      for (let i = 0; i < 10; i += 1) el.locale = i % 2 ? 'en' : 'es';
    });
  },
});

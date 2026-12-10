import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F23',
  title: 'Localized live-region announcements',
  description: 'Selection and find announcements use the active locale messages with plural rules.',
  expectedBehavior: 'Select nodes and the live region announces the count in the chosen language; the find counter reads 1 de N in Spanish.',
  controls: [{ name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['en', 'es']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.locale = String(values.locale);
    const out = addReadout(target);
    el.addEventListener('war-selection-change', () => {
      out.textContent = el.extras.t('selection.count', { count: el.selectedIds.length });
    });
    el.select(['n0', 'n1']);
  },
});

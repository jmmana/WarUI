import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F04',
  title: 'Plural rules and interpolation in messages',
  description: 'Messages support {name} interpolation and ICU-style plural selection per locale, with # standing for the formatted count.',
  expectedBehavior: 'The count slider shows the selection message with the right plural form in the chosen locale.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['en', 'es']) },
    { name: 'count', label: 'Count', type: 'number', default: 1, min: 0, max: 5000 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.locale = String(values.locale);
    const out = addReadout(target);
    setTimeout(() => {
      out.textContent = el.extras.t('selection.count', { count: Number(values.count) }) + ' / ' + el.extras.t('nodes.count', { count: Number(values.count) });
    });
  },
});

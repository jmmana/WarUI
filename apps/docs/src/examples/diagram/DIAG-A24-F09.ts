import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F09',
  title: 'Direction option and RTL mirroring of UI chrome',
  description: 'textDirection (auto, ltr, rtl) sets dir on the diagram; auto derives it from the locale and the toolbar mirrors.',
  expectedBehavior: 'In rtl the toolbar order and text alignment flip; the canvas content is not mirrored. auto with ar resolves to rtl.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'ar', options: selectOptions(['en', 'ar', 'he']) },
    { name: 'dir', label: 'textDirection', type: 'select', default: 'auto', options: selectOptions(['auto', 'ltr', 'rtl']) },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.locale = String(values.locale);
    el.textDirection = String(values.dir) as 'auto' | 'ltr' | 'rtl';
    const out = addReadout(target);
    setTimeout(() => {
      out.textContent = 'dir=' + el.getAttribute('dir') + ' lang=' + el.getAttribute('lang');
    });
  },
});

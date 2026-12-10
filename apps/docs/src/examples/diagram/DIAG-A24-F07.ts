import { formatDiagramNumber } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F07',
  title: 'Native digit shaping option',
  description: 'Numbers can render in the locale native digits (for example Arabic-Indic) or in Western digits regardless of the locale.',
  expectedBehavior: 'Switching digits changes the numerals of the same labels without changing the language.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'ar', options: selectOptions(['ar', 'fa', 'hi', 'en']) },
    { name: 'digits', label: 'Digits', type: 'select', default: 'native', options: selectOptions(['native', 'latn']) },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.locale = String(values.locale);
    const d = values.digits === 'latn' ? 'latn' : 'native';
    addTable(target, 'Digits', ['Label', 'Value'], [
      ['Nodes', formatDiagramNumber(12, String(values.locale), { digits: d })],
      ['Zoom', formatDiagramNumber(150, String(values.locale), { digits: d })],
    ]);
  },
});

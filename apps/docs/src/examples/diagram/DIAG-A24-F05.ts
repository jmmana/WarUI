import { formatDiagramNumber, formatDiagramPercent } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F05',
  title: 'Locale-aware number labels in chrome',
  description: 'Zoom percentages, counts and coordinates use Intl.NumberFormat for the active locale.',
  expectedBehavior: 'The table shows the same values in the chosen locale: separators, grouping and percent signs change.',
  controls: [{ name: 'locale', label: 'Locale', type: 'select', default: 'de', options: selectOptions(['en', 'de', 'fr', 'es', 'ar']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.locale = String(values.locale);
    const l = String(values.locale);
    addTable(target, 'Number labels', ['Label', 'Value'], [
      ['Zoom', formatDiagramPercent(1.25, l)],
      ['Node count', formatDiagramNumber(12345, l)],
      ['Position x', formatDiagramNumber(1234.56, l, { maximumFractionDigits: 1 })],
    ]);
  },
});

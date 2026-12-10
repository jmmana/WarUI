import { formatDiagramNumber, parseLocaleNumber } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F08',
  title: 'Locale-aware numeric input parsing in the inspector',
  description: 'parseLocaleNumber reads what a user types using the active locale group and decimal separators, including Arabic-Indic digits.',
  expectedBehavior: 'Typing 1.234,5 in German parses to 1234.5; the same text in English is rejected as NaN.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'de', options: selectOptions(['en', 'de', 'fr', 'ar']) },
    { name: 'text', label: 'Typed value', type: 'text', default: '1.234,5' },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const n = parseLocaleNumber(String(values.text), String(values.locale));
    const out = addReadout(target);
    out.textContent = Number.isNaN(n) ? 'Invalid number for ' + String(values.locale) : n + ' (displays as ' + formatDiagramNumber(n, String(values.locale)) + ')';
  },
});

import { matchesLocale, sortByLocale } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F19',
  title: 'Locale-aware palette search and sorting',
  description: 'Palette entries sort with Intl.Collator and match without regard to accents or case.',
  expectedBehavior: 'Searching arbol finds Árbol; the list is ordered by the locale rules, with numbers compared numerically.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['es', 'en', 'de', 'sv']) },
    { name: 'query', label: 'Search', type: 'text', default: 'arbol' },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const items = ['Árbol', 'zona 10', 'Ñandú', 'zona 2', 'Arco', 'Ángulo', 'Ärger', 'Öl'];
    const l = String(values.locale);
    const rows = sortByLocale(items, l).filter((i) => matchesLocale(i, String(values.query), l));
    addReadout(target).textContent = rows.join(' | ') || 'No matches';
  },
});

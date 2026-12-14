import { findTextRanges } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F25',
  title: 'Find and highlight text',
  description: 'find() matches node labels without regard to case or accents, and findTextRanges returns the ranges to highlight inside each label.',
  expectedBehavior: 'Typing a query highlights matching nodes and lists the character ranges per label.',
  controls: [{ name: 'query', label: 'Query', type: 'text', default: 'revision' }],
  setup(element, values, target) {
    const el = lab(element);
    const labels = ['Revisión inicial', 'Aprobación', 'Segunda REVISION', 'Archivo'];
    el.setData(labels.map((text, i) => ({ id: 'n' + i, text, x: 40 + i * 170, y: 60, width: 150, height: 56 })), []);
    const hits = (el as unknown as { find(q: string): string[] }).find(String(values.query));
    addReadout(target).textContent = 'Matches: ' + hits.length + ' | ' + labels.map((l) => JSON.stringify(findTextRanges(l, String(values.query)))).join(' ');
  },
});

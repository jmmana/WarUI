import { DIAGRAM_TOKENS } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F01',
  title: 'Default theme and design token baseline',
  description: 'Every colour, stroke, radius, font and motion value the renderer uses is a --war-diagram-* token that defaults to the shared --war-color-* tokens.',
  expectedBehavior: 'The table lists each token with its live computed value; the values match getComputedStyle on the diagram root.',
  controls: [
    { name: 'category', label: 'Category', type: 'select', default: 'all', options: ['all', 'color', 'stroke', 'shape', 'typography', 'spacing', 'motion'].map((v) => ({ value: v, label: v })) },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    target.querySelector('.token-table')?.remove();
    const table = doc.createElement('table');
    table.className = 'token-table';
    table.innerHTML = '<caption>Design tokens</caption><thead><tr><th scope="col">Token</th><th scope="col">Category</th><th scope="col">Default</th><th scope="col">Computed</th><th scope="col">Used by</th></tr></thead>';
    const body = doc.createElement('tbody');
    const probe = element as unknown as { getToken(name: string): string };
    for (const t of DIAGRAM_TOKENS) {
      if (values.category !== 'all' && values.category !== t.category) continue;
      const row = doc.createElement('tr');
      row.tabIndex = 0;
      for (const text of [`--war-diagram-${t.name}`, t.category, t.default, '', t.consumers]) {
        const cell = doc.createElement('td');
        cell.textContent = text;
        row.append(cell);
      }
      body.append(row);
      void Promise.resolve().then(() => { row.children[3]!.textContent = probe.getToken(t.name); });
    }
    table.append(body);
    target.append(table);
  },
});

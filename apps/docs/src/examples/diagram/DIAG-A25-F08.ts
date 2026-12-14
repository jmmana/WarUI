import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F08',
  title: 'Per-state styles',
  description: 'A node style can override its appearance for the selected, hover and other states.',
  expectedBehavior: 'Select or hover the Review node: it takes the state style.',
  controls: [
    { name: 'selected', label: 'Selected fill', type: 'text', default: '#ffd6d6' }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    element.model.updateNode('review', { style: { states: { selected: { fill: String(values.selected), strokeWidth: 4 } } } } as never);
    (element as unknown as { select(ids: string[]): void }).select(['review']);
  },
});

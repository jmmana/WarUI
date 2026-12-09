import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F01',
  title: 'Single tab stop with roving focus',
  description: 'Tab enters the diagram once, arrow keys move focus inside, and Tab leaves it. Exactly one item has tabindex 0.',
  expectedBehavior: 'Tab focuses the entry node; Tab again moves to the next page control without stepping through every node.',
  controls: [
    { name: 'rememberLastFocus', label: 'Remember last focus', type: 'checkbox', default: true },
    { name: 'entryNode', label: 'Entry node', type: 'select', default: 'first', options: [{ value: 'first', label: 'First' }, { value: 'last-focused', label: 'Last focused' }, { value: 'review', label: 'Review' }] },
  ],
  setup(element, values) {
    const el = element as unknown as Record<string, unknown>;
    el.a11yEnabled = true;
    if (typeof values.rememberLastFocus === 'boolean') el.a11yRememberLastFocus = values.rememberLastFocus;
    if (typeof values.entryNode === 'string') el.a11yEntryNode = values.entryNode;
  },
});

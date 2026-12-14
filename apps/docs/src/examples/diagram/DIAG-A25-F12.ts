import { safeStyleCallback } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F12',
  title: 'Style callback functions',
  description: 'A callback receives each node and returns class names; a callback that throws yields no classes and never breaks rendering.',
  expectedBehavior: 'The table lists the classes the callback returned; with the failing option the row shows none and the diagram still renders.',
  controls: [{ name: 'fail', label: 'Callback throws', type: 'checkbox', default: false }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const rows = el.model.nodes.map((n: { id: string; x: number }) => {
      const classes = safeStyleCallback((node: { id: string; x: number }) => {
        if (values.fail) throw new Error('boom');
        return node.x > 200 ? ['right'] : ['left'];
      }, n);
      return [n.id, classes.join(' ') || '-'];
    });
    addTable(target, 'Callback result', ['Node', 'Classes'], rows);
  },
});

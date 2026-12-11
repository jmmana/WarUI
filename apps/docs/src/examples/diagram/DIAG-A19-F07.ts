import { diagramContextMenu } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F07',
  title: 'Context menus per target',
  description: 'diagramContextMenu() returns the items for canvas, node or edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['canvas', 'node', 'edge'] as const).map((t) => (diagramContextMenu({ node: [{ id: 'a', label: 'Copy' }, { id: 's', type: 'separator' }, { id: 'b', label: 'Paste', disabled: true }, { id: 'c', label: 'Align', children: [{ id: 'c1', label: 'Left' }, { id: 'c2', label: 'Right' }] }] }, t, { selection: [] }) ?? []).length));
  },
});

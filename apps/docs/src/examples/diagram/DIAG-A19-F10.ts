import { diagramMenuKey, diagramMenuOpenKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F10',
  title: 'Keyboard menu navigation',
  description: 'diagramMenuKey() moves, opens submenus and activates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const items = [{ id: 'a', label: 'Copy' }, { id: 's', type: 'separator' }, { id: 'b', label: 'Paste', disabled: true }, { id: 'c', label: 'Align', children: [{ id: 'c1', label: 'Left' }, { id: 'c2', label: 'Right' }] }]; return ['ArrowDown', 'ArrowRight', 'Enter'].reduce<{ state: { path: number[]; open: boolean }; activate?: string }>((r, k) => diagramMenuKey(items, r.state, k), { state: { path: [0], open: true } }); })());
  },
});

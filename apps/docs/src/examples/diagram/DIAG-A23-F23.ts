import { diagramMenuAnchor, diagramMenuOpenKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F23',
  title: 'Keyboard context menu',
  description: 'diagramMenuAnchor() places the menu at the focused item.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ anchor: diagramMenuAnchor({ x: 10, y: 10, width: 20, height: 10 }), opensWith: diagramMenuOpenKey({ key: 'F10', shiftKey: true }) });
  },
});

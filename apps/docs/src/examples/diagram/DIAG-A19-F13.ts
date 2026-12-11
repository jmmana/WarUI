import { diagramToolbarPosition } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F13',
  title: 'Toolbar follows the selection',
  description: 'The toolbar hides during drags and flips below near the edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramToolbarPosition({ x: 100, y: 100, width: 50, height: 50 }, { width: 100, height: 30 }, { width: 400, height: 300 }, { hideWhileDragging: true, dragging: true }), diagramToolbarPosition({ x: 100, y: 2, width: 50, height: 50 }, { width: 100, height: 30 }, { width: 400, height: 300 })]);
  },
});

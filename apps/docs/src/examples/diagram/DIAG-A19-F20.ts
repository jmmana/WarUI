import { diagramResizeBy, diagramResizeHandles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F20',
  title: 'Resize handles',
  description: 'Corner, edge or both handles; constrained resizing.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ handles: diagramResizeHandles({ x: 0, y: 0, width: 100, height: 50 }, 'corners').length, resized: diagramResizeBy({ x: 0, y: 0, width: 100, height: 50 }, 'nw', { x: 90, y: 0 }, { width: 20, height: 20 }) });
  },
});

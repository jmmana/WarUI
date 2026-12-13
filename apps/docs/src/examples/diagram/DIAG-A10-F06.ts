import { diagramSnapResize } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F06',
  title: 'Grid snap on resize',
  description: 'diagramSnapResize() moves only the dragged edges.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSnapResize({ x: 0, y: 0, width: 100, height: 100 }, { x: 0, y: 0, width: 113, height: 100 }, 10, { right: true }));
  },
});

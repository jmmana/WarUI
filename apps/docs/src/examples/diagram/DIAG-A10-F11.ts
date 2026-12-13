import { diagramEqualGapSnap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F11',
  title: 'Equal spacing snap',
  description: 'diagramEqualGapSnap() snaps to a repeated gap.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramEqualGapSnap({ x: 143, y: 0, width: 50, height: 50 }, [{ x: 0, y: 0, width: 50, height: 50 }, { x: 70, y: 0, width: 50, height: 50 }]));
  },
});

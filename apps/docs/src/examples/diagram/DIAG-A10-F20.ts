import { diagramNudge } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F20',
  title: 'Keyboard nudge',
  description: 'diagramNudge() moves by grid step, 1px or the major step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramNudge('ArrowRight', { snap: true, grid: 10 }), diagramNudge('ArrowDown', { fine: true }), diagramNudge('ArrowLeft', { coarse: true, grid: 10, major: 5 })]);
  },
});

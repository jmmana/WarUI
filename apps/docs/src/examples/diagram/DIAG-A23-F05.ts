import { diagramFocusReveal } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F05',
  title: 'Focus visible and revealed',
  description: 'diagramFocusReveal() pans just enough to show the focused item.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{ x: 150, y: 40, width: 20, height: 20 }, { x: 30, y: 30, width: 20, height: 20 }].map((item) => diagramFocusReveal({ x: 0, y: 0, width: 100, height: 100 }, item)));
  },
});

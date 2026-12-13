import { diagramGroupCollapseTween } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F11',
  title: 'Group collapse motion',
  description: 'diagramGroupCollapseTween() shrinks children into the group.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 0.5, 1].map((t) => diagramGroupCollapseTween({ x: 0, y: 0, width: 100, height: 50 }, { x: 0, y: 0, width: 200, height: 100 }, t)));
  },
});

import { diagramEnterExit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F10',
  title: 'Enter and exit animations',
  description: 'diagramEnterExit() gives opacity, scale and grow offset.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 0.5, 1].map((t) => diagramEnterExit(t, 'grow', 'enter', { x: 0, y: 0 }, { x: 100, y: 60 })));
  },
});

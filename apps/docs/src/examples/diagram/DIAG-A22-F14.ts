import { diagramParticles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F14',
  title: 'Particles on edges',
  description: 'diagramParticles() places tokens along a route.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramParticles([{ x: 0, y: 0 }, { x: 100, y: 0 }], 500, { count: 3, speed: 60 }));
  },
});

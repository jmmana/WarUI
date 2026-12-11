import { diagramEase, diagramNavigationAnimation } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F20',
  title: 'Navigation animation',
  description: 'diagramNavigationAnimation() honours reduced motion.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramNavigationAnimation(), diagramNavigationAnimation({ reducedMotion: true }), [0, 0.5, 1].map((t) => diagramEase(t))]);
  },
});

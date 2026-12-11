import { diagramMotionPolicy } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F22',
  title: 'Reduced motion and power saving',
  description: 'diagramMotionPolicy() disables animation and caps the frame rate.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{ reducedMotion: false }, { reducedMotion: true }, { reducedMotion: false, powerSaving: true }].map((o) => diagramMotionPolicy(o)));
  },
});

import { diagramTouchProfile } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F26',
  title: 'Touch adaptation',
  description: 'diagramTouchProfile() sets long-press, larger handles and tap tooltips.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['mouse', 'touch'].map((p) => diagramTouchProfile(p as 'mouse')));
  },
});

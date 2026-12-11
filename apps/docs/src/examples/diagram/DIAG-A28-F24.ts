import { DIAGRAM_SECURITY_PROFILES } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F24',
  title: 'Security profiles',
  description: 'DIAGRAM_SECURITY_PROFILES bundle coherent presets.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(Object.fromEntries(Object.entries(DIAGRAM_SECURITY_PROFILES).map(([k, p]) => [k, { labels: p.labelMode, schemes: p.urlSchemes, remote: p.remoteResources }])));
  },
});

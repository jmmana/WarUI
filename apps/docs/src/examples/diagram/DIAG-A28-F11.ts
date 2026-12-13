import { DIAGRAM_SECURITY_PROFILES, diagramCheckLimits } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F11',
  title: 'Size limits',
  description: 'diagramCheckLimits() enforces byte limits.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramCheckLimits({ nodes: [{ id: 'a', text: 'x'.repeat(3000) }] }, 2_000_000, DIAGRAM_SECURITY_PROFILES.strict.limits).map((e) => e.code));
  },
});

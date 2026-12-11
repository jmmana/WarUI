import { DIAGRAM_SECURITY_PROFILES, diagramCheckLimits } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F12',
  title: 'Structure limits',
  description: 'Node, edge, depth and port counts are limited.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramCheckLimits({ nodes: [{ id: 'a' }, { id: 'b', ports: [1, 2, 3] }], edges: [] }, 10, { ...DIAGRAM_SECURITY_PROFILES.strict.limits, maxNodes: 1, maxPortsPerNode: 2 }).map((e) => e.code));
  },
});

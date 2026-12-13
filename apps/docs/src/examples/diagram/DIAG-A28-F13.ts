import { diagramEvalCondition, diagramEvalPath } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F13',
  title: 'Safe expressions',
  description: 'diagramEvalCondition() uses a path and operator grammar, no eval.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramEvalPath({ node: { cpu: 90 } }, 'node.cpu'), diagramEvalCondition({ node: { cpu: 90 } }, 'node.cpu > 80'), diagramEvalCondition({}, 'alert(1)')]);
  },
});

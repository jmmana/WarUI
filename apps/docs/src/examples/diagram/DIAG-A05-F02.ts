import { diagramEdgeLabels } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F02',
  title: 'Edge label',
  description: 'diagramEdgeLabels() places a label at the route midpoint and keeps it upright.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramEdgeLabels([{ x: 0, y: 0 }, { x: 100, y: 40 }], [{ id: 'm', text: 'HTTP', position: 'middle' }]));
  },
});

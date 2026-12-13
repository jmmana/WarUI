import { diagramEdgeHoverStyle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F05',
  title: 'Edge hover',
  description: 'diagramEdgeHoverStyle() thickens and raises the edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramEdgeHoverStyle(false), diagramEdgeHoverStyle(true, { highlightPorts: true })]);
  },
});

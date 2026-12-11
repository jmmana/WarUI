import { diagramEdgeIndicators } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F22',
  title: 'Off-screen indicators',
  description: 'diagramEdgeIndicators() points toward elements outside the view.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramEdgeIndicators({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }, [{ id: 'far', x: 2000, y: 100, width: 10, height: 10 }, { id: 'below', x: 100, y: 900, width: 10, height: 10 }, { id: 'near', x: 10, y: 10, width: 10, height: 10 }]));
  },
});

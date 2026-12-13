import { diagramFitTo } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F19',
  title: 'Fit to selection',
  description: 'diagramFitTo() fits the view to boxes with padding and limits.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFitTo({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }, [{ x: 0, y: 0, width: 800, height: 600 }, { x: 800, y: 0, width: 200, height: 100 }], 20));
  },
});

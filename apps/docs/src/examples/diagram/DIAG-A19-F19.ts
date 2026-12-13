import { diagramAdornerBox } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F19',
  title: 'Selection adorner',
  description: 'diagramAdornerBox() pads the selection outline.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramAdornerBox({ x: 0, y: 0, width: 100, height: 50 }, 6));
  },
});

import { diagramApplyStyle, diagramCopyStyle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F25',
  title: 'Format painter',
  description: 'diagramCopyStyle() and diagramApplyStyle() move only the style.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramApplyStyle([{ id: 't', x: 5, y: 5, width: 10, height: 10 }], diagramCopyStyle({ id: 's', x: 0, y: 0, width: 1, height: 1, style: { fill: 'accent' } })));
  },
});

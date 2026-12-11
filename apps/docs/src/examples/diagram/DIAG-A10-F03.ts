import { diagramGridLines } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F03',
  title: 'Major lines',
  description: 'Every Nth line is flagged major.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGridLines({ x: 0, y: 0, width: 100, height: 100 }, { major: 5 }).vertical.map((l) => l.major));
  },
});

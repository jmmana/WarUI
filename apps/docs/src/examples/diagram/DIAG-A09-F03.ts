import { diagramGroupHeaderArea } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F03',
  title: 'Group header band',
  description: 'diagramGroupHeaderArea() excludes the header from the content area.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramGroupHeaderArea({ x: 0, y: 0, width: 200, height: 100 }), diagramGroupHeaderArea({ x: 0, y: 0, width: 200, height: 100 }, 28, 'left')]);
  },
});

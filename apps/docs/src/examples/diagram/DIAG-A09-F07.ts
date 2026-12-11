import { diagramGroupClampResize } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F07',
  title: 'Resize stops at children',
  description: 'diagramGroupClampResize() keeps children inside a manual resize.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGroupClampResize({ x: 100, y: 100, width: 10, height: 10 }, [{ x: 100, y: 100, width: 50, height: 50 }]));
  },
});

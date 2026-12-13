import { diagramObjectSnap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F09',
  title: 'Alignment guides',
  description: 'The snap result lists guide lines and aligned nodes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramObjectSnap({ id: 'd', x: 103, y: 200, width: 50, height: 50 }, [{ id: 'a', x: 100, y: 0, width: 50, height: 50 }]).guides);
  },
});

import { diagramPoolLanes } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F14',
  title: 'Pools',
  description: 'diagramPoolLanes() lays a pool out with a header band.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPoolLanes({ x: 0, y: 0, width: 400, height: 200 }, [{ id: 'lane', size: 1 }]).map((l) => l.box));
  },
});

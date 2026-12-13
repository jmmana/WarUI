import { diagramPoolLanes } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F16',
  title: 'Sub-lanes',
  description: 'Nested lanes get their own level.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPoolLanes({ x: 0, y: 0, width: 400, height: 200 }, [{ id: 'a', size: 1, children: [{ id: 'a1', size: 1 }, { id: 'a2', size: 1 }] }]).map((l) => [l.id, l.level, l.box.height]));
  },
});

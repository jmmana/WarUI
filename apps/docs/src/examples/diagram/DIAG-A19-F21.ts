import { diagramRotationFromPointer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F21',
  title: 'Rotation handle',
  description: 'diagramRotationFromPointer() snaps angles and reports a live label.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramRotationFromPointer({ x: 0, y: 0 }, { x: 10, y: -3 }), diagramRotationFromPointer({ x: 0, y: 0 }, { x: 10, y: -3 }, { snap: 15 })]);
  },
});

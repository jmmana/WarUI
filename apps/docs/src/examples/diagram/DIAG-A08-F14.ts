import { diagramLockAngle, diagramShapeFromDrag } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F14',
  title: 'Drawing constraints',
  description: 'Grid snap, Shift aspect lock, Alt centre-out and angle lock.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramShapeFromDrag({ x: 3, y: 3 }, { x: 47, y: 20 }, { grid: 10 }), diagramShapeFromDrag({ x: 0, y: 0 }, { x: 40, y: 10 }, { shift: true }), diagramShapeFromDrag({ x: 50, y: 50 }, { x: 60, y: 70 }, { alt: true }), diagramLockAngle({ x: 0, y: 0 }, { x: 10, y: 3 })]);
  },
});

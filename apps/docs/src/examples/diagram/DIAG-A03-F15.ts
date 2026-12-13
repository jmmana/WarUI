import { diagramMoveOrthogonalSegment } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F15',
  title: 'Orthogonal segment editing',
  description: 'diagramMoveOrthogonalSegment() shifts a segment perpendicular to itself and keeps neighbours axis-aligned.',
  expectedBehavior: 'Change the offset: the readout lists the moved points.',
  controls: [{ name: 'delta', label: 'Offset', type: 'number', default: 20, min: -60, max: 60 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const pts = diagramMoveOrthogonalSegment([{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 60, y: 50 }, { x: 120, y: 50 }], 1, Number(values.delta));
    out.textContent = pts.map((p) => `${p.x},${p.y}`).join(' > ');
  },
});

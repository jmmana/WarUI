import { nearestSide, rectAnchorToward } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A04-F08',
  title: 'Shape-aware floating anchors',
  description: 'A floating edge attaches where the line to the other node crosses the outline, and reports the side it uses.',
  expectedBehavior: 'Moving the target changes the attachment point and side on the source rectangle.',
  controls: [
    { name: 'x', label: 'Target x', type: 'number', default: 400, min: -200, max: 600 },
    { name: 'y', label: 'Target y', type: 'number', default: 200, min: -200, max: 600 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const rect = { x: 40, y: 40, width: 130, height: 56 };
    const to = { x: Number(values.x), y: Number(values.y) };
    const a = rectAnchorToward(rect, to);
    addReadout(target).textContent = 'Anchor ' + Math.round(a.x) + ', ' + Math.round(a.y) + ' on the ' + nearestSide(rect, to) + ' side';
  },
});

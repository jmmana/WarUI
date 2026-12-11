import { diagramCalloutTail } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F17',
  title: 'Callouts',
  description: 'diagramCalloutTail() points a callout tail at a node, port or point.',
  expectedBehavior: 'Move the anchor; the tail switches to the nearest side.',
  controls: [{ name: 'anchorX', label: 'Anchor x', type: 'number', default: 200, min: -100, max: 300 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const t = diagramCalloutTail({ rect: { x: 0, y: 0, width: 100, height: 50 }, anchor: { x: Number(values.anchorX), y: 25 } });
    out.textContent = `tail on ${t.side}, tip ${t.tip.x},${t.tip.y}`;
  },
});

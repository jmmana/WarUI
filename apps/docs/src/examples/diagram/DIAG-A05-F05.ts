import { pointAlongPolyline } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F05',
  title: 'Label positioning along edges',
  description: 'An edge label sits at a fraction (0 to 1) of the connector length, measured along its route; start, middle and end are 0, 0.5 and 1.',
  expectedBehavior: 'Moving the slider moves the marker along the routed connector and reports its coordinates; the fraction is clamped to the connector.',
  controls: [{ name: 'at', label: 'Position (0-1)', type: 'number', default: 0.5, min: 0, max: 1 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const route = el.getConnectorRoute?.('n0-n1') as { points?: { x: number; y: number }[] } | undefined;
    const points = route?.points ?? [{ x: 170, y: 68 }, { x: 210, y: 68 }];
    const p = pointAlongPolyline(points, Number(values.at));
    addReadout(target).textContent = 'Label at ' + Math.round(p.x) + ', ' + Math.round(p.y) + ' (angle ' + Math.round(p.angle) + ' deg)';
  },
});

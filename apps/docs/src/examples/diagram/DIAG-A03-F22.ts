import { diagramMarkersAlong } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F22',
  title: 'Mid-path decorators and custom markers',
  description: 'diagramMarkersAlong() places markers at fractions or repeated intervals with their direction.',
  expectedBehavior: 'Change the interval to repeat chevrons along the route.',
  controls: [{ name: 'every', label: 'Repeat every', type: 'number', default: 40, min: 10, max: 100 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const m = diagramMarkersAlong([{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 100 }], { every: Number(values.every) });
    out.textContent = `${m.length} markers; first at ${m[0]?.x ?? '-'},${m[0]?.y ?? '-'} angle ${m[0]?.angle ?? '-'}`;
  },
});

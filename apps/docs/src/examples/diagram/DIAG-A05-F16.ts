import { avoidLabelCollisions } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F16',
  title: 'Label collision avoidance',
  description: 'Overlapping labels are stacked apart in input order; labels that do not collide keep their position.',
  expectedBehavior: 'With avoidance on, the second and third labels move below the first; off keeps the overlapping positions.',
  controls: [{ name: 'avoid', label: 'Avoid collisions', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const labels = [{ id: 'yes', x: 0, y: 0, width: 60, height: 16 }, { id: 'no', x: 20, y: 6, width: 60, height: 16 }, { id: 'maybe', x: 30, y: 10, width: 60, height: 16 }, { id: 'far', x: 300, y: 0, width: 60, height: 16 }];
    const placed = values.avoid ? avoidLabelCollisions(labels) : labels;
    addTable(target, 'Label positions', ['Label', 'x', 'y'], placed.map((l) => [l.id, String(l.x), String(l.y)]));
  },
});

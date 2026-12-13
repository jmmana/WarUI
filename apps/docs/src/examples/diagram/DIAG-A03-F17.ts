import { diagramAddWaypoint, diagramRemoveWaypoint } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F17',
  title: 'Adding and removing polyline waypoints',
  description: 'diagramAddWaypoint() inserts a point on the nearest segment and diagramRemoveWaypoint() deletes one.',
  expectedBehavior: 'Press the button to add a waypoint at the chosen height, then remove it.',
  controls: [{ name: 'y', label: 'Waypoint y', type: 'number', default: 30, min: -80, max: 80 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const route = [{ x: 0, y: 0 }, { x: 200, y: 0 }];
    out.textContent = 'no waypoints';
    let points: { x: number; y: number }[] = [];
    addButton(target, 'Add waypoint', () => {
      points = diagramAddWaypoint([route[0]!, ...points, route[1]!], { x: 100, y: Number(values.y) }).points;
      out.textContent = `${points.length} waypoints`;
    });
    addButton(target, 'Remove last', () => {
      points = diagramRemoveWaypoint(points, points.length - 1);
      out.textContent = `${points.length} waypoints`;
    });
  },
});

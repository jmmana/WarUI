import { diagramRouteAroundObstacles } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F18',
  title: 'Obstacle-avoiding orthogonal routing',
  description: 'diagramRouteAroundObstacles() routes an orthogonal path around rectangles with a margin and few bends.',
  expectedBehavior: 'Raise the margin: the route keeps further away from the nodes between the endpoints.',
  controls: [{ name: 'margin', label: 'Margin', type: 'number', default: 8, min: 0, max: 40 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const obstacles = el.model.nodes.slice(1, 3).map((n) => ({ x: n.x, y: n.y, width: n.width, height: n.height }));
    const r = diagramRouteAroundObstacles({ x: 20, y: 68 }, { x: 560, y: 68 }, obstacles, Number(values.margin));
    out.textContent = `${r.length - 1} segments: ${r.map((p) => `${p.x},${p.y}`).join(' > ')}`;
  },
});

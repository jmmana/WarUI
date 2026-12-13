import { diagramBezierHandles, diagramBezierPath } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F16',
  title: 'Bezier control point editing',
  description: 'diagramBezierHandles() and diagramBezierPath() expose the handles and the curve path.',
  expectedBehavior: 'Change the bend; the path and the handle guide lines update.',
  controls: [{ name: 'bend', label: 'Bend', type: 'number', default: 60, min: -120, max: 120 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const s = { x: 0, y: 0 };
    const e = { x: 200, y: 0 };
    const c: [{ x: number; y: number }, { x: number; y: number }] = [{ x: 60, y: Number(values.bend) }, { x: 140, y: -Number(values.bend) }];
    out.textContent = `${diagramBezierPath(s, c, e)}; ${diagramBezierHandles(s, e, c).length} handles`;
  },
});

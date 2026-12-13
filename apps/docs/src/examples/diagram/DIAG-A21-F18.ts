import { diagramHitTest } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F18',
  title: 'Canvas hit testing',
  description: 'diagramHitTest() resolves the topmost shape under the pointer.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const items = [{ id: 'rect', x: 0, y: 0, width: 100, height: 100, z: 1 }, { id: 'ellipse', x: 0, y: 0, width: 100, height: 100, shape: 'ellipse' as const, z: 2 }]; return [{ x: 50, y: 50 }, { x: 2, y: 2 }, { x: 500, y: 2 }].map((p) => diagramHitTest(p, items)); })());
  },
});

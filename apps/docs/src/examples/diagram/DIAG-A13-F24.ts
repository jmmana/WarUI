import { diagramAltDragDuplicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F24',
  title: 'Alt-drag duplicate',
  description: 'diagramAltDragDuplicate() leaves the originals and drops a copy at the delta.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramAltDragDuplicate([{ id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'A' }, { id: 'b', x: 200, y: 0, width: 100, height: 40, text: 'B' }, { id: 'g', x: 0, y: 100, width: 300, height: 200 }, { id: 'k', x: 10, y: 110, width: 80, height: 30, parentId: 'g' }], [{ id: 'ab', from: 'a', to: 'b' }], ['a'], { dx: 50, dy: 60 }, ['a', 'b', 'g', 'k'])!.nodes.map((n) => [n.x, n.y]));
  },
});

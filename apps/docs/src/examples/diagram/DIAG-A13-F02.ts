import { diagramCopy, diagramPaste } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F02',
  title: 'Paste with offset',
  description: 'diagramPaste() creates copies with new ids moved by an offset.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaste(diagramCopy([{ id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'A' }, { id: 'b', x: 200, y: 0, width: 100, height: 40, text: 'B' }, { id: 'g', x: 0, y: 100, width: 300, height: 200 }, { id: 'k', x: 10, y: 110, width: 80, height: 30, parentId: 'g' }], [{ id: 'ab', from: 'a', to: 'b' }], ['a','b'])!, ['a', 'b', 'g', 'k'])!.nodes.map((n) => [n.id, n.x, n.y]));
  },
});

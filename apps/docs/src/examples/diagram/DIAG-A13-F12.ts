import { diagramCopy, diagramPaste, diagramPasteCommand } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F12',
  title: 'One undo step',
  description: 'diagramPasteCommand() makes the paste a single undoable command.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const model = { nodes: [{ id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'A' }, { id: 'b', x: 200, y: 0, width: 100, height: 40, text: 'B' }, { id: 'g', x: 0, y: 100, width: 300, height: 200 }, { id: 'k', x: 10, y: 110, width: 80, height: 30, parentId: 'g' }], edges: [{ id: 'ab', from: 'a', to: 'b' }], selection: ['a'] }; const cmd = diagramPasteCommand(model, diagramPaste(diagramCopy([{ id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'A' }, { id: 'b', x: 200, y: 0, width: 100, height: 40, text: 'B' }, { id: 'g', x: 0, y: 100, width: 300, height: 200 }, { id: 'k', x: 10, y: 110, width: 80, height: 30, parentId: 'g' }], [{ id: 'ab', from: 'a', to: 'b' }], ['a','b'])!, ['a', 'b', 'g', 'k'])!); cmd.execute(); const after = model.nodes.length; cmd.undo(); return { after, undone: model.nodes.length }; })());
  },
});

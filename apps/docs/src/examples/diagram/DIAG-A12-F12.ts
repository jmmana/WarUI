import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F12',
  title: 'Selection restore',
  description: 'The command\'s selection is restored on undo and redo.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const seen: string[][] = []; const h = new DiagramHistory({ onSelection: (ids) => seen.push(ids) }); h.execute({ execute() {}, undo() {}, selection: ['a', 'b'] }); h.undo(); h.redo(); return seen; })());
  },
});

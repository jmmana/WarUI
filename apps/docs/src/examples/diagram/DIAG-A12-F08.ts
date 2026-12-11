import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F08',
  title: 'Custom commands',
  description: 'Domain commands with execute, undo and redo integrate with the stack.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory(); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); h.execute({ type: 'colour', label: 'Recolour', execute: () => { v = 7; }, undo: () => { v = 0; }, redo: () => { v = 7; } }); h.undo(); const a = v; h.redo(); return { afterUndo: a, afterRedo: v }; })());
  },
});

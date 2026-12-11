import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F25',
  title: 'Announcements',
  description: 'Undo and redo messages are announced and can be localized.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const said: string[] = []; const h = new DiagramHistory({ announce: (m) => said.push(m), messages: { undo: (l) => `Deshecho: ${l}` } }); h.execute({ label: 'Mover', execute() {}, undo() {} }); h.undo(); h.redo(); return said; })());
  },
});

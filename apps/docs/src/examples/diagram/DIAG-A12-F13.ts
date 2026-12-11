import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F13',
  title: 'Reveal changes',
  description: 'The viewport reveal callback gets the changed bounds.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const seen: object[] = []; const h = new DiagramHistory({ onReveal: (b) => seen.push(b) }); h.execute({ execute() {}, undo() {}, bounds: { x: 4000, y: 3000, width: 100, height: 40 } }); h.undo(); return seen; })());
  },
});

import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F16',
  title: 'Failure safety',
  description: 'A failing command is compensated and reported.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const errors: string[] = []; const h = new DiagramHistory({ onError: (e) => errors.push(String(e)) }); const ok = h.execute({ label: 'bad', execute() { throw new Error('boom'); }, undo() {} }); return { ok, errors, entries: h.list.length }; })());
  },
});

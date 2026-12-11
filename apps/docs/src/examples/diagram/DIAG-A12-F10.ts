import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F10',
  title: 'History events',
  description: 'Before events can cancel; after events report the action.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const log: string[] = []; const h = new DiagramHistory({ onEvent: (e) => { log.push(`${e.kind}:${e.action}`); return e.command.label !== 'blocked'; } }); h.execute({ label: 'ok', execute() {}, undo() {} }); const cancelled = !h.execute({ label: 'blocked', execute() {}, undo() {} }); h.undo(); return { log, cancelled }; })());
  },
});

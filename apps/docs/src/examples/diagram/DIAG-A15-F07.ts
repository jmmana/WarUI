import { DiagramAutosave } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F07',
  title: 'Autosave and recovery',
  description: 'DiagramAutosave debounces writes and offers newer snapshots.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const store = new Map<string, string>(); let run: (() => void) | null = null; const a = new DiagramAutosave({ storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v), removeItem: (k) => void store.delete(k) }, set: (f) => { run = f; return 1; }, clear: () => {}, now: () => 100 }); a.schedule(() => 'draft 1'); a.schedule(() => 'draft 2'); run!(); return a.recover(50); })());
  },
});
